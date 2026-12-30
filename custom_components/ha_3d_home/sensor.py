"""天气传感器：小米天气（米家同源）+ Windy 风格风场（Open-Meteo，ECMWF/GFS）。"""
from __future__ import annotations

import logging
import time
from typing import Any, Callable

import async_timeout
import aiohttp

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import DeviceInfo

_LOGGER = logging.getLogger(__name__)

DOMAIN = "ha_3d_home"
WX_URL = (
    "https://weatherapi.market.xiaomi.com/wtr-v3/weather/all"
    "?latitude=30.31&longitude=112.25&locale=zh_cn&isGlobal=false"
    "&appKey=weather20151024&sign=zUFJoAR2ZVrDy1vF3D07"
)
HEADERS = {"User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36"}

WEATHER_CN = {
    0: "晴", 1: "多云", 2: "阴", 3: "阵雨", 4: "雷阵雨", 5: "雷阵雨伴冰雹",
    6: "雨夹雪", 7: "小雨", 8: "中雨", 9: "大雨", 10: "暴雨", 11: "大暴雨",
    12: "特大暴雨", 13: "阵雪", 14: "小雪", 15: "中雪", 16: "大雪", 17: "暴雪",
    18: "雾", 19: "冻雨", 20: "沙尘暴", 21: "小雨转中雨", 22: "中雨转大雨",
    23: "大雨转暴雨", 24: "暴雨转大暴雨", 25: "大暴雨转特大暴雨",
    26: "小雪转中雪", 27: "中雪转大雪", 28: "大雪转暴雪", 29: "浮尘",
    30: "扬沙", 31: "强沙尘暴", 32: "浓雾", 33: "强浓雾", 34: "霾",
    35: "中度霾", 36: "重度霾", 37: "严重霾", 38: "大雾", 39: "特强浓雾",
    40: "雨", 41: "雪",
}

AQI_LEVEL = [
    (50, "优"), (100, "良"), (150, "轻度污染"),
    (200, "中度污染"), (300, "重度污染"), (9999, "严重污染"),
]


def _cn(code: Any) -> str:
    try:
        return WEATHER_CN.get(int(code), "未知")
    except (TypeError, ValueError):
        return "未知"


def _val(obj: Any) -> Any:
    """接口里的数值都是 {unit, value} 或 {"from","to"}。"""
    if isinstance(obj, dict):
        return obj.get("value")
    return obj


class XiaomiWeatherData:
    """带节流的共享取数器，10 分钟内只打一次接口。"""

    def __init__(self) -> None:
        self.data: dict[str, Any] | None = None
        self.error: str | None = None
        self.ts: float = 0.0

    async def async_get(self, force: bool = False) -> dict[str, Any] | None:
        if not force and self.data is not None and time.time() - self.ts < 600:
            return self.data
        try:
            async with aiohttp.ClientSession(headers=HEADERS) as sess:
                async with async_timeout.timeout(20):
                    resp = await sess.get(WX_URL)
                    if resp.status != 200:
                        self.error = f"HTTP {resp.status}"
                        return self.data
                    self.data = await resp.json(content_type=None)
                    self.ts = time.time()
                    self.error = None
        except Exception as err:  # noqa: BLE001
            self.error = str(err)
            _LOGGER.warning("小米天气取数失败: %s", err)
        return self.data


def _today(d: dict[str, Any]) -> dict[str, Any]:
    return d.get("current") or {}


def _daily(d: dict[str, Any]) -> dict[str, Any]:
    return d.get("forecastDaily") or {}


def _daily_val(d: dict[str, Any], key: str) -> list[Any]:
    node = _daily(d).get(key) or {}
    return node.get("value") or []


def _sun(d: dict[str, Any], idx: int = 0, which: str = "from") -> str | None:
    """日出日落：取逐日数组里第 idx 天的 from/to，输出 HH:MM。"""
    items = _daily(d).get("sunRiseSet", {}).get("value") or []
    if len(items) > idx and isinstance(items[idx], dict):
        iso = items[idx].get(which)
        if iso:
            return str(iso)[11:16]
    return None


def _hourly(d: dict[str, Any], limit: int = 24) -> list[dict[str, Any]]:
    h = d.get("forecastHourly") or {}
    temps = (h.get("temperature") or {}).get("value") or []
    codes = (h.get("weather") or {}).get("value") or []
    winds = (h.get("wind") or {}).get("value") or []
    out: list[dict[str, Any]] = []
    for i, code in enumerate(codes[:limit]):
        dt = ""
        if i < len(winds) and isinstance(winds[i], dict):
            dt = str(winds[i].get("datetime") or "")[11:16]
        out.append({
            "t": dt,
            "temp": temps[i] if i < len(temps) else None,
            "wx": _cn(code),
            "code": code,
        })
    return out


def _forecast_list(d: dict[str, Any]) -> list[dict[str, Any]]:
    """把逐日 from/to 数组拼成 [{date, day, night, high, low, pop}]。"""
    dates: list[str] = []
    for item in _daily(d).get("sunRiseSet", {}).get("value") or []:
        if isinstance(item, dict) and item.get("from"):
            dates.append(str(item["from"])[:10])
    temps = _daily_val(d, "temperature")
    weather = _daily_val(d, "weather")
    pops = _daily_val(d, "precipitationProbability")
    out: list[dict[str, Any]] = []
    for i, w in enumerate(weather[:7]):
        t = temps[i] if i < len(temps) else {}
        out.append({
            "date": dates[i] if i < len(dates) else "",
            "day": _cn(w.get("from")) if isinstance(w, dict) else "未知",
            "night": _cn(w.get("to")) if isinstance(w, dict) else "未知",
            "high": _val(t.get("from")) if isinstance(t, dict) else None,
            "low": _val(t.get("to")) if isinstance(t, dict) else None,
            "pop": pops[i] if i < len(pops) else None,
        })
    return out


SPECS: list[dict[str, Any]] = [
    {
        "key": "condition", "name": "天气", "icon": "mdi:weather-partly-cloudy",
        "fn": lambda d: _cn(_today(d).get("weather")),
    },
    {
        "key": "temperature", "name": "温度", "icon": "mdi:thermometer",
        "unit": "°C", "fn": lambda d: _val(_today(d).get("temperature")),
    },
    {
        "key": "feels_like", "name": "体感温度", "icon": "mdi:thermometer-lines",
        "unit": "°C", "fn": lambda d: _val(_today(d).get("feelsLike")),
    },
    {
        "key": "humidity", "name": "相对湿度", "icon": "mdi:water-percent",
        "unit": "%", "fn": lambda d: _val(_today(d).get("humidity")),
    },
    {
        "key": "wind_speed", "name": "风速", "icon": "mdi:weather-windy",
        "unit": "km/h", "fn": lambda d: _val((_today(d).get("wind") or {}).get("speed")),
        "extra": lambda d: {
            "wind_degree": _val((_today(d).get("wind") or {}).get("direction")),
        },
    },
    {
        "key": "aqi", "name": "空气质量指数", "icon": "mdi:air-filter", "unit": "AQI",
        "fn": lambda d: (d.get("aqi") or {}).get("aqi"),
        "extra": lambda d: {
            "pm25": (d.get("aqi") or {}).get("pm25"),
            "pm10": (d.get("aqi") or {}).get("pm10"),
            "level": _aqi_level((d.get("aqi") or {}).get("aqi")),
            "advice": (d.get("aqi") or {}).get("suggest"),
        },
    },
    {
        "key": "uv_index", "name": "紫外线指数", "icon": "mdi:sunglasses",
        "fn": lambda d: (_today(d).get("uvIndex")),
    },
    {
        "key": "pressure", "name": "气压", "icon": "mdi:gauge", "unit": "hPa",
        "fn": lambda d: _val(_today(d).get("pressure")),
    },
    {
        "key": "visibility", "name": "能见度", "icon": "mdi:eye-outline", "unit": "km",
        "fn": lambda d: (_val(_today(d).get("visibility")) or None),
    },
    {
        "key": "sunrise", "name": "日出时间", "icon": "mdi:weather-sunset-up",
        "fn": lambda d: _sun(d, 0, "from"),
    },
    {
        "key": "sunset", "name": "日落时间", "icon": "mdi:weather-sunset-down",
        "fn": lambda d: _sun(d, 0, "to"),
    },
    {
        "key": "hourly", "name": "逐小时天气", "icon": "mdi:chart-timeline-variant",
        "fn": lambda d: (_hourly(d, 1) or [{}])[0].get("wx", "未知"),
        "extra": lambda d: {"hours": _hourly(d, 24)},
    },
    {
        "key": "forecast", "name": "未来天气", "icon": "mdi:calendar-clock",
        "fn": lambda d: (_forecast_list(d) or [{}])[0].get("day", "未知"),
        "extra": lambda d: {"forecast": _forecast_list(d)},
    },
]


def _cn_iaqi(raw: Any, bps: list[tuple[float, int]]) -> Any:
    """HJ 633-2012 分段线性插值，raw 为浓度，bps 为 (浓度上限, IAQI 上限) 表。"""
    try:
        c = float(raw)
    except (TypeError, ValueError):
        return None
    lo_c = 0.0
    lo_i = 0
    for hi_c, hi_i in bps:
        if c <= hi_c:
            return round(lo_i + (hi_i - lo_i) * (c - lo_c) / (hi_c - lo_c)) if hi_c > lo_c else hi_i
        lo_c, lo_i = hi_c, hi_i
    return 500


PM25_BP = [(35, 50), (75, 100), (115, 150), (150, 200), (250, 300), (350, 400), (500, 500)]
PM10_BP = [(50, 50), (150, 100), (250, 150), (350, 200), (420, 300), (500, 400), (600, 500)]


def _cn_aqi(pm25: Any, pm10: Any) -> Any:
    """按国标（HJ 633-2012）由 PM2.5/PM10 实测浓度折算 AQI。"""
    vals = [v for v in (_cn_iaqi(pm25, PM25_BP), _cn_iaqi(pm10, PM10_BP)) if v is not None]
    return max(vals) if vals else None


def _aqi_level(raw: Any) -> str:
    try:
        n = int(float(raw))
    except (TypeError, ValueError):
        return "未知"
    for limit, name in AQI_LEVEL:
        if n <= limit:
            return name
    return "未知"


class XiaomiWeatherSensor(SensorEntity):
    _attr_should_poll = True
    _attr_has_entity_name = False

    def __init__(self, data_store: XiaomiWeatherData, spec: dict[str, Any]) -> None:
        self._store = data_store
        self._spec = spec
        self._value: Any = None
        self._attrs: dict[str, Any] = {}
        self._attr_name = f"小米天气 {spec['name']}"
        self.entity_id = f"sensor.xiaomi_weather_{spec['key']}"
        self._attr_unique_id = f"ha_3d_home_xiaomi_weather_{spec['key']}"
        self._attr_icon = spec.get("icon")
        self._attr_native_unit_of_measurement = spec.get("unit")

    @property
    def device_info(self) -> DeviceInfo:
        return DeviceInfo(
            identifiers={(DOMAIN, "xiaomi_weather")},
            name="小米天气",
            manufacturer="小米",
            model="米家天气服务",
        )

    @property
    def native_value(self) -> Any:
        return self._value

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return self._attrs

    async def async_update(self) -> None:
        data = await self._store.async_get()
        if not data:
            return
        try:
            self._value = self._spec["fn"](data)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("小米天气字段 %s 解析失败: %s", self._spec["key"], err)
            return
        extra = self._spec.get("extra")
        if extra:
            try:
                self._attrs = {k: v for k, v in (extra(data) or {}).items() if v is not None}
            except Exception:  # noqa: BLE001
                self._attrs = {}
        self._attrs["source"] = "小米天气（weatherapi.market.xiaomi.com）"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities) -> bool:
    store = hass.data.setdefault(DOMAIN, {})
    data_store = store.get("xiaomi_weather")
    if data_store is None:
        data_store = store["xiaomi_weather"] = XiaomiWeatherData()
    await data_store.async_get()
    windy_store = store.get("windy_weather")
    if windy_store is None:
        windy_store = store["windy_weather"] = WindyWeatherData()
    await windy_store.async_get()
    async_add_entities(
        [XiaomiWeatherSensor(data_store, spec) for spec in SPECS]
        + [WindyWeatherSensor(windy_store, spec) for spec in SPECS_WINDY],
        update_before_add=True,
    )
    return True


# ===================== Windy 风格风场（Open-Meteo: ECMWF / GFS） =====================
WO_URL = (
    "https://api.open-meteo.com/v1/forecast?latitude=30.31&longitude=112.25"
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,"
    "weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m"
    "&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m"
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,"
    "precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset"
    "&timezone=Asia%2FShanghai&forecast_days=7&wind_speed_unit=kmh"
)
AQ_URL = (
    "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=30.31&longitude=112.25"
    "&current=european_aqi,us_aqi,pm10,pm2_5&timezone=Asia%2FShanghai"
)

# WMO 天气代码 → 中文
WMO_CN = {
    0: "晴", 1: "晴间多云", 2: "多云", 3: "阴",
    45: "雾", 48: "冻雾",
    51: "毛毛雨", 53: "小雨", 55: "中雨", 56: "冻雨", 57: "冻雨",
    61: "小雨", 63: "中雨", 65: "大雨", 66: "冻雨", 67: "冻雨",
    71: "小雪", 73: "中雪", 75: "大雪", 77: "米雪",
    80: "阵雨", 81: "强阵雨", 82: "暴雨", 85: "阵雪", 86: "强阵雪",
    95: "雷阵雨", 96: "雷阵雨伴冰雹", 99: "强雷雨伴冰雹",
}


def _wmo(code: Any) -> str:
    try:
        return WMO_CN.get(int(code), "未知")
    except (TypeError, ValueError):
        return "未知"


def _bearing_cn(deg: Any) -> str:
    try:
        d = float(deg) % 360
    except (TypeError, ValueError):
        return ""
    names = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"]
    return names[int((d + 22.5) // 45) % 8] + "风"


class WindyWeatherData:
    """Open-Meteo 取数（预报 + 空气质量），10 分钟节流。"""

    def __init__(self) -> None:
        self.data: dict[str, Any] | None = None
        self.error: str | None = None
        self.ts: float = 0.0

    async def async_get(self, force: bool = False) -> dict[str, Any] | None:
        if not force and self.data is not None and time.time() - self.ts < 600:
            return self.data
        out: dict[str, Any] = {"fc": None, "aq": None}
        try:
            async with aiohttp.ClientSession(headers=HEADERS) as sess:
                async with async_timeout.timeout(20):
                    resp = await sess.get(WO_URL)
                    if resp.status == 200:
                        out["fc"] = await resp.json(content_type=None)
                    else:
                        self.error = f"HTTP {resp.status}"
                async with async_timeout.timeout(20):
                    resp2 = await sess.get(AQ_URL)
                    if resp2.status == 200:
                        out["aq"] = await resp2.json(content_type=None)
        except Exception as err:  # noqa: BLE001
            self.error = str(err)
            _LOGGER.warning("Open-Meteo 取数失败: %s", err)
        if out["fc"]:
            self.data = out
            self.ts = time.time()
            self.error = None
        return self.data


def _wo_cur(d: dict[str, Any]) -> dict[str, Any]:
    return ((d or {}).get("fc") or {}).get("current") or {}


def _wo_daily(d: dict[str, Any]) -> dict[str, Any]:
    return ((d or {}).get("fc") or {}).get("daily") or {}


def _wo_aq(d: dict[str, Any]) -> dict[str, Any]:
    return ((d or {}).get("aq") or {}).get("current") or {}


def _wo_daily_list(d: dict[str, Any]) -> list[dict[str, Any]]:
    dl = _wo_daily(d)
    times = dl.get("time") or []
    out: list[dict[str, Any]] = []
    for i, day in enumerate(times[:7]):
        out.append({
            "date": day,
            "code": (dl.get("weather_code") or [None])[i],
            "day": _wmo((dl.get("weather_code") or [None])[i]),
            "high": (dl.get("temperature_2m_max") or [None])[i],
            "low": (dl.get("temperature_2m_min") or [None])[i],
            "precip": (dl.get("precipitation_sum") or [None])[i],
            "pop": (dl.get("precipitation_probability_max") or [None])[i],
            "wind": (dl.get("wind_speed_10m_max") or [None])[i],
            "gust": (dl.get("wind_gusts_10m_max") or [None])[i],
            "sunrise": (dl.get("sunrise") or [None])[i],
            "sunset": (dl.get("sunset") or [None])[i],
        })
    return out


def _wo_hourly(d: dict[str, Any], limit: int = 12) -> list[dict[str, Any]]:
    h = ((d or {}).get("fc") or {}).get("hourly") or {}
    times = h.get("time") or []
    temps = h.get("temperature_2m") or []
    codes = h.get("weather_code") or []
    pops = h.get("precipitation_probability") or []
    winds = h.get("wind_speed_10m") or []
    out: list[dict[str, Any]] = []
    for i, t in enumerate(times[:limit]):
        out.append({
            "t": str(t)[11:16],
            "temp": temps[i] if i < len(temps) else None,
            "wx": _wmo(codes[i]) if i < len(codes) else "",
            "pop": pops[i] if i < len(pops) else None,
            "wind": winds[i] if i < len(winds) else None,
        })
    return out


def _eu_level(raw: Any) -> str:
    """欧洲 AQI 分级（0-20 优 / 20-40 良 / 40-60 中等 / 60-80 较差 / 80-100 很差 / 100+ 极差）。"""
    try:
        n = float(raw)
    except (TypeError, ValueError):
        return "未知"
    for limit, name in [(20, "优"), (40, "良"), (60, "中等"), (80, "较差"), (100, "很差"), (9999, "极差")]:
        if n <= limit:
            return name
    return "未知"


SPECS_WINDY: list[dict[str, Any]] = [
    {
        "key": "condition", "name": "天气", "icon": "mdi:weather-partly-cloudy",
        "fn": lambda d: _wmo(_wo_cur(d).get("weather_code")),
    },
    {
        "key": "temperature", "name": "温度", "icon": "mdi:thermometer", "unit": "°C",
        "fn": lambda d: _wo_cur(d).get("temperature_2m"),
    },
    {
        "key": "feels_like", "name": "体感温度", "icon": "mdi:thermometer-lines", "unit": "°C",
        "fn": lambda d: _wo_cur(d).get("apparent_temperature"),
    },
    {
        "key": "humidity", "name": "相对湿度", "icon": "mdi:water-percent", "unit": "%",
        "fn": lambda d: _wo_cur(d).get("relative_humidity_2m"),
    },
    {
        "key": "wind_speed", "name": "风速", "icon": "mdi:weather-windy", "unit": "km/h",
        "fn": lambda d: _wo_cur(d).get("wind_speed_10m"),
        "extra": lambda d: {
            "wind_degree": _wo_cur(d).get("wind_direction_10m"),
            "wind_bearing": _bearing_cn(_wo_cur(d).get("wind_direction_10m")),
            "gust": _wo_cur(d).get("wind_gusts_10m"),
        },
    },
    {
        "key": "wind_gusts", "name": "阵风", "icon": "mdi:weather-windy-variant", "unit": "km/h",
        "fn": lambda d: _wo_cur(d).get("wind_gusts_10m"),
    },
    {
        "key": "wind_bearing", "name": "风向", "icon": "mdi:compass-outline", "unit": "°",
        "fn": lambda d: _wo_cur(d).get("wind_direction_10m"),
        "extra": lambda d: {"text": _bearing_cn(_wo_cur(d).get("wind_direction_10m"))},
    },
    {
        "key": "pressure", "name": "气压", "icon": "mdi:gauge", "unit": "hPa",
        "fn": lambda d: _wo_cur(d).get("pressure_msl"),
    },
    {
        "key": "cloud_cover", "name": "云量", "icon": "mdi:cloud-percent-outline", "unit": "%",
        "fn": lambda d: _wo_cur(d).get("cloud_cover"),
    },
    {
        "key": "precipitation", "name": "降水量", "icon": "mdi:weather-rainy", "unit": "mm",
        "fn": lambda d: _wo_cur(d).get("precipitation"),
    },
    {
        "key": "sunrise", "name": "日出时间", "icon": "mdi:weather-sunset-up",
        "fn": lambda d: (_wo_daily_list(d) or [{}])[0].get("sunrise", "")[11:16] or None,
    },
    {
        "key": "sunset", "name": "日落时间", "icon": "mdi:weather-sunset-down",
        "fn": lambda d: (_wo_daily_list(d) or [{}])[0].get("sunset", "")[11:16] or None,
    },
    {
        "key": "aqi", "name": "空气质量指数", "icon": "mdi:air-filter", "unit": "AQI",
        "fn": lambda d: _cn_aqi(_wo_aq(d).get("pm2_5"), _wo_aq(d).get("pm10")),
        "extra": lambda d: {
            "pm25": _wo_aq(d).get("pm2_5"),
            "pm10": _wo_aq(d).get("pm10"),
            "us_aqi": _wo_aq(d).get("us_aqi"),
            "european_aqi": _wo_aq(d).get("european_aqi"),
            "level": _aqi_level(_cn_aqi(_wo_aq(d).get("pm2_5"), _wo_aq(d).get("pm10"))),
        },
    },
    {
        "key": "hourly", "name": "逐小时天气", "icon": "mdi:chart-timeline-variant",
        "fn": lambda d: (_wo_hourly(d, 1) or [{}])[0].get("wx", "未知"),
        "extra": lambda d: {"hours": _wo_hourly(d, 12)},
    },
    {
        "key": "forecast", "name": "未来天气", "icon": "mdi:calendar-clock",
        "fn": lambda d: (_wo_daily_list(d) or [{}])[0].get("day", "未知"),
        "extra": lambda d: {
            "forecast": _wo_daily_list(d),
            "model": "ECMWF / GFS（Open-Meteo）",
        },
    },
]


class WindyWeatherSensor(SensorEntity):
    _attr_should_poll = True
    _attr_has_entity_name = False

    def __init__(self, data_store: WindyWeatherData, spec: dict[str, Any]) -> None:
        self._store = data_store
        self._spec = spec
        self._value: Any = None
        self._attrs: dict[str, Any] = {}
        self._attr_name = f"Windy天气 {spec['name']}"
        self.entity_id = f"sensor.windy_weather_{spec['key']}"
        self._attr_unique_id = f"ha_3d_home_windy_weather_{spec['key']}"
        self._attr_icon = spec.get("icon")
        self._attr_native_unit_of_measurement = spec.get("unit")

    @property
    def device_info(self) -> DeviceInfo:
        return DeviceInfo(
            identifiers={(DOMAIN, "windy_weather")},
            name="Windy 天气",
            manufacturer="Open-Meteo",
            model="ECMWF / GFS 风场预报",
        )

    @property
    def native_value(self) -> Any:
        return self._value

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return self._attrs

    async def async_update(self) -> None:
        data = await self._store.async_get()
        if not data:
            return
        try:
            self._value = self._spec["fn"](data)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Windy 天气字段 %s 解析失败: %s", self._spec["key"], err)
            return
        extra = self._spec.get("extra")
        if extra:
            try:
                self._attrs = {k: v for k, v in (extra(data) or {}).items() if v is not None}
            except Exception:  # noqa: BLE001
                self._attrs = {}
        self._attrs["source"] = "Open-Meteo（ECMWF / GFS，与 Windy 同源模型）"

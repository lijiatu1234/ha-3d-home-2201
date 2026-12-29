"""小米天气传感器（weatherapi.market.xiaomi.com，与米家 App 天气同源）。"""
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
    async_add_entities([XiaomiWeatherSensor(data_store, spec) for spec in SPECS], update_before_add=True)
    return True

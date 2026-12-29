"""30-1-2201 3D Assets — 把 3D 模型与前端口卡资源投递到 /config/www/ha3d，并附带小米天气传感器。"""
from __future__ import annotations

import logging
import shutil
from pathlib import Path

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

DOMAIN = "ha_3d_home"
PLATFORMS = ["sensor"]
_LOGGER = logging.getLogger(__name__)


def _copy_assets(hass: HomeAssistant) -> list[str]:
    src = Path(__file__).parent / "www"
    dst = Path(hass.config.path("www")) / "ha3d"
    dst.mkdir(parents=True, exist_ok=True)
    copied: list[str] = []
    for item in src.iterdir():
        if item.is_file():
            target = dst / item.name
            shutil.copy2(item, target)
            copied.append(item.name)
    _LOGGER.info("3D 资源已复制到 %s: %s", dst, copied)
    return copied


async def async_setup(hass: HomeAssistant, config) -> bool:
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    await hass.async_add_executor_job(_copy_assets, hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

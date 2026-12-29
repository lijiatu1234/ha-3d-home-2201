/* 智能看板 xiaoboard — 仿「我的全屋 3D 智能看板」风格的 HA 自定义卡片 */
const AREA_ICON = {
  客厅: 'mdi:sofa', 厨房: 'mdi:stove', 餐厅: 'mdi:table-furniture', 儿童房: 'mdi:teddy-bear',
  主卧: 'mdi:bed-king', 书房: 'mdi:bookshelf', 父母间: 'mdi:bed', 走廊: 'mdi:door-open',
  阳台: 'mdi:balcony', 公卫: 'mdi:shower', 电梯厅: 'mdi:elevator', 玄关: 'mdi:door',
};
const ROOM_ORDER = ['客厅', '餐厅', '厨房', '主卧', '儿童房', '书房', '父母间', '走廊', '公卫', '阳台', '电梯厅'];

const CSS = `
:host{display:block;height:100%;}
*{box-sizing:border-box;}
.board{
  height:100%;min-height:620px;display:flex;flex-direction:column;gap:14px;padding:18px;
  border-radius:22px;color:#dbe7fb;
  background:radial-gradient(120% 120% at 12% 0%,#16314f 0%,#0d1a2b 45%,#0a1420 100%);
  font-family:"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  overflow:hidden;position:relative;
}
.board::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(60% 50% at 80% 100%,rgba(66,140,255,.16),transparent 70%);}
.top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;z-index:1;}
.brand{display:flex;align-items:center;gap:9px;font-weight:600;font-size:15px;letter-spacing:.5px;}
.dot{width:9px;height:9px;border-radius:50%;background:#4ad991;box-shadow:0 0 10px #4ad991;}
.brand em{font-style:normal;font-size:11px;color:#7fa6d8;padding:2px 8px;border-radius:8px;border:1px solid rgba(120,170,255,.25);}
.rooms{display:flex;gap:6px;flex:1;overflow:auto;padding-bottom:2px;}
.chip{flex:0 0 auto;padding:6px 13px;border-radius:11px;font-size:12.5px;color:#9fb9dc;cursor:pointer;
  border:1px solid rgba(120,170,255,.14);background:rgba(255,255,255,.03);transition:.18s;}
.chip:hover{background:rgba(80,150,255,.14);color:#dbe9ff;}
.chip.on{background:linear-gradient(135deg,#2f7bff,#56b6ff);color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(47,123,255,.35);}
.stats{display:flex;gap:16px;font-size:12px;color:#8fadd4;align-items:center;}
.stats b{color:#eaf3ff;font-weight:600;}
.clock{font-size:15px;font-weight:600;color:#eaf3ff;letter-spacing:.5px;}
.body{display:flex;gap:14px;flex:1;min-height:0;z-index:1;}
.left{flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:10px;
  align-content:start;overflow:auto;padding-right:2px;}
.rcard{border-radius:15px;padding:12px 13px;cursor:pointer;position:relative;overflow:hidden;
  background:linear-gradient(150deg,rgba(80,150,255,.12),rgba(255,255,255,.03));
  border:1px solid rgba(120,170,255,.16);transition:.2s;}
.rcard:hover{transform:translateY(-2px);border-color:rgba(120,170,255,.42);}
.rcard.sel{border-color:#4f92ff;box-shadow:0 0 0 1px #4f92ff inset,0 10px 24px rgba(47,123,255,.25);}
.rcard .hd{display:flex;align-items:center;gap:7px;}
.rcard .hd ha-icon{--mdc-icon-size:16px;color:#8fb6ee;}
.rcard.lit .hd ha-icon{color:#ffc06a;}
.rcard .n{font-size:13.5px;font-weight:600;color:#eaf3ff;}
.rcard .m{font-size:11px;color:#7fa6d8;margin-top:6px;line-height:1.6;}
.tag{flex:0 0 auto;font-size:10px;padding:1px 6px;border-radius:6px;color:#9dc0ee;
  background:rgba(120,170,255,.14);}
.rcard .glow{position:absolute;right:-14px;top:-14px;width:52px;height:52px;border-radius:50%;
  background:radial-gradient(circle,rgba(255,196,120,.5),transparent 70%);opacity:0;transition:.25s;}
.rcard.lit .glow{opacity:1;}
.rcard.lit{background:linear-gradient(150deg,rgba(255,178,92,.16),rgba(255,255,255,.03));}
.right{width:378px;flex:0 0 378px;display:flex;flex-direction:column;gap:11px;
  background:rgba(10,22,38,.62);border:1px solid rgba(120,170,255,.16);border-radius:16px;padding:14px;overflow:hidden;}
.rhead{display:flex;align-items:baseline;justify-content:space-between;}
.rhead h3{margin:0;font-size:16px;color:#f2f7ff;}
.rhead span{font-size:11.5px;color:#7fa6d8;}
.metrics{display:flex;gap:8px;}
.metric{flex:1;background:rgba(255,255,255,.04);border:1px solid rgba(120,170,255,.12);
  border-radius:11px;padding:8px 9px;}
.metric i{display:block;font-style:normal;font-size:10.5px;color:#7fa6d8;}
.metric b{font-size:15px;font-weight:600;color:#fff;}
.tabs{display:flex;gap:6px;}
.tab{font-size:12px;padding:5px 11px;border-radius:9px;cursor:pointer;color:#8fadd4;
  border:1px solid rgba(120,170,255,.14);background:rgba(255,255,255,.03);}
.tab.on{background:rgba(80,150,255,.22);color:#dbeaff;border-color:rgba(120,170,255,.45);}
.list{flex:1;overflow:auto;display:flex;flex-direction:column;gap:6px;padding-right:2px;}
.lrow{display:flex;align-items:center;gap:9px;padding:8px 9px;border-radius:11px;
  background:rgba(255,255,255,.035);border:1px solid transparent;}
.lrow.on{background:rgba(255,175,80,.13);border-color:rgba(255,175,80,.28);}
.lrow .nm{flex:1;font-size:12.5px;color:#cfe0f7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.lrow.on .nm{color:#ffe6c4;}
.sw{width:38px;height:21px;border-radius:11px;background:rgba(255,255,255,.14);position:relative;cursor:pointer;
  transition:.2s;flex:0 0 auto;}
.sw::after{content:"";position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;
  background:#c9d8ec;transition:.2s;}
.sw.on{background:linear-gradient(135deg,#ffb14d,#ffd08a);}
.sw.on::after{left:19px;background:#fff;}
.slide{display:flex;align-items:center;gap:5px;flex:0 0 128px;min-width:128px;overflow:hidden;}
.slide em{flex:0 0 38px;font-style:normal;font-size:10.5px;color:#ffc06a;text-align:right;white-space:nowrap;}
.slide input{width:84px;min-width:84px;max-width:84px;height:3px;-webkit-appearance:none;appearance:none;border-radius:3px;background:rgba(255,255,255,.18);flex:0 0 84px;}
.slide input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:50%;
  background:#ffc06a;box-shadow:0 0 8px rgba(255,192,106,.6);cursor:pointer;}
.foot{display:flex;gap:8px;}
.btn{flex:1;padding:9px;border-radius:11px;font-size:12.5px;cursor:pointer;text-align:center;
  border:1px solid rgba(120,170,255,.2);background:rgba(80,150,255,.10);color:#cfe4ff;transition:.18s;}
.btn:hover{background:rgba(80,150,255,.22);}
.btn.warm{background:linear-gradient(135deg,rgba(255,171,77,.24),rgba(255,140,60,.16));border-color:rgba(255,171,77,.4);color:#ffe4c1;}
.empty{font-size:12px;color:#6b88ad;text-align:center;padding:18px 0;}
`;

class Xiaoboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._room = '__all__';
    this._tab = 'light';
    this._sig = '';
    this._dragging = false;
    this._timer = null;
  }

  setConfig(config) {
    this._config = config || {};
    this._title = this._config.title || '我的家';
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._paint();
    }
  }

  getCardSize() { return 12; }

  /* ---------- 数据 ---------- */
  _areaLights() {
    const h = this._hass;
    if (!h || !h.entities) return {};
    const out = {};
    const devs = h.devices || {};
    for (const ent of Object.values(h.entities)) {
      if (!ent.entity_id || !ent.entity_id.startsWith('light.')) continue;
      const st = h.states[ent.entity_id];
      if (!st || st.state === 'unavailable' || st.state === 'unknown') continue;
      const nm0 = (st.attributes && st.attributes.friendly_name) || '';
      // 过滤掉没有中文名的“设备占位灯”和各类指示灯（Xiaomi_69xxx、rp03_minet…、xx 指示灯）
      if (!/[\u4e00-\u9fa5]/.test(nm0)) continue;
      if (/指示灯|indicator|_/.test(nm0)) continue;
      const area = ent.area_id || (devs[ent.device_id] && devs[ent.device_id].area_id) || '_none';
      (out[area] = out[area] || []).push(ent.entity_id);
    }
    return out;
  }

  _areaList() {
    const h = this._hass || {};
    const areas = Object.values(h.areas || {});
    const lights = this._areaLights();
    const list = [];
    for (const a of areas) {
      const ls = lights[a.area_id] || [];
      if (!ls.length && !ROOM_ORDER.includes(a.name)) continue;
      list.push({ id: a.area_id, name: a.name, lights: ls });
    }
    list.sort((x, y) => {
      const ix = ROOM_ORDER.indexOf(x.name), iy = ROOM_ORDER.indexOf(y.name);
      return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
    });
    return list;
  }

  _sen(areaId, deviceClass) {
    const h = this._hass;
    if (!h || !h.states) return null;
    const devs = h.devices || {};
    const ents = h.entities || {};
    for (const id of Object.keys(h.states)) {
      const st = h.states[id];
      if (!st.attributes || st.attributes.device_class !== deviceClass) continue;
      const ent = ents[id];
      if (!ent) continue;
      const area = ent.area_id || (devs[ent.device_id] && devs[ent.device_id].area_id);
      if (area !== areaId) continue;
      if (deviceClass === 'temperature') {
        const v = parseFloat(st.state);
        if (isNaN(v) || v < 2 || v > 38) continue;
      } else if (deviceClass === 'humidity') {
        const v = parseFloat(st.state);
        if (isNaN(v) || v < 5 || v > 100) continue;
      }
      return st;
    }
    return null;
  }

  _on(ids) { return ids.filter((id) => (this._hass.states[id] || {}).state === 'on'); }

  _signature() {
    if (!this._hass) return '';
    const lights = this._areaLights();
    let s = this._room + this._tab;
    for (const k of Object.keys(lights)) {
      for (const id of lights[k]) {
        const st = this._hass.states[id];
        s += id + st.state + ((st.attributes && st.attributes.brightness) || 0);
      }
    }
    const t = this._sen(this._room === '__all__' ? 'ke_ting' : this._room, 'temperature');
    if (t) s += t.state;
    return s;
  }

  /* ---------- 渲染 ---------- */
  _build() {
    const root = this.shadowRoot;
    root.innerHTML = `<style>${CSS}</style>
      <div class="board">
        <div class="top">
          <div class="brand"><span class="dot"></span><span>${this._title}</span><em>实时 · 在线</em></div>
          <div class="rooms"></div>
          <div class="stats">
            <div>灯光 <b class="s-lights">-</b></div>
            <div>设备 <b class="s-devs">-</b></div>
            <div class="clock">--:--</div>
          </div>
        </div>
        <div class="body">
          <div class="left"></div>
          <div class="right">
            <div class="rhead"><h3 class="r-name">全屋</h3><span class="r-sub">灯光总览</span></div>
            <div class="metrics"></div>
            <div class="tabs">
              <div class="tab on" data-tab="light">灯光</div>
              <div class="tab" data-tab="climate">空调</div>
              <div class="tab" data-tab="other">家电</div>
            </div>
            <div class="list"></div>
            <div class="foot">
              <div class="btn warm" data-act="allon">全部灯亮</div>
              <div class="btn" data-act="alloff">全屋关灯</div>
            </div>
          </div>
        </div>
      </div>`;
    this._built = true;

    root.querySelector('.rooms').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      this._room = c.dataset.id;
      this._sig = '';
      this._paint();
    });
    root.querySelector('.left').addEventListener('click', (e) => {
      const c = e.target.closest('.rcard');
      if (!c) return;
      this._room = c.dataset.id;
      this._sig = '';
      this._paint();
    });
    root.querySelector('.tabs').addEventListener('click', (e) => {
      const c = e.target.closest('.tab');
      if (!c) return;
      this._tab = c.dataset.tab;
      this._sig = '';
      this._paint();
    });
    root.querySelector('.foot').addEventListener('click', (e) => {
      const b = e.target.closest('.btn');
      if (!b) return;
      const lights = this._areaLights();
      const ids = this._room === '__all__'
        ? Object.values(lights).flat()
        : (lights[this._room] || []);
      const svc = b.dataset.act === 'allon' ? 'turn_on' : 'turn_off';
      for (const id of ids) this._hass.callService('light', svc, { entity_id: id });
    });
    root.querySelector('.list').addEventListener('click', (e) => {
      const sw = e.target.closest('.sw');
      if (!sw) return;
      const id = sw.dataset.id;
      const on = (this._hass.states[id] || {}).state === 'on';
      this._hass.callService('light', on ? 'turn_off' : 'turn_on', { entity_id: id });
    });
    root.querySelector('.list').addEventListener('input', (e) => {
      const r = e.target.closest('input[type=range]');
      if (!r) return;
      this._dragging = true;
      const pct = Number(r.value);
      const label = r.parentElement.querySelector('em');
      if (label) label.textContent = pct + '%';
    });
    root.querySelector('.list').addEventListener('change', (e) => {
      const r = e.target.closest('input[type=range]');
      if (!r) return;
      const pct = Number(r.value);
      this._hass.callService('light', 'turn_on', {
        entity_id: r.dataset.id, brightness_pct: pct,
      });
      setTimeout(() => { this._dragging = false; this._sig = ''; this._paint(); }, 700);
    });
  }

  _paint() {
    if (!this._built || !this._hass) return;
    const root = this.shadowRoot;
    const areas = this._areaList();
    const lights = this._areaLights();
    const allIds = Object.values(lights).flat();
    const onIds = this._on(allIds);

    root.querySelector('.s-lights').textContent = `${onIds.length}/${allIds.length}`;
    root.querySelector('.s-devs').textContent = Object.values(this._hass.devices || {}).length;
    const now = new Date();
    root.querySelector('.clock').textContent =
      String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    // 房间 chips
    const rooms = root.querySelector('.rooms');
    const chips = [`<div class="chip${this._room === '__all__' ? ' on' : ''}" data-id="__all__">全屋</div>`]
      .concat(areas.map((a) => {
        const on = this._on(a.lights).length;
        return `<div class="chip${this._room === a.id ? ' on' : ''}" data-id="${a.id}">${a.name}${on ? ' ' + on : ''}</div>`;
      }));
    rooms.innerHTML = chips.join('');

    // 房间卡片
    const left = root.querySelector('.left');
    left.innerHTML = areas.map((a) => {
      const on = this._on(a.lights).length;
      const t = this._sen(a.id, 'temperature');
      const hum = this._sen(a.id, 'humidity');
      const bits = [`灯光 ${on}/${a.lights.length}`];
      if (t) bits.push(t.state + '°C');
      if (hum) bits.push(Math.round(hum.state) + '%');
      return `<div class="rcard${on ? ' lit' : ''}${this._room === a.id ? ' sel' : ''}" data-id="${a.id}">
        <div class="glow"></div>
        <div class="hd"><ha-icon icon="${AREA_ICON[a.name] || 'mdi:home-outline'}"></ha-icon><span class="n">${a.name}</span></div>
        <div class="m">${bits.join(' · ')}</div>
      </div>`;
    }).join('') || '<div class="empty">暂无区域数据</div>';

    // 右面板
    const sel = this._room === '__all__' ? null : areas.find((a) => a.id === this._room);
    root.querySelector('.r-name').textContent = sel ? sel.name : '全屋';
    const scope = sel ? sel.lights : allIds;
    root.querySelector('.r-sub').textContent = `灯光 ${this._on(scope).length}/${scope.length}`;

    const keyArea = sel ? sel.id : (areas[0] && areas[0].id);
    let t = keyArea ? this._sen(keyArea, 'temperature') : null;
    let hum = keyArea ? this._sen(keyArea, 'humidity') : null;
    if (!sel) {
      const ts = areas.map((a) => this._sen(a.id, 'temperature')).filter(Boolean).map((x) => parseFloat(x.state)).filter((v) => !isNaN(v));
      const hs = areas.map((a) => this._sen(a.id, 'humidity')).filter(Boolean).map((x) => parseFloat(x.state)).filter((v) => !isNaN(v));
      if (ts.length) t = { state: (ts.reduce((p, c) => p + c, 0) / ts.length).toFixed(1) };
      if (hs.length) hum = { state: Math.round(hs.reduce((p, c) => p + c, 0) / hs.length) };
    }
    const co2 = keyArea ? this._sen(keyArea, 'carbon_dioxide') : null;
    root.querySelector('.metrics').innerHTML = [
      ['温度', t ? t.state + '°' : '--'],
      ['湿度', hum ? Math.round(hum.state) + '%' : '--'],
      ['空气', co2 ? co2.state + 'ppm' : (onIds.length ? '优' : '待测')],
    ].map(([k, v]) => `<div class="metric"><i>${k}</i><b>${v}</b></div>`).join('');

    root.querySelectorAll('.tab').forEach((el) => {
      el.classList.toggle('on', el.dataset.tab === this._tab);
    });

    // 列表
    const list = root.querySelector('.list');
    if (this._tab === 'light') {
      const areaOf = {};
      areas.forEach((a) => a.lights.forEach((id) => { areaOf[id] = a.name; }));
      const rows = scope.slice();
      if (!sel) {
        const ord = {};
        areas.forEach((a, i) => { ord[a.id] = i; });
        const aidOf = {};
        Object.keys(lights).forEach((k) => lights[k].forEach((id) => { aidOf[id] = k; }));
        rows.sort((x, y) => (ord[aidOf[x]] ?? 99) - (ord[aidOf[y]] ?? 99));
      }
      list.innerHTML = rows.map((id) => {
        const st = this._hass.states[id] || { attributes: {} };
        const on = st.state === 'on';
        const nm = (st.attributes && st.attributes.friendly_name) || id;
        const pct = st.attributes && st.attributes.brightness
          ? Math.round((st.attributes.brightness / 255) * 100) : 0;
        const rn = areaOf[id] || '';
        const tag = (!sel && rn && !nm.startsWith(rn)) ? `<span class="tag">${rn}</span>` : '';
        return `<div class="lrow${on ? ' on' : ''}">
          ${tag}<div class="nm" title="${nm}">${nm}</div>
          ${on ? `<div class="slide"><input type="range" min="1" max="100" value="${pct}" data-id="${id}"><em>${pct}%</em></div>` : ''}
          <div class="sw${on ? ' on' : ''}" data-id="${id}"></div>
        </div>`;
      }).join('') || '<div class="empty">这个空间没有灯</div>';
    } else if (this._tab === 'climate') {
      const clim = Object.keys(this._hass.states).filter((id) => id.startsWith('climate.'));
      list.innerHTML = clim.map((id) => {
        const st = this._hass.states[id];
        const nm = (st.attributes && st.attributes.friendly_name) || id;
        return `<div class="lrow${st.state !== 'off' ? ' on' : ''}"><div class="nm">${nm}</div>
          <div class="nm" style="flex:0 0 60px;text-align:right;color:#ffcc88">${st.state}</div></div>`;
      }).join('') || '<div class="empty">未接入空调</div>';
    } else {
      const others = Object.keys(this._hass.states)
        .filter((id) => /^(fan|switch|media_player|cover)\./.test(id)).slice(0, 40);
      list.innerHTML = others.map((id) => {
        const st = this._hass.states[id];
        const nm = (st.attributes && st.attributes.friendly_name) || id;
        return `<div class="lrow${st.state === 'on' ? ' on' : ''}"><div class="nm">${nm}</div>
          <div class="nm" style="flex:0 0 52px;text-align:right;color:#9fc2ee">${st.state}</div></div>`;
      }).join('') || '<div class="empty">未接入家电</div>';
    }
  }
}

customElements.define('xiaoboard-card', Xiaoboard);

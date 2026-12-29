/* 智能看板 xiaoboard-card — 暗黑科技风「智能家居控制中心」
   左/上：问候 + 大时钟 + 快捷场景 + 常用设备（含未接入占位）+ 空间卡
   右：当前空间详情（温湿度、灯光列表、亮度滑条、全部灯亮 / 全屋关灯） */
const AREA_ICON = {
  客厅: 'mdi:sofa', 厨房: 'mdi:stove', 餐厅: 'mdi:table-furniture', 儿童房: 'mdi:teddy-bear',
  主卧: 'mdi:bed-king', 书房: 'mdi:bookshelf', 父母间: 'mdi:bed', 走廊: 'mdi:door-open',
  阳台: 'mdi:balcony', 公卫: 'mdi:shower', 电梯厅: 'mdi:elevator', 玄关: 'mdi:door',
};
const AREA_COLOR = {
  客厅: '#5b9dff', 餐厅: '#f2b34b', 厨房: '#57c98b', 主卧: '#8f7bff', 儿童房: '#ff8fb1',
  书房: '#59c8d6', 父母间: '#c9a26b', 走廊: '#8fa2c0', 公卫: '#7fb2ff', 阳台: '#6bd08a',
  电梯厅: '#93a4bd',
};
const ROOM_ORDER = ['客厅', '餐厅', '厨房', '主卧', '儿童房', '书房', '父母间', '走廊', '公卫', '阳台', '电梯厅'];

/* 常用设备：能用实体就绑实体，绑不到就留「待接入」占位 */
const DEVICE_SLOTS = [
  { key: 'vacuum', name: '扫地机器人', icon: 'mdi:robot-vacuum', ent: 'vacuum.roborock_ca86_2mv3_robot_cleaner', dom: 'vacuum' },
  { key: 'dish', name: '洗碗机', icon: 'mdi:dishwasher', match: /洗碗/i },
  { key: 'washer', name: '洗衣机', icon: 'mdi:washing-machine', match: /洗衣机|洗衣机房|洗衣设备/ },
  { key: 'dryer', name: '烘干机', icon: 'mdi:tumble-dryer', match: /烘干/ },
  { key: 'purifier', name: '空气净化器', icon: 'mdi:air-purifier', ent: 'fan.xiaomi_mp5_be04_air_purifier' },
  { key: 'hood', name: '油烟机', icon: 'mdi:range-hood', ent: 'fan.xiaomi_jws3p_0e59_hood' },
  { key: 'water', name: '净水器', icon: 'mdi:water-percent', match: /净水/ },
  { key: 'fridge', name: '冰箱', icon: 'mdi:fridge-outline',
    ent: 'sensor.haier_04c9dea550b2_refrigeratortemperaturec',
    extra: 'sensor.haier_04c9dea550b2_freezertemperaturec',
    alter: 'sensor.haier_04c9dea550b2_vtroomtemperature',
    doors: ['binary_sensor.haier_04c9dea550b2_refrigeratordoorstatus',
      'binary_sensor.haier_04c9dea550b2_refrigerator2doorstatus',
      'binary_sensor.haier_04c9dea550b2_freezerdoorstatus',
      'binary_sensor.haier_04c9dea550b2_vtroomdoorstatus'] },
];

/* 灯的真正开关在墙上的继电器：灯具断电时米家只会沉默，云端状态会一直停在「开」。
   这里把每路灯绑定到它所在回路的开关按键，只有开关按键和灯状态都为开，才算亮。 */
const LIGHT_GATES = [
  [/儿童房\s*窗帘灯带/, 'switch.linp_e5dbw4_9958_second_switch_service'],
  [/儿童房\s*进[门厅]?灯/, 'switch.linp_e5dbw4_9958_fourth_switch_service'],
  [/儿童房\s*灯带/, 'switch.linp_e5dbw4_9958_first_switch_service'],
  [/儿童房\s*筒灯/, 'switch.linp_e5dbw4_9958_third_switch_service'],
  [/洗衣区/, 'switch.linp_e5dbw4_9066_first_switch_service'],
  [/洗菜区|厨房\s*筒灯/, 'switch.linp_e5dbw4_9066_second_switch_service'],
  [/客厅窗帘灯带|阳台\s*窗帘灯带/, 'switch.linp_e5dbw4_410f_second_switch_service'],
  [/客厅\s*灯带/, 'switch.linp_e5dbw4_7158_third_switch_service'],
  [/客厅\s*射灯/, 'switch.linp_e5dbw4_7158_second_switch_service'],
  [/客厅\s*吊灯/, 'switch.linp_e5dbw4_7158_first_switch_service'],
  [/风扇灯/, 'switch.linp_e5dbw4_9999_third_switch_service'],
  [/父母间\s*灯带/, 'switch.linp_e5dbw4_3e56_first_switch_service'],
  [/父母间\s*吸顶灯/, 'switch.linp_e5dbw4_423a_first_switch_service'],
  [/走廊\s*筒灯/, 'switch.linp_e5dbw4_e07a_second_switch_service'],
  [/洗手盆射灯/, 'switch.seomsh_sw3a01_44d5_left_switch_service'],
  [/主卧\s*窗帘灯带/, 'switch.linp_e5dbw4_905b_fourth_switch_service'],
  [/主卧\s*吸顶灯/, 'switch.linp_e5dbw4_905b_first_switch_service'],
  [/主卧\s*灯带/, 'switch.linp_e5dbw4_905b_second_switch_service'],
  [/主卧\s*筒灯/, 'switch.linp_e5dbw4_905b_third_switch_service'],
  [/书房\s*灯带/, 'switch.linp_e5dbw4_aa75_first_switch_service'],
  [/书桌\s*筒灯/, 'switch.linp_e5dbw4_aa75_second_switch_service'],
  [/书房\s*筒灯/, 'switch.linp_e5dbw4_aa75_third_switch_service'],
];

/* 油烟机自带照明不算「灯」，不参与灯光统计与灯具列表 */
const NOT_A_LIGHT = /油烟机|抽油烟|range ?hood|hood/i;

/* 天气：优先用集成里的小米天气传感器，没有就退回 HA 自带 weather 实体 */
const WX_CN = {
  sunny: '晴', clear: '晴', partlycloudy: '多云', cloudy: '多云', 'partly-cloudy': '多云',
  overcast: '阴', rain: '雨', rainy: '雨', pouring: '大雨', lightning: '雷阵雨',
  'lightning-rainy': '雷阵雨', snowy: '雪', 'snowy-rainy': '雨夹雪', fog: '雾',
  hail: '冰雹', windy: '大风', 'windy-variant': '大风', exceptional: '异常天气',
};
const WX_ICON = [
  [/雷/, 'mdi:weather-lightning'],
  [/暴雨|大雨|中雨|小雨|雨夹雪|雨/, 'mdi:weather-rainy'],
  [/雪|冰雹/, 'mdi:weather-snowy'],
  [/雾|霾|沙尘|浮尘|扬沙/, 'mdi:weather-fog'],
  [/阴/, 'mdi:weather-cloudy'],
  [/多云/, 'mdi:weather-partly-cloudy'],
  [/晴/, 'mdi:weather-sunny'],
];

const CSS = `
:host{display:block;height:100%;}
*{box-sizing:border-box;}
.board{
  height:100%;min-height:640px;display:flex;flex-direction:column;gap:11px;padding:16px;
  border-radius:20px;color:#d7e0ee;position:relative;overflow:hidden;
  background:
    radial-gradient(90% 70% at 8% -10%,rgba(52,110,220,.20),transparent 62%),
    radial-gradient(70% 60% at 98% 8%,rgba(120,80,220,.14),transparent 60%),
    linear-gradient(160deg,#0b0f16 0%,#070a0f 55%,#05070b 100%);
  font-family:"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
.board::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;
  background-image:linear-gradient(rgba(255,255,255,.022) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.022) 1px,transparent 1px);
  background-size:34px 34px;}
.card{background:linear-gradient(168deg,rgba(24,30,42,.92),rgba(13,17,24,.92));
  border:1px solid rgba(255,255,255,.07);border-radius:15px;
  box-shadow:0 10px 26px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.04);}

/* ---------- 顶部 ---------- */
.head{display:flex;align-items:center;gap:16px;z-index:1;flex-wrap:wrap;}
.greet{min-width:0;}
.greet .g1{font-size:17px;font-weight:650;color:#eef4ff;letter-spacing:.4px;}
.greet .hn{font-size:11px;letter-spacing:2px;color:#7fa8e0;margin-bottom:4px;font-weight:600;}
.greet .g2{font-size:11.5px;color:#7286a2;margin-top:3px;}
.clock{margin-left:auto;display:flex;align-items:baseline;gap:2px;}
.clock b{font-size:36px;font-weight:700;letter-spacing:2px;color:#f2f7ff;font-variant-numeric:tabular-nums;
  text-shadow:0 0 22px rgba(96,160,255,.42);}
.clock i{font-style:normal;font-size:19px;color:#6ea8ff;font-variant-numeric:tabular-nums;}
.hstats{display:flex;gap:8px;align-items:center;}
.hstat{display:flex;flex-direction:column;gap:2px;align-items:flex-end;padding:5px 10px;border-radius:10px;
  background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06);}
.hstat em{font-style:normal;font-size:10px;color:#7286a2;}
.hstat b{font-size:13.5px;color:#e9f2ff;font-weight:650;}
.live{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;color:#5fd39a;}
.live s{width:6px;height:6px;border-radius:50%;background:#4ad991;box-shadow:0 0 8px #4ad991;}

/* ---------- 主体 ---------- */
.body{flex:1;display:flex;gap:11px;min-height:0;z-index:1;}
.main{flex:1;min-width:0;display:flex;flex-direction:column;gap:11px;overflow:auto;padding-right:2px;}
.rtitle{display:flex;align-items:center;gap:7px;font-size:12px;color:#8fa3bf;letter-spacing:.6px;padding:0 2px;}
.rtitle s{width:14px;height:2px;border-radius:2px;background:#4c8dff;display:inline-block;}

/* 快捷场景 */
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;}
.tile{padding:11px 10px;cursor:pointer;transition:.18s;display:flex;flex-direction:column;gap:7px;align-items:flex-start;}
.tile:hover{transform:translateY(-2px);border-color:rgba(90,150,255,.4);}
.tile ha-icon{--mdc-icon-size:19px;color:#8fb8ff;}
.tile.on ha-icon{color:#ffc06a;}
.tile .tt{font-size:11.5px;color:#c7d6e9;}
.tile .tv{font-size:15px;font-weight:650;color:#f0f6ff;}
.tile .tv small{font-size:10.5px;color:#7286a2;font-weight:400;}
.tile.on{background:linear-gradient(168deg,rgba(255,176,80,.16),rgba(20,16,10,.9));border-color:rgba(255,176,80,.32);}

/* 空调卡 */
.acs{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:9px;}
.ac{padding:10px 11px;cursor:pointer;position:relative;transition:.18s;overflow:hidden;}
.ac:hover{transform:translateY(-2px);border-color:rgba(90,150,255,.36);}
.ac .ah{display:flex;align-items:center;gap:5px;}
.ac ha-icon{--mdc-icon-size:15px;color:#9db4d4;}
.ac .an{font-size:11.5px;color:#c7d6e9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ac .at{font-size:19px;font-weight:650;color:#eef4ff;margin-top:5px;font-variant-numeric:tabular-nums;}
.ac .at small{font-size:10.5px;color:#7286a2;font-weight:400;}
.ac .as{font-size:10px;color:#6f829c;margin-top:2px;}
.ac.on{background:linear-gradient(168deg,rgba(90,150,255,.16),rgba(12,16,26,.92));border-color:rgba(90,150,255,.4);}
.ac.on ha-icon{color:#7fb6ff;}
.ac.on .at small{color:#8fb8ff;}
.ac .mode{position:absolute;right:9px;bottom:9px;font-size:9.5px;color:#8fb8ff;}

/* 常用设备 */
.devs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;}
.dev{padding:10px 9px;display:flex;flex-direction:column;gap:6px;cursor:pointer;position:relative;transition:.18s;min-height:76px;}
.dev:hover{transform:translateY(-2px);border-color:rgba(90,150,255,.36);}
.dev ha-icon{--mdc-icon-size:20px;color:#9db4d4;}
.dev .dn{font-size:11.5px;color:#c7d6e9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dev .ds{font-size:10.5px;color:#6f829c;}
.dev.on ha-icon{color:#ffc06a;}
.dev.on{border-color:rgba(255,176,80,.28);background:linear-gradient(168deg,rgba(255,176,80,.13),rgba(16,14,10,.92));}
.dev.empty{border-style:dashed;border-color:rgba(255,255,255,.12);opacity:.62;cursor:default;}
.dev.warn{border-color:rgba(255,120,60,.5);background:linear-gradient(168deg,rgba(255,110,50,.16),rgba(20,12,8,.94));}
.dev.warn ha-icon{color:#ff9a5a;}
.dev .dw{color:#ff9a5a;font-weight:700;}

/* 天气 */
.wx{padding:0;overflow:hidden;}
.wxtop{display:flex;align-items:flex-start;gap:12px;padding:14px 16px 8px;}
.wxtop .wic{--mdc-icon-size:46px;}
.wxinfo{flex:1;min-width:0;}
.wxcnd{font-size:17.5px;font-weight:650;color:#eef5ff;letter-spacing:.3px;}
.wxloc{font-size:11px;color:#7b8ea8;margin-top:4px;}
.wxbig{text-align:right;}
.wxbig .wxtemp{font-size:31px;font-weight:700;color:#f4f9ff;line-height:1;letter-spacing:.5px;}
.wxbig .wxtemp small{font-size:12px;color:#8fa0b8;margin-left:2px;font-weight:500;}
.wxbig .wxhum{font-size:11.5px;color:#8b9db6;margin-top:5px;}
.wxsug{padding:0 16px 10px;display:flex;flex-direction:column;gap:7px;}
.wxsug .s{display:flex;align-items:flex-start;gap:7px;font-size:11.5px;color:#a9bfd8;line-height:1.5;}
.wxsug .s ha-icon{--mdc-icon-size:15px;color:#5f9dff;flex:0 0 auto;margin-top:1px;}
.wxmet{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;padding:11px 16px;
  border-top:1px solid rgba(255,255,255,.06);}
.wxmet .m{display:flex;align-items:center;gap:7px;font-size:11.5px;color:#93a8c1;}
.wxmet .m ha-icon{--mdc-icon-size:15px;color:#7f9cc4;}
.wxmet .m b{margin-left:auto;color:#e6f0fb;font-weight:600;}
.wxdays{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid rgba(255,255,255,.06);}
.wxdays .d{padding:10px 3px 11px;text-align:center;border-right:1px solid rgba(255,255,255,.05);}
.wxdays .d:last-child{border-right:none;}
.wxdays .dw{font-size:11px;color:#93a8c1;}
.wxdays .dd{font-size:10px;color:#6f829c;margin-top:2px;}
.wxdays .d ha-icon{--mdc-icon-size:23px;display:block;margin:7px 0 3px;}
.wxdays .dh{font-size:13px;font-weight:650;color:#f0f6ff;}
.wxdays .dl{font-size:11px;color:#8ea3bd;margin-top:2px;}
.wxdays .dp{font-size:10px;color:#5f9dff;margin-top:3px;}
.wxlink{padding:7px 16px 11px;font-size:10.5px;color:#5f7590;display:flex;gap:10px;align-items:center;}
.wxlink a{color:#5f9dff;text-decoration:none;}
.power{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}
.pw{padding:11px 13px;cursor:pointer;transition:.2s;}
.pw:hover{transform:translateY(-2px);border-color:rgba(90,150,255,.36);}
.pw .pk{font-size:11px;color:#7d8ba3;display:flex;align-items:center;gap:5px;}
.pw .pk ha-icon{--mdc-icon-size:13px;color:#8fb0e0;}
.pw .pv{font-size:19px;font-weight:700;color:#e9f1fb;margin-top:3px;letter-spacing:.3px;}
.pw .pv small{font-size:11px;color:#8fa0b8;font-weight:500;margin-left:3px;}
.pw.big{grid-column:span 2;display:flex;align-items:center;gap:14px;
  background:linear-gradient(168deg,rgba(255,176,80,.14),rgba(16,14,10,.94));border-color:rgba(255,176,80,.3);}
.pw.big .pk{flex-direction:column;align-items:flex-start;gap:2px;font-size:11.5px;}
.pw.big .pv{font-size:29px;color:#ffd27a;margin:0;}
.pw.big .pbar{flex:1;height:5px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;}
.pw.big .pbar i{display:block;height:100%;background:linear-gradient(90deg,#ffb050,#ffd27a);}
.dev.empty::after{content:"待接入";position:absolute;top:8px;right:8px;font-size:9.5px;color:#7d8ea6;
  padding:1px 5px;border-radius:6px;background:rgba(255,255,255,.06);}

/* 空间卡 */
.rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:9px;}
.room{padding:10px 11px;cursor:pointer;position:relative;overflow:hidden;transition:.18s;min-height:70px;}
.room:hover{transform:translateY(-2px);}
.room .rh{display:flex;align-items:center;gap:6px;}
.room ha-icon{--mdc-icon-size:15px;color:#9db4d4;}
.room .rn{font-size:12.5px;font-weight:600;color:#e6effc;}
.room .rm{margin-top:6px;font-size:10.5px;color:#7b8ea8;line-height:1.55;}
.room .bar{margin-top:7px;height:3px;border-radius:2px;background:rgba(255,255,255,.08);overflow:hidden;}
.room .bar i{display:block;height:100%;border-radius:2px;background:linear-gradient(90deg,#3f7dff,#7fb6ff);}
.room.lit{border-color:rgba(255,176,80,.3);}
.room.lit .bar i{background:linear-gradient(90deg,#ffa63d,#ffd28a);}
.room.sel{border-color:#5b9dff;box-shadow:0 0 0 1px rgba(91,157,255,.65) inset,0 8px 22px rgba(40,90,200,.28);}
.room .glow{position:absolute;right:-16px;top:-16px;width:54px;height:54px;border-radius:50%;
  background:radial-gradient(circle,rgba(255,196,120,.55),transparent 70%);opacity:0;transition:.25s;}
.room.lit .glow{opacity:1;}

/* ---------- 右侧当前空间 ---------- */
.right{width:360px;flex:0 0 360px;display:flex;flex-direction:column;gap:10px;padding:13px;overflow:hidden;}
.rhead{display:flex;align-items:baseline;justify-content:space-between;}
.rhead h3{margin:0;font-size:15.5px;color:#f2f7ff;font-weight:650;}
.rhead span{font-size:11px;color:#7286a2;}
.metrics{display:flex;gap:7px;}
.metric{flex:1;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);
  border-radius:11px;padding:8px 9px;}
.metric i{display:block;font-style:normal;font-size:10px;color:#7286a2;}
.metric b{font-size:15px;font-weight:650;color:#f0f6ff;}
.tabs{display:flex;gap:6px;}
.tab{font-size:11.5px;padding:5px 11px;border-radius:9px;cursor:pointer;color:#8fa3bf;
  border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.03);}
.tab.on{background:rgba(76,141,255,.2);color:#dbeaff;border-color:rgba(91,157,255,.5);}
.list{flex:1;overflow:auto;display:flex;flex-direction:column;gap:5px;padding-right:2px;}
.lrow{display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:10px;
  background:rgba(255,255,255,.032);border:1px solid transparent;}
.lrow.on{background:rgba(255,175,80,.12);border-color:rgba(255,175,80,.24);}
.lrow .nm{flex:1;min-width:0;font-size:12px;color:#c7d6e9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.lrow.on .nm{color:#ffe6c4;}
.sw{width:34px;height:19px;border-radius:10px;background:rgba(255,255,255,.14);position:relative;cursor:pointer;
  transition:.2s;flex:0 0 auto;}
.sw::after{content:"";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;
  background:#c9d8ec;transition:.2s;}
.sw.on{background:linear-gradient(135deg,#ffb14d,#ffd08a);}
.sw.on::after{left:17px;background:#fff;}
.slide{display:flex;align-items:center;gap:5px;flex:0 0 122px;min-width:122px;overflow:hidden;}
.slide em{flex:0 0 36px;font-style:normal;font-size:10px;color:#ffc06a;text-align:right;white-space:nowrap;}
.slide input{width:80px;min-width:80px;max-width:80px;height:3px;-webkit-appearance:none;appearance:none;
  border-radius:3px;background:rgba(255,255,255,.18);flex:0 0 80px;}
.slide input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:50%;
  background:#ffc06a;box-shadow:0 0 8px rgba(255,192,106,.6);cursor:pointer;}
.tag{flex:0 0 auto;font-size:9.5px;padding:1px 5px;border-radius:5px;color:#9dc0ee;background:rgba(120,170,255,.14);}
.rg{display:flex;align-items:center;gap:7px;margin:9px 0 1px;padding:0 2px;}
.rg:first-child{margin-top:0;}
.rg .rgn{font-size:11.5px;font-weight:600;color:#dbe9fb;letter-spacing:.4px;}
.rg .rgl{flex:1;height:1px;background:linear-gradient(90deg,rgba(120,170,255,.22),rgba(120,170,255,0));}
.rg .rgt{font-size:10px;color:#7b93b3;}
.rg .rgt b{color:#8fb6ea;font-weight:600;}
.cnt{flex:0 0 auto;font-size:9.5px;padding:1px 5px;border-radius:5px;color:#8fb6ea;background:rgba(120,170,255,.12);}
/* 磁贴二级面板：先选房间再动作，避免点一下就全屋动作 */
.sheet{position:fixed;inset:0;z-index:999;display:none;align-items:center;justify-content:center;padding:24px;
  background:rgba(5,8,13,.74);backdrop-filter:blur(6px);}
.sheet.open{display:flex;}
.spanel{width:100%;max-width:520px;max-height:76vh;display:flex;flex-direction:column;padding:15px;
  border-radius:16px;background:linear-gradient(160deg,#0e1622,#0a101a);
  border:1px solid rgba(120,170,255,.2);box-shadow:0 26px 60px rgba(0,0,0,.55);}
.spanel .sh{display:flex;align-items:center;gap:8px;}
.spanel .sh h4{margin:0;font-size:15px;color:#eef5ff;font-weight:650;}
.spanel .sh .sx{margin-left:auto;width:26px;height:26px;line-height:25px;text-align:center;border-radius:8px;
  cursor:pointer;color:#93a8c1;background:rgba(255,255,255,.06);font-size:13px;}
.spanel .sb{flex:1;overflow:auto;margin-top:12px;display:flex;flex-direction:column;gap:6px;}
.srow{display:flex;align-items:center;gap:9px;padding:10px 11px;border-radius:11px;
  background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.06);}
.srow .rn{flex:1;min-width:0;font-size:12.5px;color:#d7e5f6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.srow .rv{font-size:11px;color:#8ba1bf;}
.srow .go{flex:0 0 auto;font-size:11.5px;padding:5px 12px;border-radius:8px;cursor:pointer;
  border:1px solid rgba(120,170,255,.28);background:rgba(76,141,255,.12);color:#cfe4ff;}
.srow .go.off{background:rgba(255,175,80,.16);border-color:rgba(255,175,80,.3);color:#ffd9a6;}
.spanel .sfoot{display:flex;gap:8px;margin-top:12px;}
.spanel .sfoot .b{flex:1;text-align:center;padding:10px;border-radius:10px;font-size:12px;cursor:pointer;
  border:1px solid rgba(255,255,255,.09);background:rgba(76,141,255,.1);color:#cfe4ff;}
.spanel .sfoot .b.armed{background:rgba(255,90,90,.28);border-color:rgba(255,90,90,.4);color:#ffe0e0;}
.spanel .sn{font-size:11px;color:#6f829c;margin-top:9px;text-align:center;}
.foot{display:flex;gap:8px;}
.btn{flex:1;padding:9px;border-radius:10px;font-size:12px;cursor:pointer;text-align:center;
  border:1px solid rgba(255,255,255,.09);background:rgba(76,141,255,.10);color:#cfe4ff;transition:.18s;}
.btn:hover{background:rgba(76,141,255,.22);}
.btn.warm{background:linear-gradient(135deg,rgba(255,171,77,.24),rgba(255,140,60,.14));
  border-color:rgba(255,171,77,.38);color:#ffe4c1;}
.empty{font-size:12px;color:#6b88ad;text-align:center;padding:18px 0;}

@media (max-width:980px){
  .body{flex-direction:column;}
  .right{width:auto;flex:0 0 auto;max-height:none;}
  .tiles{grid-template-columns:repeat(4,1fr);}
  .devs{grid-template-columns:repeat(4,minmax(0,1fr));}
}
`;

class Xiaoboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._room = '__all__';
    this._tab = 'light';
    this._sheet = null;
    this._sig = '';
    this._built = false;
    this._tick = null;
  }

  setConfig(config) {
    this._config = config || {};
    this._title = this._config.title || '我的家';
    this._built = false;
    if (this._hass) { this._build(); this._sig = ''; this._paint(); }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    const sig = this._signature();
    if (sig !== this._sig) { this._sig = sig; this._paint(); }
  }

  getCardSize() { return 14; }

  /* ---------------- 数据层 ---------------- */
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
      if (!/[\u4e00-\u9fa5]/.test(nm0)) continue;
      if (/指示灯|indicator|_/.test(nm0)) continue;
      if (NOT_A_LIGHT.test(nm0)) continue;
      const dev = devs[ent.device_id] || {};
      if (NOT_A_LIGHT.test(dev.name || '') || NOT_A_LIGHT.test(dev.name_by_user || '')) continue;
      const area = ent.area_id || (devs[ent.device_id] && devs[ent.device_id].area_id) || '_none';
      (out[area] = out[area] || []).push(ent.entity_id);
    }
    return out;
  }

  /* 同一房间内共用同一继电器回路的灯合并成一组（物理上一个键控多盏） */
  _lightGroups() {
    const lights = this._areaLights();
    const out = {};
    for (const areaId of Object.keys(lights)) {
      const buckets = [];
      const idx = {};
      for (const id of lights[areaId]) {
        const ch = this._chanFor(id);
        const key = ch || ('#' + id);
        if (idx[key] == null) { idx[key] = buckets.length; buckets.push({ key, chan: ch, ids: [] }); }
        buckets[idx[key]].ids.push(id);
      }
      out[areaId] = buckets;
    }
    return out;
  }

  _nmOf(id) {
    const st = this._hass.states[id];
    const n = (st && st.attributes && st.attributes.friendly_name) || id;
    return n.replace(/\s+灯$/, '');
  }

  /* 组名：多盏取公共前缀；取不到就取公共后缀（如「筒灯」）；再取不到才用首个名 */
  _grpLabel(ids) {
    if (ids.length === 1) return this._nmOf(ids[0]);
    const names = ids.map((i) => this._nmOf(i));
    let p = names[0];
    for (const n of names) {
      let k = 0;
      while (k < p.length && k < n.length && p[k] === n[k]) k++;
      p = p.slice(0, k);
    }
    p = p.replace(/[\s0-9]+$/g, '');
    if (p.length >= 2) return p;
    const rev = names.map((n) => n.replace(/[\s0-9]+/g, '').split('').reverse());
    let s = rev[0];
    for (const r of rev) {
      let k = 0;
      while (k < s.length && k < r.length && s[k] === r[k]) k++;
      s = s.slice(0, k);
    }
    s = s.reverse().join('').replace(/^灯$/, '').replace(/[\s0-9]+$/g, '').replace(/灯灯$/, '灯');
    if (s.length >= 2) return s;
    return names[0] + ' 等 ' + names.length + ' 盏';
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
      const v = parseFloat(st.state);
      if (deviceClass === 'temperature' && (isNaN(v) || v < 2 || v > 38)) continue;
      if (deviceClass === 'humidity' && (isNaN(v) || v < 5 || v > 100)) continue;
      return st;
    }
    return null;
  }

  /* 灯的回路继电器：找不到就返回 null，按灯具自身状态判断 */
  _chanFor(id) {
    const st = this._hass.states[id];
    if (!st) return null;
    const ent = (this._hass.entities || {})[id] || {};
    const dev = (this._hass.devices || {})[ent.device_id] || {};
    const nm = [st.attributes && st.attributes.friendly_name, ent.original_name, ent.name,
      dev.name, dev.name_by_user].filter(Boolean).join(' ');
    for (const [re, ch] of LIGHT_GATES) {
      if (re.test(nm)) return this._hass.states[ch] ? ch : null;
    }
    return null;
  }

  /* 有效状态：墙上的继电器没合闸，灯就一定不亮，不管云端还记不记着「开」 */
  _effOn(id) {
    const st = this._hass.states[id];
    if (!st || st.state !== 'on') return false;
    const ch = this._chanFor(id);
    if (!ch) return true;
    return this._hass.states[ch].state === 'on';
  }

  _on(ids) { return ids.filter((id) => this._effOn(id)); }

  /* 开/关灯时连墙上的继电器一起动，否则灯亮了也没电 */
  _switchLight(ids, on) {
    const svc = on ? 'turn_on' : 'turn_off';
    const chans = new Set();
    for (const id of ids) {
      const ch = this._chanFor(id);
      if (ch) chans.add(ch);
      this._hass.callService('light', svc, { entity_id: id });
    }
    for (const ch of chans) this._hass.callService('switch', svc, { entity_id: ch });
  }

  _sgBase() {
    const h = this._hass;
    if (!h) return null;
    for (const id of Object.keys(h.states)) {
      if (!/^sensor\.state_grid_.+_balance$/.test(id)) continue;
      const st = h.states[id];
      if (st && st.state !== 'unavailable' && st.state !== 'unknown') return id.slice(0, -'_balance'.length);
    }
    return null;
  }

  _wx() {
    const h = this._hass;
    if (!h) return null;
    const g = (k) => {
      const st = h.states['sensor.xiaomi_weather_' + k];
      return st && st.state !== 'unavailable' && st.state !== 'unknown' ? st : null;
    };
    const cond = g('condition');
    const temp = g('temperature');
    if (cond && temp) {
      const fc = g('forecast');
      const hr = g('hourly');
      const aqi = g('aqi');
      const aq = (aqi && aqi.attributes) || {};
      return {
        src: '小米天气', cond: cond.state, temp: temp.state, loc: '湖北 · 沙市',
        feel: g('feels_like'), hum: g('humidity'), wind: g('wind_speed'), uv: g('uv_index'),
        press: g('pressure'), vis: g('visibility'), sunrise: g('sunrise'), sunset: g('sunset'),
        aqi: aqi ? aqi.state : null, aqiLevel: aq.level || '',
        hours: (hr && hr.attributes && hr.attributes.hours) || [],
        fc: (fc && fc.attributes && fc.attributes.forecast) || null,
      };
    }
    const wid = Object.keys(h.states).find((id) => id.startsWith('weather.'));
    if (!wid) return null;
    const st = h.states[wid];
    const a = st.attributes || {};
    const fc = (a.forecast || []).slice(0, 5).map((f) => ({
      date: String(f.datetime || '').slice(0, 10),
      day: WX_CN[f.condition] || f.condition || '未知',
      night: '',
      high: f.temperature != null ? Math.round(f.temperature) : null,
      low: f.templow != null ? Math.round(f.templow) : null,
    }));
    return {
      src: 'HA 天气', cond: WX_CN[st.state] || st.state,
      temp: a.temperature != null ? Math.round(a.temperature) : '--',
      feel: null, hum: a.humidity != null ? { state: Math.round(a.humidity) } : null,
      wind: a.wind_speed != null ? { state: a.wind_speed } : null, uv: null,
      aqi: null, aqiLevel: '', fc,
    };
  }

  _findEntity(slot) {
    const h = this._hass;
    if (!h) return null;
    if (slot.ent && h.states[slot.ent]) return slot.ent;
    if (!slot.match) return null;
    const devs = h.devices || {};
    const ents = h.entities || {};
    for (const id of Object.keys(h.states)) {
      const dom = id.split('.')[0];
      if (!['switch', 'sensor', 'fan', 'binary_sensor', 'button'].includes(dom)) continue;
      const ent = ents[id] || {};
      const dev = devs[ent.device_id] || {};
      const hay = [id, ent.original_name, ent.name, dev.name, dev.name_by_user].filter(Boolean).join(' ');
      if (!slot.match.test(hay)) continue;
      if (dom === 'sensor' || dom === 'binary_sensor' || dom === 'button') continue;
      return id;
    }
    return null;
  }

  _signature() {
    if (!this._hass) return '';
    const lights = this._areaLights();
    let s = this._room + this._tab;
    const sgB = this._sgBase();
    if (sgB) {
      for (const k of ['balance', 'esti_amt', 'daily_ele_num', 'month_ele_num', 'last_month_ele_num', 'last_month_ele_cost', 'year_ele_cost', 'year_ele_num']) {
        const st = this._hass.states[sgB + '_' + k];
        s += k + (st ? st.state : 'x');
      }
    }
    for (const k of Object.keys(lights)) {
      for (const id of lights[k]) {
        const st = this._hass.states[id];
        s += id + st.state + ((st.attributes && st.attributes.brightness) || 0) + (this._chanFor(id) ? '*' : '');
        const ch = this._chanFor(id);
        if (ch) s += this._hass.states[ch].state;
      }
    }
    for (const ch of Object.keys(this._hass.states || {})) {
      if (/^switch\.(linp|seomsh)_/.test(ch) && this._hass.states[ch].state === 'on') s += ch + '1';
    }
    for (const id of Object.keys(this._hass.states)) {
      if (!/haier|xiaomi_weather|^weather\./i.test(id)) continue;
      s += id + this._hass.states[id].state;
    }
    for (const slot of DEVICE_SLOTS) {
      const id = this._findEntity(slot);
      const st = id ? this._hass.states[id] : null;
      s += slot.key + (st ? st.state : 'none');
    }
    for (const id of Object.keys(this._hass.states)) {
      if (!id.startsWith('climate.')) continue;
      const st = this._hass.states[id];
      s += id + st.state + ((st.attributes && st.attributes.temperature) || '') + ((st.attributes && st.attributes.current_temperature) || '');
    }
    return s;
  }

  /* ---------------- 结构 ---------------- */
  _build() {
    const root = this.shadowRoot;
    root.innerHTML = `<style>${CSS}</style>
      <div class="board">
        <div class="head">
          <div class="greet"><div class="hn">潘潘和俊儿的家</div><div class="g1"></div><div class="g2"></div></div>
          <div class="clock"><b>--:--</b><i>:--</i></div>
          <div class="hstats">
            <div class="hstat"><em>灯光</em><b class="s-lights">-</b></div>
            <div class="hstat"><em>设备</em><b class="s-devs">-</b></div>
            <div class="hstat"><em>状态</em><b class="live"><s></s>在线</b></div>
          </div>
        </div>
        <div class="body">
          <div class="main">
            <div class="tiles"></div>
            <div class="rtitle"><s></s>天气 · 小米</div>
            <div class="wx"></div>
            <div class="rtitle"><s></s>空调</div>
            <div class="acs"></div>
            <div class="rtitle"><s></s>常用设备</div>
            <div class="devs"></div>
            <div class="rtitle"><s></s>电费 · 国家电网</div>
            <div class="power"></div>
            <div class="rtitle"><s></s>空间</div>
            <div class="rooms"></div>
          </div>
          <div class="right card">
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
        <div class="sheet"><div class="spanel"><div class="sh"><h4 class="sht"></h4><span class="sx">✕</span></div>
          <div class="sb"></div>
          <div class="sfoot"></div>
          <div class="sn">按房间操作即可；底部「全部」按钮需要点两次才生效</div></div></div>
      </div>`;
    this._built = true;

    root.querySelector('.rooms').addEventListener('click', (e) => {
      const c = e.target.closest('.room');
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
    root.querySelector('.power').addEventListener('click', (e) => {
      const c = e.target.closest('.pw');
      if (!c || !c.dataset.id) return;
      this._moreInfo(c.dataset.id);
    });
    root.querySelector('.foot').addEventListener('click', (e) => {
      const b = e.target.closest('.btn');
      if (!b) return;
      const lights = this._areaLights();
      const ids = this._room === '__all__' ? Object.values(lights).flat() : (lights[this._room] || []);
      const svc = b.dataset.act === 'allon';
      this._switchLight(ids, svc);
    });
    root.querySelector('.list').addEventListener('click', (e) => {
      const sw = e.target.closest('.sw');
      if (!sw) return;
      const ids = (sw.dataset.ids || sw.dataset.id).split(',').filter(Boolean);
      const on = this._effOn(ids[0]);
      const ch = this._chanFor(ids[0]);
      if (ch) this._hass.callService('switch', on ? 'turn_off' : 'turn_on', { entity_id: ch });
      this._hass.callService('light', on ? 'turn_off' : 'turn_on', { entity_id: ids });
      setTimeout(() => { this._sig = ''; this._paint(); }, 700);
    });
    root.querySelector('.list').addEventListener('input', (e) => {
      const r = e.target.closest('input[type=range]');
      if (!r) return;
      const label = r.parentElement.querySelector('em');
      if (label) label.textContent = Number(r.value) + '%';
    });
    root.querySelector('.list').addEventListener('change', (e) => {
      const r = e.target.closest('input[type=range]');
      if (!r) return;
      this._hass.callService('light', 'turn_on', { entity_id: r.dataset.id, brightness_pct: Number(r.value) });
      setTimeout(() => { this._sig = ''; this._paint(); }, 700);
    });
    root.querySelector('.devs').addEventListener('click', (e) => {
      const d = e.target.closest('.dev');
      if (!d || d.classList.contains('empty')) return;
      if (d.dataset.k === 'fridge') { this._moreInfo(d.dataset.id); return; }
      this._toggleDevice(d.dataset.id);
    });
    root.querySelector('.acs').addEventListener('click', (e) => {
      const c = e.target.closest('.ac');
      if (!c) return;
      this._toggleDevice(c.dataset.id);
    });
    root.querySelector('.tiles').addEventListener('click', (e) => {
      const t = e.target.closest('.tile');
      if (!t) return;
      /* 只展开二级面板，不直接执行；动作在面板里按房间点 */
      this._sheet = this._sheet === t.dataset.key ? null : t.dataset.key;
      this._paintSheet();
    });
    const sheetEl = root.querySelector('.sheet');
    sheetEl.addEventListener('click', (e) => {
      if (e.target.closest('.sx') || e.target === sheetEl) {
        this._sheet = null;
        this._paintSheet();
        return;
      }
      const g = e.target.closest('.go');
      if (g) { this._sheetAct(g.dataset.k, g.dataset.id); return; }
      const b = e.target.closest('.sfoot .b');
      if (b) this._sheetAll(b.dataset.act, b);
    });

    if (!this._tick) {
      this._tick = setInterval(() => this._paintClock(), 1000);
      this._paintClock();
    }
  }

  /* ---------------- 磁贴二级面板（先选房间，避免误触全屋） ---------------- */
  _sheetTitle() {
    const m = { lights: '全屋灯光 · 按房间', ac: '全屋温控 · 按房间', covers: '全屋窗帘 · 按房间', vacuum: '扫地机器人' };
    return m[this._sheet] || '';
  }

  _sheetRows() {
    const rows = [];
    const areas = this._areaList();
    if (this._sheet === 'lights') {
      const lights = this._areaLights();
      for (const a of areas) {
        const ids = lights[a.id] || [];
        if (!ids.length) continue;
        const on = this._on(ids).length;
        rows.push({ k: 'light', id: a.id, room: a.name, txt: '亮 ' + on + ' / ' + ids.length, allOn: ids.length > 0 && on >= ids.length });
      }
    } else if (this._sheet === 'ac' || this._sheet === 'covers' || this._sheet === 'vacuum') {
      const ents = this._hass.entities || {}, devs = this._hass.devices || {};
      const dom = this._sheet === 'ac' ? 'climate.' : 'cover.';
      for (const a of areas) {
        if (this._sheet === 'vacuum') break;
        for (const id of Object.keys(this._hass.states)) {
          if (!id.startsWith(dom)) continue;
          const ent = ents[id] || {}, dev = devs[ent.device_id] || {};
          const aid = ent.area_id || dev.area_id || '';
          if (aid !== a.id) continue;
          const st = this._hass.states[id];
          const t = st.attributes || {};
          if (dom === 'climate.') {
            const on = st.state !== 'off';
            const txt = on
              ? (t.temperature ? t.temperature + '°C' : '开启') + (t.current_temperature ? ' · 室温 ' + t.current_temperature + '°' : '')
              : '已关闭';
            rows.push({ k: 'climate', id, room: a.name, txt, allOn: on });
          } else {
            const open = st.state === 'open';
            const txt = open ? '已打开' + (t.current_position != null ? ' ' + t.current_position + '%' : '') : '已关闭';
            rows.push({ k: 'cover', id, room: a.name, txt, allOn: open });
          }
        }
      }
      if (this._sheet === 'vacuum') {
        const id = 'vacuum.roborock_ca86_2mv3_robot_cleaner';
        const st = this._hass.states[id];
        if (st) {
          const txt = ({ docked: '在充电', charging: '充电中', cleaning: '清扫中', returning: '回充中', idle: '待机', paused: '暂停' }[st.state] || st.state);
          rows.push({ k: 'vac', id, room: '扫地机器人', txt, allOn: st.state === 'cleaning' });
        }
      }
    }
    return rows;
  }

  _paintSheet() {
    const root = this.shadowRoot;
    const sh = root.querySelector('.sheet');
    if (!sh) return;
    if (!this._sheet) { sh.classList.remove('open'); return; }
    sh.classList.add('open');
    sh.querySelector('.sht').textContent = this._sheetTitle();
    const rows = this._sheetRows();
    sh.querySelector('.sb').innerHTML = rows.map((r) => `<div class="srow">
      <span class="rn">${r.room}</span><span class="rv">${r.txt}</span>
      <span class="go${r.allOn ? ' off' : ''}" data-k="${r.k}" data-id="${r.id}">${r.allOn ? '关闭' : '打开'}</span></div>`).join('')
      || '<div class="empty">没有可操作的设备</div>';
    const acts = this._sheet === 'vacuum' ? null : [{ a: 'on', l: '全部打开' }, { a: 'off', l: '全部关闭' }];
    const armed = this._sheetArm && Date.now() - (this._sheetArmTs || 0) < 5000 ? this._sheetArm : null;
    sh.querySelector('.sfoot').innerHTML = acts
      ? acts.map((x) => `<div class="b${armed === x.a ? ' armed' : ''}" data-act="${x.a}" data-lbl="${x.l}">${armed === x.a ? '再点一次 · ' + x.l : x.l}</div>`).join('')
      : '';
    sh.querySelector('.sn').style.display = acts ? '' : 'none';
  }

  _sheetAct(k, id) {
    const h = this._hass;
    if (k === 'light') {
      const ids = this._areaLights()[id] || [];
      if (!ids.length) return;
      this._switchLight(ids, !(this._on(ids).length >= ids.length));
    } else if (k === 'climate') {
      const st = h.states[id];
      if (st) h.callService('climate', st.state === 'off' ? 'turn_on' : 'turn_off', { entity_id: id });
    } else if (k === 'cover') {
      const st = h.states[id];
      if (st) h.callService('cover', st.state === 'open' ? 'close_cover' : 'open_cover', { entity_id: id });
    } else if (k === 'vac') {
      const st = h.states[id];
      if (st) h.callService('vacuum', st.state === 'cleaning' ? 'return_to_base' : 'start', { entity_id: id });
    }
    setTimeout(() => { this._sig = ''; this._paint(); }, 800);
  }

  _sheetAll(act, el) {
    /* 两段式确认：状态放在实例上，避免重绘把按钮文案冲掉 */
    if (this._sheetArm !== act || Date.now() - (this._sheetArmTs || 0) > 5000) {
      this._sheetArm = act;
      this._sheetArmTs = Date.now();
      this._paintSheet();
      clearTimeout(this._armT);
      this._armT = setTimeout(() => {
        this._sheetArm = null;
        this._paintSheet();
      }, 5000);
      return;
    }
    clearTimeout(this._armT);
    this._sheetArm = null;
    const key = this._sheet;
    this._sheet = null;
    const on = act === 'on';
    const h = this._hass;
    if (key === 'lights') this._switchLight(Object.values(this._areaLights()).flat(), on);
    else if (key === 'ac') for (const id of Object.keys(h.states).filter((i) => i.startsWith('climate.'))) h.callService('climate', on ? 'turn_on' : 'turn_off', { entity_id: id });
    else if (key === 'covers') for (const id of Object.keys(h.states).filter((i) => i.startsWith('cover.'))) h.callService('cover', on ? 'open_cover' : 'close_cover', { entity_id: id });
    this._paintSheet();
    setTimeout(() => { this._sig = ''; this._paint(); }, 900);
  }

  _toggleDevice(id) {
    if (!id || !this._hass.states[id]) return;
    const dom = id.split('.')[0];
    const st = this._hass.states[id];
    if (dom === 'vacuum') {
      const act = st.state === 'docked' ? 'start' : (st.state === 'cleaning' ? 'return_to_base' : 'start');
      this._hass.callService('vacuum', act, { entity_id: id });
    } else if (dom === 'climate') {
      this._hass.callService('climate', st.state === 'off' ? 'turn_on' : 'turn_off', { entity_id: id });
    } else if (dom === 'fan' || dom === 'switch' || dom === 'light') {
      this._hass.callService(dom, st.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: id });
    }
  }

  _moreInfo(id) {
    if (!id) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', {
      detail: { entityId: id }, bubbles: true, composed: true,
    }));
  }

  _runTile(key) {
    const h = this._hass;
    if (key === 'lights') {
      const ids = Object.values(this._areaLights()).flat();
      const on = this._on(ids);
      const svc = on.length >= ids.length ? false : true;
      this._switchLight(ids, svc);
    } else if (key === 'ac') {
      const ids = Object.keys(h.states).filter((id) => id.startsWith('climate.'));
      const anyOn = ids.some((id) => h.states[id].state !== 'off');
      for (const id of ids) h.callService('climate', anyOn ? 'turn_off' : 'turn_on', { entity_id: id });
    } else if (key === 'covers') {
      const ids = Object.keys(h.states).filter((id) => id.startsWith('cover.'));
      const anyOpen = ids.some((id) => h.states[id].state === 'open');
      for (const id of ids) h.callService('cover', anyOpen ? 'close_cover' : 'open_cover', { entity_id: id });
    } else if (key === 'vacuum') {
      const id = 'vacuum.roborock_ca86_2mv3_robot_cleaner';
      if (!h.states[id]) return;
      const st = h.states[id].state;
      h.callService('vacuum', st === 'docked' ? 'start' : 'return_to_base', { entity_id: id });
    }
  }

  /* ---------------- 渲染 ---------------- */
  _paintClock() {
    if (!this._built) return;
    const root = this.shadowRoot;
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const b = root.querySelector('.clock b');
    const i = root.querySelector('.clock i');
    if (b) b.textContent = p(now.getHours()) + ':' + p(now.getMinutes());
    if (i) i.textContent = ':' + p(now.getSeconds());
    const g1 = root.querySelector('.greet .g1');
    const g2 = root.querySelector('.greet .g2');
    const hh = now.getHours();
    const hi = hh < 5 ? '凌晨好' : hh < 11 ? '早上好' : hh < 13 ? '中午好' : hh < 18 ? '下午好' : '晚上好';
    if (g1) g1.textContent = hi + '，马俊';
    if (g2) {
      const wd = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
      g2.textContent = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 星期' + wd;
    }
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
    this._paintClock();

    /* 快捷场景 */
    const clim = Object.keys(this._hass.states).filter((id) => id.startsWith('climate.'));
    const climOn = clim.filter((id) => this._hass.states[id].state !== 'off');
    const covs = Object.keys(this._hass.states).filter((id) => id.startsWith('cover.'));
    const covOpen = covs.filter((id) => this._hass.states[id].state === 'open');
    const vacId = 'vacuum.roborock_ca86_2mv3_robot_cleaner';
    const vac = this._hass.states[vacId];
    const vacTxt = vac ? ({ docked: '在充电', charging: '充电中', cleaning: '清扫中', returning: '回充中', idle: '待机', paused: '暂停' }[vac.state] || vac.state) : '--';
    const tiles = [
      { key: 'lights', icon: 'mdi:lightbulb-group', tt: '全屋灯光', tv: onIds.length + '<small> / ' + allIds.length + '</small>', on: onIds.length > 0 },
      { key: 'ac', icon: 'mdi:air-conditioner', tt: '全屋温控', tv: climOn.length + '<small> / ' + clim.length + '</small>', on: climOn.length > 0 },
      { key: 'covers', icon: 'mdi:curtains', tt: '全屋窗帘', tv: covOpen.length + '<small> / ' + covs.length + '</small>', on: covOpen.length > 0 },
      { key: 'vacuum', icon: 'mdi:robot-vacuum', tt: '扫地机器人', tv: vacTxt, on: !!(vac && vac.state === 'cleaning') },
    ];
    root.querySelector('.tiles').innerHTML = tiles.map((t) => `<div class="tile card${t.on ? ' on' : ''}" data-key="${t.key}">
      <ha-icon icon="${t.icon}"></ha-icon><div class="tt">${t.tt}</div><div class="tv">${t.tv}</div></div>`).join('');

    /* 空调（5 台全摆上） */
    const acAreas = areas;
    const climAll = Object.keys(this._hass.states).filter((id) => id.startsWith('climate.'));
    const areaOfClim = {};
    const devsReg = this._hass.devices || {};
    const entsReg = this._hass.entities || {};
    climAll.forEach((id) => {
      const ent = entsReg[id] || {};
      const dev = devsReg[ent.device_id] || {};
      const aid = ent.area_id || dev.area_id || '';
      areaOfClim[id] = aid;
    });
    const ordArea = {};
    areas.forEach((a, i) => { ordArea[a.id] = i; });
    climAll.sort((x, y) => (ordArea[areaOfClim[x]] ?? 99) - (ordArea[areaOfClim[y]] ?? 99));
    root.querySelector('.acs').innerHTML = climAll.map((id) => {
      const st = this._hass.states[id];
      const at = st.attributes || {};
      const on = st.state !== 'off';
      const aid = areaOfClim[id];
      const roomName = areas.find((a) => a.id === aid)?.name || (at.friendly_name || '空调');
      const setT = at.temperature != null ? Math.round(at.temperature) : null;
      const curT = at.current_temperature != null ? at.current_temperature : null;
      const modeTxt = { off: '关闭', cool: '制冷', heat: '制热', dry: '除湿', fan_only: '送风', auto: '自动', heat_cool: '自动' }[st.state] || st.state;
      return `<div class="ac card${on ? ' on' : ''}" data-id="${id}">
        <div class="ah"><ha-icon icon="mdi:${on ? 'snowflake' : 'air-conditioner'}"></ha-icon><span class="an">${roomName}</span></div>
        <div class="at">${setT != null && on ? setT + '<small>°C</small>' : '<small>—</small>'}</div>
        <div class="as">${on ? (curT != null ? '室温 ' + curT + '°C · ' : '') + modeTxt : '已关闭'}</div>
        <span class="mode">${on ? modeTxt : ''}</span>
      </div>`;
    }).join('') || '<div class="empty">未接入空调</div>';

    /* 常用设备（含未接入占位） */
    root.querySelector('.devs').innerHTML = DEVICE_SLOTS.map((slot) => {
      const id = this._findEntity(slot);
      const st = id ? this._hass.states[id] : null;
      if (!st) {
        return `<div class="dev card empty"><ha-icon icon="${slot.icon}"></ha-icon>
          <div class="dn">${slot.name}</div><div class="ds">未接入</div></div>`;
      }
      const on = ['on', 'open', 'cleaning', 'heating', 'cooling'].includes(st.state);
      let txt = st.state;
      let warn = false;
      if (slot.key === 'vacuum') txt = vacTxt;
      else if (slot.key === 'fridge') {
        const fr = this._hass.states[slot.extra];
        const al = slot.alter ? this._hass.states[slot.alter] : null;
        const doors = (slot.doors || []).filter((d) => {
          const ds = this._hass.states[d];
          return ds && ds.state === 'on';
        });
        warn = doors.length > 0;
        txt = '冷藏 ' + (st.state || '--') + '° · 冷冻 ' + (fr ? fr.state : '--') + '°'
          + (al ? ' · 变温 ' + al.state + '°' : '');
        if (warn) txt = '<b class="dw">门未关</b> · ' + txt;
      }
      else if (id.startsWith('climate')) txt = st.state === 'off' ? '关闭' : (st.attributes.temperature ? st.attributes.temperature + '°C · ' + st.state : st.state);
      else if (st.attributes && st.attributes.percentage != null) txt = st.attributes.percentage + '%';
      const nmAttrs = st.attributes || {};
      return `<div class="dev card${on ? ' on' : ''}${warn ? ' warn' : ''}" data-id="${id}" data-k="${slot.key}">
        <ha-icon icon="${slot.icon}"></ha-icon>
        <div class="dn" title="${nmAttrs.friendly_name || slot.name}">${slot.name}</div>
        <div class="ds">${txt}</div></div>`;
    }).join('');

    /* 天气 · 小米（参考卡片式：大图标 + 温度 + 建议 + 指标 + 五日预报） */
    const wx = this._wx();
    const wicon = (txt) => {
      for (const [re, ic] of WX_ICON) if (re.test(txt || '')) return ic;
      return 'mdi:weather-partly-cloudy';
    };
    const wcolor = (txt) => {
      if (/晴/.test(txt || '')) return '#ffcb52';
      if (/雪|冰雹/.test(txt || '')) return '#cfe6ff';
      if (/雨|雷/.test(txt || '')) return '#5f9dff';
      if (/雾|霾|沙尘|浮尘|扬沙/.test(txt || '')) return '#b0c0cf';
      return '#9fb6d6';
    };
    if (wx) {
      const hours = wx.hours || [];
      const isWet = (t) => /雨|雷|雪/.test(t || '');
      const nextWet = hours.find((h, i) => i > 0 && i <= 6 && isWet(h.wx));
      let tip1 = '未来 6 小时无降水';
      if (isWet(wx.cond)) {
        tip1 = nextWet && nextWet.wx !== wx.cond ? `当前${wx.cond}，${nextWet.t} 前后转${nextWet.wx}` : `当前${wx.cond}，短时内仍将持续`;
      } else if (nextWet) {
        tip1 = `${nextWet.t} 前后转${nextWet.wx}，出门带把伞`;
      } else if (hours.length) {
        const far = hours.find((h) => isWet(h.wx));
        if (far) tip1 = `未来 6 小时无降水，${far.t} 之后可能转${far.wx}`;
      }
      const feel = wx.feel ? Number(wx.feel.state) : Number(wx.temp);
      let tip2 = '气温舒适，正常穿着即可';
      if (!isNaN(feel)) {
        if (feel >= 28) tip2 = '适合穿短袖、短裤等夏季服装';
        else if (feel >= 21) tip2 = '短袖或薄长袖都合适';
        else if (feel >= 14) tip2 = '建议薄外套、衬衫或卫衣';
        else if (feel >= 7) tip2 = '建议厚外套、加绒卫衣';
        else if (feel >= 0) tip2 = '建议棉服、毛衣，注意保暖';
        else tip2 = '羽绒服、围巾手套，注意防寒';
      }
      const uv = wx.uv && wx.uv.state != null && !isNaN(Number(wx.uv.state)) ? Number(wx.uv.state) : null;
      if (uv != null && uv >= 6) tip2 += '；紫外线较强，注意防晒';
      if (wx.aqiLevel && /污染/.test(wx.aqiLevel)) tip2 += '；空气较差，建议关窗';

      const days = (wx.fc || []).slice(0, 5);
      const num = (v) => (v == null || v === '' || isNaN(Number(v)) ? null : String(Number(v)));
      const wdName = (ds) => {
        const d = new Date((ds || '') + 'T00:00:00');
        return isNaN(d.getTime()) ? '' : ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
      };
      const dayCells = days.map((d, i) => {
        const label = i === 0 ? '今天' : i === 1 ? '明天' : (wdName(d.date) || '');
        const md = d.date ? d.date.slice(5).replace('-', '/') : '';
        const hi = num(d.high), lo = num(d.low);
        const pop = num(d.pop);
        return `<div class="d"><div class="dw">${label}</div><div class="dd">${md}</div>
          <ha-icon icon="${wicon(d.day)}" style="color:${wcolor(d.day)}"></ha-icon>
          <div class="dh">${hi != null ? hi + '°C' : '--'}</div>
          <div class="dl">${lo != null ? lo + '°C' : '--'}</div>
          <div class="dp">${pop != null ? pop + 'mm' : '--'}</div></div>`;
      }).join('');
      const met = (icon, k, v) => `<div class="m"><ha-icon icon="${icon}"></ha-icon>${k}<b>${v}</b></div>`;
      const windTxt = wx.wind ? (isNaN(Number(wx.wind.state)) ? wx.wind.state : Math.round(Number(wx.wind.state))) + ' km/h' : '--';

      root.querySelector('.wx').innerHTML = `
        <div class="wxtop">
          <ha-icon class="wic" icon="${wicon(wx.cond)}" style="color:${wcolor(wx.cond)}"></ha-icon>
          <div class="wxinfo"><div class="wxcnd">${wx.cond}</div><div class="wxloc">${wx.loc || ''} · ${wx.src}</div></div>
          <div class="wxbig"><div class="wxtemp">${wx.temp}<small>°C</small></div>
            <div class="wxhum">${wx.hum ? Math.round(wx.hum.state) + '%' : '--'}</div></div>
        </div>
        <div class="wxsug">
          <div class="s"><ha-icon icon="mdi:weather-pouring"></ha-icon>${tip1}</div>
          <div class="s"><ha-icon icon="mdi:tshirt-crew-outline"></ha-icon>${tip2}</div>
        </div>
        <div class="wxmet">
          ${met('mdi:water-percent', '湿度', wx.hum ? Math.round(wx.hum.state) + '%' : '--')}
          ${met('mdi:gauge', '气压', wx.press ? wx.press.state + ' hPa' : '--')}
          ${met('mdi:weather-windy', '风速', windTxt)}
          ${met('mdi:eye-outline', '能见度', wx.vis ? Math.round(wx.vis.state) + ' km' : '--')}
          ${met('mdi:weather-sunset-up', '日出', wx.sunrise ? wx.sunrise.state : '--')}
          ${met('mdi:weather-sunset-down', '日落', wx.sunset ? wx.sunset.state : '--')}
        </div>
        <div class="wxdays">${dayCells}</div>
        <div class="wxlink"><span>雷达地图：<a href="https://www.windy.com/30.310/112.250?radar,30.310,112.250,7" target="_blank" rel="noreferrer">Windy 打开</a></span>
          <span>空气 ${wx.aqi ? wx.aqi + ' ' + wx.aqiLevel : '--'}</span>
          <span>紫外线 ${uv != null ? uv : '--'}</span></div>`;
    } else {
      root.querySelector('.wx').innerHTML = '<div class="empty" style="grid-column:span 2">未接入天气</div>';
    }

    /* 电费 · 国家电网（只取当前可用户号） */
    const base = this._sgBase();
    const sgv = (k) => {
      const st = base ? this._hass.states[base + '_' + k] : null;
      return st && st.state !== 'unavailable' && st.state !== 'unknown' ? st : null;
    };
    const bal = sgv('balance');
    const est = sgv('esti_amt');
    const day = sgv('daily_ele_num');
    const mon = sgv('month_ele_num');
    const lmn = sgv('last_month_ele_num');
    const lmc = sgv('last_month_ele_cost');
    const yc = sgv('year_ele_cost');
    const yn = sgv('year_ele_num');
    if (bal || est) {
      const num = (st) => (st ? parseFloat(st.state) : NaN);
      const b = num(bal);
      const m = num(est);
      // 余额还能撑几天：余额 / 本月平均每天电费
      let days = null;
      if (!isNaN(b) && !isNaN(m) && m > 0) {
        const d = new Date().getDate();
        const perDay = m / d;
        if (perDay > 0) days = Math.max(0, Math.floor(b / perDay));
      }
      const card = (cls, icon, k, v, unit, id) => `<div class="pw card ${cls}" ${id ? `data-id="${id}"` : ''}>
        <div class="pk"><ha-icon icon="${icon}"></ha-icon>${k}</div>
        <div class="pv">${v}${unit ? `<small>${unit}</small>` : ''}</div></div>`;
      root.querySelector('.power').innerHTML = [
        `<div class="pw card big" data-id="${bal ? bal.entity_id : ''}">
          <div class="pk"><ha-icon icon="mdi:wallet-outline"></ha-icon>账户余额</div>
          <div class="pv">${bal ? bal.state : '--'}<small>元</small></div>
          <div class="pbar"><i style="width:${!isNaN(b) && b > 0 ? Math.min(100, Math.round((b / (b + (isNaN(m) ? 0 : m))) * 100)) : 0}%"></i></div>
        </div>`,
        card('', 'mdi:receipt-text-outline', '本月电费', est ? est.state : '--', '元', est && est.entity_id),
        card('', 'mdi:lightning-bolt-outline', '当月用电', mon ? mon.state : '--', 'kWh', mon && mon.entity_id),
        card('', 'mdi:chart-bell-curve-cumulative', '今日用电', day ? day.state : '--', 'kWh', day && day.entity_id),
        card('', 'mdi:history', '上月用电', lmn ? lmn.state : '--', 'kWh', lmn && lmn.entity_id),
        card('', 'mdi:cash-multiple', '上月电费', lmc ? lmc.state : '--', '元', lmc && lmc.entity_id),
        card('', 'mdi:calendar-year-outline', '年度用电', yn ? yn.state : '--', 'kWh', yn && yn.entity_id),
        card('', 'mdi:sigma', '年度电费', yc ? yc.state : '--', '元', yc && yc.entity_id),
      ].join('');
      root.querySelector('.power').dataset.days = days != null ? days : '';
    } else {
      root.querySelector('.power').innerHTML = '<div class="empty" style="grid-column:span 2">未接入国家电网</div>';
    }

    root.querySelector('.rooms').innerHTML = [`<div class="room card${this._room === '__all__' ? ' sel' : ''}" data-id="__all__">
        <div class="glow"></div>
        <div class="rh"><ha-icon icon="mdi:home-city-outline"></ha-icon><span class="rn">全屋</span></div>
        <div class="rm">灯光 ${onIds.length}/${allIds.length} · 设备 ${Object.values(this._hass.devices || {}).length}</div>
        <div class="bar"><i style="width:${allIds.length ? (onIds.length / allIds.length) * 100 : 0}%"></i></div>
      </div>`].concat(areas.map((a) => {
      const on = this._on(a.lights).length;
      const t = this._sen(a.id, 'temperature');
      const hum = this._sen(a.id, 'humidity');
      const bits = [`灯光 ${on}/${a.lights.length}`];
      if (t) bits.push(t.state + '°C');
      if (hum) bits.push(Math.round(hum.state) + '%');
      const col = AREA_COLOR[a.name] || '#5b9dff';
      return `<div class="room card${on ? ' lit' : ''}${this._room === a.id ? ' sel' : ''}" data-id="${a.id}" style="border-color:${this._room === a.id ? col : ''}">
        <div class="glow"></div>
        <div class="rh"><ha-icon icon="${AREA_ICON[a.name] || 'mdi:home-outline'}" style="color:${col}"></ha-icon>
          <span class="rn">${a.name}</span></div>
        <div class="rm">${bits.join(' · ')}</div>
        <div class="bar"><i style="width:${a.lights.length ? (on / a.lights.length) * 100 : 0};${on ? '' : 'background:#3a465c'}"></i></div>
      </div>`;
    })).join('');

    /* 右栏 */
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
      ['空气', co2 ? co2.state + 'ppm' : (wx && wx.aqiLevel ? wx.aqiLevel : '--')],
    ].map(([k, v]) => `<div class="metric"><i>${k}</i><b>${v}</b></div>`).join('');

    root.querySelectorAll('.tab').forEach((el) => el.classList.toggle('on', el.dataset.tab === this._tab));

    const list = root.querySelector('.list');
    if (this._tab === 'light') {
      const groups = this._lightGroups();
      /* 全屋：按房间分组 + 组内按回路合并；单房间：只合并，不再重复房间标题 */
      const blocks = sel
        ? [{ name: '', ids: scope, buckets: groups[sel.id] || [], single: true }]
        : areas
          .filter((a) => (groups[a.id] || []).length)
          .map((a) => ({ name: a.name, ids: a.lights, buckets: groups[a.id] || [], single: false }));
      const html = blocks.map((b) => {
        const head = b.single ? '' : `<div class="rg"><span class="rgn">${b.name}</span><span class="rgl"></span>
          <span class="rgt">亮 <b>${this._on(b.ids).length}</b>/${b.ids.length}</span></div>`;
        const rows = b.buckets.map((k) => {
          const on = this._effOn(k.ids[0]);
          const n = k.ids.length;
          const nm = n > 1 ? this._grpLabel(k.ids) : this._nmOf(k.ids[0]);
          const all = k.ids.join(',');
          const pct = n === 1 && this._hass.states[k.ids[0]].attributes.brightness
            ? Math.round((this._hass.states[k.ids[0]].attributes.brightness / 255) * 100) : 0;
          const tip = n > 1 ? k.ids.map((i) => this._nmOf(i)).join(' / ') : nm;
          const cnt = n > 1 ? `<span class="cnt">×${n}</span>` : '';
          const slider = (n === 1 && on) ? `<div class="slide"><input type="range" min="1" max="100" value="${pct}" data-id="${k.ids[0]}"><em>${pct}%</em></div>` : '';
          return `<div class="lrow${on ? ' on' : ''}">
            <div class="nm" title="${tip}">${nm}</div>${cnt}${slider}
            <div class="sw${on ? ' on' : ''}" data-id="${k.ids[0]}" data-ids="${all}"></div></div>`;
        }).join('');
        return head + rows;
      }).join('');
      list.innerHTML = html || '<div class="empty">这个空间没有灯</div>';
    } else if (this._tab === 'climate') {
      list.innerHTML = clim.map((id) => {
        const st = this._hass.states[id];
        const nm = (st.attributes && st.attributes.friendly_name) || id;
        const tv = st.state === 'off' ? '关闭' : (st.attributes.temperature ? st.attributes.temperature + '°C' : st.state);
        return `<div class="lrow${st.state !== 'off' ? ' on' : ''}"><div class="nm">${nm}</div>
          <div class="nm" style="flex:0 0 66px;text-align:right;color:#ffcc88">${tv}</div></div>`;
      }).join('') || '<div class="empty">未接入空调</div>';
    } else {
      const others = Object.keys(this._hass.states)
        .filter((id) => /^(fan|switch|cover|media_player)\./.test(id)).slice(0, 40);
      list.innerHTML = others.map((id) => {
        const st = this._hass.states[id];
        const nm = (st.attributes && st.attributes.friendly_name) || id;
        const on = ['on', 'open', 'playing'].includes(st.state);
        return `<div class="lrow${on ? ' on' : ''}"><div class="nm">${nm}</div>
          <div class="nm" style="flex:0 0 52px;text-align:right;color:#9fc2ee">${st.state}</div></div>`;
      }).join('') || '<div class="empty">未接入家电</div>';
    }

    this._paintSheet();
  }
}

customElements.define('xiaoboard-card', Xiaoboard);

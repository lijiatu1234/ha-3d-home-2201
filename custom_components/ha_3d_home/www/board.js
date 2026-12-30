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
  { key: 'vacuum', name: '扫地机', icon: 'mdi:robot-vacuum', ent: 'vacuum.roborock_ca86_2mv3_robot_cleaner', dom: 'vacuum' },
  { key: 'dish', name: '洗碗机', icon: 'mdi:dishwasher', match: /洗碗/,
    ent: 'switch.bshcn_zb69mc_fe84_switch_status',
    st: 'sensor.bshcn_zb69mc_fe84_dishwasher', left: 'sensor.bshcn_zb69mc_fe84_left_time',
    mode: 'select.bshcn_zb69mc_fe84_mode',
    start: 'button.bshcn_zb69mc_fe84_start_wash', pause: 'button.bshcn_zb69mc_fe84_pause',
    stop: 'button.bshcn_zb69mc_fe84_stop_washing' },
  { key: 'washer', name: '洗衣机', icon: 'mdi:washing-machine', match: /洗衣机|洗衣机房|洗衣设备/,
    ent: 'switch.bshcn_k7d10w_c5e4_switch_status',
    st: 'sensor.bshcn_k7d10w_c5e4_washer', left: 'sensor.bshcn_k7d10w_c5e4_left_time',
    fault: 'sensor.bshcn_k7d10w_c5e4_device_fault', mode: 'select.bshcn_k7d10w_c5e4_mode',
    start: 'button.bshcn_k7d10w_c5e4_start_wash', pause: 'button.bshcn_k7d10w_c5e4_pause',
    stop: 'button.bshcn_k7d10w_c5e4_stop_washing' },
  { key: 'dryer', name: '烘干机', icon: 'mdi:tumble-dryer', match: /烘干|干衣/,
    ent: 'switch.bshcn_k7u10w_2c5d_switch_status',
    st: 'sensor.bshcn_k7u10w_2c5d_dryer', left: 'sensor.bshcn_k7u10w_2c5d_left_time',
    mode: 'select.bshcn_k7u10w_2c5d_mode',
    start: 'button.bshcn_k7u10w_2c5d_start_drying', pause: 'button.bshcn_k7u10w_2c5d_pause' },
  { key: 'purifier', name: '净化器', icon: 'mdi:air-purifier', ent: 'fan.xiaomi_mp5_be04_air_purifier' },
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

/* 西门子家电（米家同步进来的 bshcn 设备）状态与程序中文名 */
const BSH_STATE = { idle: '待机', inactive: '待机', ready: '就绪', running: '运行中', finished: '已完成',
  paused: '暂停', delayedstart: '预约中', error: '故障', off: '已关机', on: '已开机', unknown: '', unavailable: '离线' };
const BSH_MODE = {
  'Smart': '智能洗', 'Energy Saving': '节能洗', 'Quick Wash': '快洗', 'Daily Wash': '日常洗', 'Ultra Clean Washing': '超净洗',
  'Quick Dry': '快烘', 'Mix': '混合', 'Super Dry': '超干', 'AntiBacteria': '除菌', 'Bedding': '床品',
  'SilkDehumidify': '丝绸祛湿', 'Down Coat': '羽绒服', 'Cotton Linen': '棉麻', 'Time Dry': '定时烘干', 'Cold Air': '冷风',
  'Shirt': '衬衫', 'Underwear': '内衣', 'Jeans': '牛仔', 'Sportswear': '运动服', 'Synthetic': '化纤', 'Uniform': '制服',
  'Towels': '毛巾', 'Baby Care': '婴童', 'Pillows': '枕头', 'DeepClean': '深度清洁', 'Sterilization': '除菌',
  'Wool': '羊毛', 'Bdlinen': '床品', 'AOAirWash': '空气洗', 'DarkWash': '深色洗', 'SteamDegem': '蒸汽除皱',
  'Outdoor': '户外', 'Hygiene': '卫生', 'SilentWash': '静音洗', 'Dewrinkle': '除皱', 'Cotton': '棉织物', 'Spin': '单脱水',
  'Drum Clean': '筒自洁', 'InteMix': '强力混合', 'MyTime': '自定时', 'Delicate': '轻柔', 'Rinse': '漂洗',
};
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
.srow .ch{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;}
.srow .ch .go{padding:4px 10px;font-size:11px;border-radius:8px;}
.srow .ch .go.on{background:rgba(90,160,255,.26);border-color:rgba(140,185,255,.45);color:#eaf4ff;font-weight:600;}
.srow .go{flex:0 0 auto;font-size:11.5px;padding:5px 12px;border-radius:8px;cursor:pointer;
  border:1px solid rgba(120,170,255,.28);background:rgba(76,141,255,.12);color:#cfe4ff;}
.srow .go.off{background:rgba(255,175,80,.16);border-color:rgba(255,175,80,.3);color:#ffd9a6;}
.spanel .sfoot{display:flex;gap:8px;margin-top:12px;}
.spanel .sfoot .b{flex:1;text-align:center;padding:10px;border-radius:10px;font-size:12px;cursor:pointer;
  border:1px solid rgba(255,255,255,.09);background:rgba(76,141,255,.1);color:#cfe4ff;}
.spanel .sfoot .b.armed{background:rgba(255,90,90,.28);border-color:rgba(255,90,90,.4);color:#ffe0e0;}
.spanel .sn{font-size:11px;color:#6f829c;margin-top:9px;text-align:center;}
.spanel .sh .sbk{display:none;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;
  cursor:pointer;color:#bfe0ff;background:rgba(76,141,255,.16);border:1px solid rgba(120,180,255,.28);font-size:16px;line-height:1;}
.spanel .sh .sbk.show{display:flex;}
.lc{padding:10px 11px;border-radius:12px;background:linear-gradient(135deg,rgba(26,58,104,.72),rgba(16,34,62,.62));
  border:1px solid rgba(90,160,255,.24);display:flex;flex-direction:column;gap:9px;
  box-shadow:0 0 18px rgba(40,110,220,.10) inset;}
.lc.off{opacity:.62;}
.lc .lc-h{display:flex;align-items:center;gap:6px;font-size:11px;color:#9dc2ee;}
.lc .lc-h span{display:flex;align-items:center;gap:5px;color:#d8ebff;font-weight:600;letter-spacing:.4px;}
.lc .lc-h ha-icon{--mdc-icon-size:14px !important;color:#6fc4ff;}
.lc .lc-h small{margin-left:auto;font-size:10px;color:#7f9dc4;}
.lc .lc-r{display:flex;align-items:center;gap:9px;}
.lc .lc-ic{flex:0 0 24px;height:24px;display:flex;align-items:center;justify-content:center;border-radius:8px;
  background:rgba(76,141,255,.14);border:1px solid rgba(120,180,255,.2);}
.lc .lc-ic ha-icon{--mdc-icon-size:14px !important;color:#8fd0ff;}
.lc .lc-m{flex:1;min-width:0;}
.lc .lc-top{display:flex;align-items:baseline;justify-content:space-between;font-size:11px;color:#a9c4e3;margin-bottom:5px;}
.lc .lc-top b{color:#eef7ff;font-size:12px;font-variant-numeric:tabular-nums;}
.lc .lc-top b em{font-style:normal;font-size:10px;color:#8fb6ea;margin-left:4px;}
.lc input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:5px;border-radius:3px;outline:none;margin:0;cursor:pointer;
  background:linear-gradient(to right,#4aa8ff 0%,#4aa8ff var(--p,50%),rgba(120,160,220,.22) var(--p,50%),rgba(120,160,220,.22) 100%);}
.lc input[type=range][data-ctl=ct]{background:linear-gradient(to right,#ffb45e 0%,#ffe0b8 28%,#f4f4f2 52%,#cfe6ff 78%,#eaf6ff 100%);}
.lc input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;border-radius:50%;
  background:#f2f9ff;border:2px solid #58aaff;box-shadow:0 0 9px rgba(90,170,255,.85);cursor:pointer;}
.lc input[type=range][data-ctl=ct]::-webkit-slider-thumb{border-color:#ffd39a;box-shadow:0 0 9px rgba(255,190,110,.8);}
.lc input[type=range]:disabled{opacity:.45;cursor:not-allowed;}
.srow .go.sub{background:rgba(46,116,220,.2) !important;border-color:rgba(105,175,255,.42) !important;color:#cfe8ff !important;}
.foot{display:flex;gap:8px;}
.btn{flex:1;padding:9px;border-radius:10px;font-size:12px;cursor:pointer;text-align:center;
  border:1px solid rgba(255,255,255,.09);background:rgba(76,141,255,.10);color:#cfe4ff;transition:.18s;}
.btn:hover{background:rgba(76,141,255,.22);}
.btn.warm{background:linear-gradient(135deg,rgba(255,171,77,.24),rgba(255,140,60,.14));
  border-color:rgba(255,171,77,.38);color:#ffe4c1;}
.empty{font-size:12px;color:#6b88ad;text-align:center;padding:18px 0;}

/* ===== v3 一页横向三列 ===== */
.card{padding:10px 11px !important;display:flex;flex-direction:column;min-height:0;}
.hd{margin-bottom:7px !important;font-size:12px !important;}
.body{display:grid !important;grid-template-columns:1.02fr 1.04fr .98fr;gap:9px;flex:1;min-height:0;overflow:hidden;}
.col{display:flex;flex-direction:column;gap:9px;min-height:0;}
.col>section{min-height:0;}
.rttl{display:flex;align-items:center;gap:6px;font-size:10.5px;color:#8ea7c6;letter-spacing:.6px;margin:0 0 6px;}
.rttl s{width:3px;height:10px;border-radius:2px;background:linear-gradient(#6ba7ff,#2f6bd8);display:block;}
.rttl b{margin-left:auto;font-size:10px;color:#7b93b3;font-weight:500;}
/* 常用设备：3×3 迷你格 */
.devs{grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:6px !important;}
.dev{padding:7px 6px !important;border-radius:10px !important;gap:2px !important;min-height:auto !important;}
.dev ha-icon{--mdc-icon-size:16px !important;}
.dev .dn{font-size:10.5px !important;}
.dev .ds{font-size:8.5px !important;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;white-space:normal;}
/* 天气紧凑 */
.card.wx{padding:0 !important;}
.wx{gap:7px !important;}
.wxtop{gap:8px !important;}
.wic{--mdc-icon-size:38px !important;}
.wxcnd{font-size:13px !important;}
.wxloc{font-size:9.5px !important;}
.wxtemp{font-size:26px !important;line-height:1;}
.wxtemp small{font-size:11px !important;}
.wxhum{font-size:10px !important;}
.wxsug{gap:3px !important;padding:5px 7px !important;}
.wxsug .s{font-size:9.5px !important;line-height:1.4;}
.wxsug .s ha-icon{--mdc-icon-size:11px !important;}
.wxmet{grid-template-columns:repeat(3,1fr) !important;gap:3px 8px !important;padding:8px 12px !important;}
.wxmet .m{font-size:9px !important;gap:2px !important;padding:1px 0;white-space:nowrap;}
.wxmet .m ha-icon{display:none !important;}
.wxmet .m b{font-size:9.5px !important;}
.wxdays{gap:4px !important;}
.wxdays .d{padding:4px 2px !important;gap:1px !important;}
.wxdays .dw{font-size:9.5px !important;}
.wxdays .dd{font-size:8.5px !important;}
.wxdays .d ha-icon{--mdc-icon-size:15px !important;}
.wxdays .dh{font-size:9.5px !important;}
.wxdays .dl{font-size:9px !important;}
.wxdays .dp{font-size:8.5px !important;}
.wxlink{font-size:9px !important;gap:6px !important;flex-wrap:wrap;}
/* 国家电网：2×2 紧凑 */
.power{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:6px !important;}
.pw{padding:6px 8px !important;border-radius:9px !important;}
.pw .pk{font-size:9px !important;white-space:nowrap;gap:4px !important;}
.pw .pk ha-icon{--mdc-icon-size:11px !important;}
.pw .pv{font-size:13px !important;white-space:nowrap;}
.pw .pv small{font-size:9px !important;}
.pw .pbar{display:none !important;}
/* 空调 5 台 · 横向迷你（名称 + 设定温度同排） */
.acs{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:5px !important;}
.ac{padding:5px 8px !important;border-radius:9px !important;gap:0 !important;display:flex;flex-direction:row;align-items:center;justify-content:space-between;}
.ac .ah{display:flex;align-items:center;gap:4px;min-width:0;}
.ac .an{font-size:10.5px !important;gap:4px !important;}
.ac .an ha-icon{--mdc-icon-size:13px !important;}
.ac .at{font-size:13px !important;line-height:1.1 !important;margin:0 !important;}
.ac .at small{font-size:9px !important;}
.ac .as{display:none !important;}
.ac .mode{display:none !important;}
/* 空间 · 三列 */
.rooms{grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:5px !important;}
.rm{padding:4px 6px !important;border-radius:9px !important;gap:0 !important;display:flex;flex-direction:column;cursor:pointer;transition:.18s;}
.rm:hover{border-color:rgba(90,150,255,.36);}
.rm .rmn{font-size:10.5px !important;color:#d7e5f6;display:flex;align-items:center;gap:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.rm .rmn ha-icon{--mdc-icon-size:12px !important;}
.rm .rml{font-size:9px !important;color:#8ba1bf;}
.rm .rmt{font-size:9px !important;color:#6f829c;}
/* 窗帘卡（右上） */
.curs{display:flex;flex-direction:column;gap:5px;}
.crow{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:9px;
  background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.06);}
.crow .cn{flex:1;min-width:0;font-size:11px;color:#d7e5f6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.crow .cv{font-size:9.5px;color:#7b93b3;flex:0 0 auto;}
.crow .cb{flex:0 0 auto;font-size:10px;padding:3px 7px;border-radius:7px;cursor:pointer;
  border:1px solid rgba(120,170,255,.26);background:rgba(76,141,255,.12);color:#cfe4ff;}
.crow .cb.cl{background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.1);color:#93a8c1;}
.crow .cb.cs{background:rgba(255,214,120,.1);border-color:rgba(255,214,120,.26);color:#ffd88a;}
/* 平面图占位（中列，等模型） */
.ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;
  flex:1;min-height:118px;border-style:dashed !important;border-color:rgba(120,170,255,.22) !important;
  background:rgba(76,141,255,.035) !important;cursor:default;}
.ph ha-icon{--mdc-icon-size:26px !important;color:#5b9dff;opacity:.75;}
.ph b{font-size:12px;color:#cfe4ff;font-weight:500;}
.ph small{font-size:9.5px;color:#6f829c;text-align:center;line-height:1.6;}
.foot{margin-top:6px;}
.foot .btn{padding:7px !important;font-size:11px !important;}

@media (max-width:980px){
  .body{flex-direction:column;}
  .right{width:auto;flex:0 0 auto;max-height:none;}
  .tiles{grid-template-columns:repeat(4,1fr);}
  .devs{grid-template-columns:repeat(4,minmax(0,1fr));}
}

/* ===== v5 赛博深蓝 · 环形仪表 · 中置平面图 ===== */
.board{
  background:
    radial-gradient(95% 70% at 50% -16%,rgba(28,96,196,.30),transparent 66%),
    radial-gradient(70% 60% at 102% 104%,rgba(20,80,160,.16),transparent 62%),
    linear-gradient(180deg,#040a14 0%,#05101f 52%,#03070e 100%) !important;
}
.board::before{opacity:.6 !important;
  background-image:linear-gradient(rgba(92,164,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(92,164,255,.06) 1px,transparent 1px) !important;
  background-size:38px 38px !important;}
.board::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;pointer-events:none;z-index:2;
  background:linear-gradient(90deg,transparent,rgba(96,180,255,.8),transparent);opacity:.65;}
.card{
  border:1px solid rgba(86,152,255,.26) !important;border-radius:11px !important;position:relative;
  background:linear-gradient(165deg,rgba(10,24,44,.92),rgba(5,12,24,.95)) !important;
  box-shadow:0 8px 20px rgba(0,0,0,.5),inset 0 0 26px rgba(52,124,224,.07) !important;
}
.card::before{content:"";position:absolute;left:9px;right:9px;top:0;height:1px;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(120,190,255,.6),transparent);}
.dev::before,.rm::before,.pw::before,.ac::before,.crow::before{display:none !important;}
.card ha-icon{color:#6fc4ff !important;filter:drop-shadow(0 0 7px rgba(80,170,255,.45));}
.dev.on ha-icon,.ac.on ha-icon,.dev.warn ha-icon{color:#ffc266 !important;filter:drop-shadow(0 0 10px rgba(255,170,60,.6));}
.rttl s{background:linear-gradient(#63c2ff,#1f5fd0) !important;box-shadow:0 0 8px rgba(90,180,255,.7);}
.rttl{color:#7fa6d4 !important;letter-spacing:1.2px !important;}

/* 顶部环形仪表 */
.head{display:grid !important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) !important;
  align-items:center !important;gap:10px !important;}
.greet{justify-self:start;flex:0 0 auto;}
.brand{justify-self:center;text-align:center;font-size:16px;font-weight:700;letter-spacing:4px;
  color:#e8f4ff;text-shadow:0 0 20px rgba(80,170,255,.55);white-space:nowrap;}
.brand span{display:block;font-size:7.5px;letter-spacing:2.6px;color:#5f8ec4;margin-top:3px;font-weight:500;}
.hright{justify-self:end;display:flex;align-items:center;gap:12px;}
.clock{margin-left:0 !important;}
.hrings{display:flex;gap:13px;align-items:center;}
.hr{display:flex;flex-direction:column;align-items:center;gap:4px;}
.hr em{font-style:normal;font-size:8.5px;letter-spacing:1.4px;color:#6c8dbb;}
.ring{--p:0;--c:#3f8cff;width:50px;height:50px;border-radius:50%;position:relative;display:grid;place-items:center;
  background:conic-gradient(from -90deg,var(--c) calc(var(--p) * 1%),rgba(78,132,205,.14) 0);
  box-shadow:0 0 16px rgba(60,140,255,.3);}
.ring::after{content:"";position:absolute;inset:5px;border-radius:50%;
  background:radial-gradient(circle at 50% 28%,#0e2138,#040b16);box-shadow:inset 0 0 10px rgba(60,150,255,.3);}
.ring b{position:relative;z-index:1;font-size:10.5px;font-weight:700;color:#dcecff;font-variant-numeric:tabular-nums;}
.clock b{color:#eaf6ff !important;text-shadow:0 0 26px rgba(70,150,255,.65) !important;}
.clock i{color:#5aa8ff !important;}
.hstat{background:rgba(30,70,130,.22) !important;border-color:rgba(86,152,255,.2) !important;}

/* 三列：左设备 / 中平面图 / 右窗帘空间 */
.body{grid-template-columns:.9fr 1.46fr .95fr !important;grid-template-rows:1fr !important;overflow:hidden !important;}
.col{gap:7px !important;min-height:0;overflow:hidden;}
.board{padding:12px 14px !important;}

/* 右列压缩，保证一页收得下 */
.rooms{grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:4px !important;}
.rm{padding:3px 6px !important;border-radius:8px !important;}
.rm .rmn{font-size:9.5px !important;gap:3px !important;}
.rm .rmn ha-icon{--mdc-icon-size:11px !important;}
.rm .rml,.rm .rmt{font-size:8.5px !important;line-height:1.3;white-space:normal;word-break:keep-all;}
.curs{gap:4px !important;}
.crow{padding:4px 7px !important;}
.crow .cn{font-size:10px !important;}
.crow .cv{font-size:8.5px !important;}
.crow .cb{font-size:9px !important;padding:2px 6px !important;}
.foot{margin-top:4px !important;}
.foot .btn{padding:6px !important;font-size:10.5px !important;}
.wxmini{padding:7px 10px 3px !important;}
.wxm-m{padding:4px 10px 5px !important;}
.wxmore{padding:0 10px 6px !important;}
.ph{min-height:140px !important;}

/* 中列平面图 */
.ph{flex:1 1 auto;min-height:190px;border:1px solid rgba(96,170,255,.34) !important;border-style:solid !important;
  overflow:hidden;background:radial-gradient(circle at 50% 42%,rgba(44,110,210,.18),transparent 62%),rgba(6,16,30,.72) !important;}
.ph::after{content:"";position:absolute;inset:0;pointer-events:none;
  background-image:linear-gradient(rgba(96,170,255,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(96,170,255,.075) 1px,transparent 1px);
  background-size:24px 24px;}
.ph ha-icon{--mdc-icon-size:40px !important;color:#5fb6ff !important;position:relative;z-index:1;
  filter:drop-shadow(0 0 16px rgba(70,160,255,.75));}
.ph b,.ph small{position:relative;z-index:1;}
.ph b{font-size:13px !important;color:#d6ebff !important;}

/* 天气迷你卡（点开出二级详情） */
.card.wx{cursor:pointer;padding:0 !important;}
.card.wx:hover{border-color:rgba(120,195,255,.5) !important;}
.wxmini{display:flex;align-items:center;gap:10px;padding:9px 11px 5px;}
.wxmini .wic{--mdc-icon-size:34px !important;}
.wxmini .wxi{flex:1;min-width:0;}
.wxmini .wxcnd{font-size:14px !important;font-weight:650;color:#eaf4ff;}
.wxmini .wxloc{font-size:8.5px !important;color:#6f8dbb;margin-top:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wxmini .wxt{margin-left:auto;text-align:right;line-height:1;}
.wxmini .wxt b{font-size:26px;font-weight:700;color:#f2f9ff;letter-spacing:.5px;font-variant-numeric:tabular-nums;}
.wxmini .wxt small{font-size:10px;color:#8fb2dd;margin-left:2px;}
.wxmini .wxt em{display:block;font-style:normal;font-size:8.5px;color:#7d97b9;margin-top:5px;}
.wxm-m{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px 10px;padding:5px 11px 6px;
  border-top:1px solid rgba(96,160,255,.14);}
.wxm-m .wxm-i{display:flex;align-items:center;gap:4px;font-size:8.5px;color:#6f8dbb;white-space:nowrap;}
.wxm-m .wxm-i b{margin-left:auto;font-size:9.5px;color:#cfe6ff;font-weight:600;}
.wxmore{padding:0 11px 8px;font-size:8.5px;color:#5d8ec4;display:flex;justify-content:space-between;gap:6px;}
.wxmore span:last-child{color:#6fb4ff;flex:0 0 auto;}

/* 电源 / 空调 / 窗帘 / 空间 细节增强 */
.pw .pk ha-icon{color:#7fd0ff !important;}
.pw .pv{color:#eaf5ff !important;}
.pw.big .pv{color:#ffd27a !important;}
.crow{border-color:rgba(86,152,255,.16) !important;background:rgba(20,44,80,.45) !important;}
.crow .cn{color:#d3e6fb !important;}
.crow .cb{border-color:rgba(110,180,255,.34) !important;background:rgba(52,118,220,.18) !important;color:#d6ebff !important;}
.crow .cb.cs{background:rgba(255,214,120,.1) !important;border-color:rgba(255,214,120,.28) !important;color:#ffd88a !important;}
.crow .cb.cl{background:rgba(255,255,255,.05) !important;border-color:rgba(120,160,210,.2) !important;color:#9db4d4 !important;}
.rm{border-color:rgba(86,152,255,.18) !important;background:linear-gradient(165deg,rgba(12,28,50,.85),rgba(6,14,26,.92)) !important;}
.rm .rmn{color:#d9e9fb !important;}
.rm .rml{color:#8fb6e6 !important;}
.rm .rmt{color:#6f8dbb !important;}
.rm:hover{border-color:rgba(120,195,255,.55) !important;box-shadow:0 0 14px rgba(60,140,255,.28) !important;}
.btn{background:rgba(40,96,180,.18) !important;border-color:rgba(96,170,255,.32) !important;color:#dcf0ff !important;}
.btn:hover{background:rgba(60,130,230,.32) !important;box-shadow:0 0 14px rgba(60,140,255,.35);}
.btn.warm{background:linear-gradient(135deg,rgba(255,171,77,.22),rgba(255,140,60,.12)) !important;
  border-color:rgba(255,180,90,.42) !important;color:#ffe4c1 !important;}

/* 常用设备二级面板 */
.devd{display:flex;flex-direction:column;gap:10px;}
.devd-top{display:flex;align-items:center;gap:10px;}
.devd-top ha-icon{--mdc-icon-size:32px !important;}
.devd-info{flex:1;min-width:0;}
.devd-n{font-size:14.5px;color:#eaf5ff;font-weight:650;}
.devd-s{font-size:11px;color:#8fb2dd;margin-top:3px;}
.devd-badge{font-size:10px;padding:3px 9px;border-radius:8px;background:rgba(255,255,255,.07);
  color:#9db4d4;font-weight:600;flex:0 0 auto;}
.devd-badge.on{background:rgba(255,176,80,.18);color:#ffd08a;box-shadow:inset 0 0 12px rgba(255,176,80,.22);}
.devd-met{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 12px;padding:11px 12px;border-radius:11px;
  background:rgba(24,52,92,.5);border:1px solid rgba(86,152,255,.18);}
.devd-met span{display:flex;align-items:center;font-size:11px;color:#8fb2dd;}
.devd-met b{margin-left:auto;font-size:12px;color:#e6f4ff;font-weight:650;}
.devd-met b.warn{color:#ff9a5a;}
.devd-acts{display:flex;gap:8px;flex-wrap:wrap;}
.devd-acts .go{flex:1;text-align:center;padding:9px;border-radius:10px;font-size:12px;cursor:pointer;
  border:1px solid rgba(110,180,255,.34);background:rgba(52,118,220,.18);color:#d6ebff;}
.devd-acts .go:hover{background:rgba(70,150,255,.3);}
.devd-modes-lab{font-size:10.5px;color:#7f9dc4;margin-top:2px;letter-spacing:.5px;}
.devd-modes{display:flex;flex-wrap:wrap;gap:6px;max-height:124px;overflow:auto;padding-right:2px;}
.devd-modes .go{flex:0 0 auto;padding:5px 9px;border-radius:8px;font-size:11px;cursor:pointer;
  background:rgba(52,118,220,.18);border:1px solid rgba(110,180,255,.3);color:#cfe4ff;}
.devd-modes .go.on{background:rgba(90,170,255,.34);border-color:rgba(150,200,255,.6);color:#f2f9ff;font-weight:600;
  box-shadow:0 0 10px rgba(70,150,255,.35) inset;}

/* 二级面板：赛博深蓝 */
.spanel{border-color:rgba(100,175,255,.34) !important;
  background:linear-gradient(160deg,#081a2e,#040c18) !important;
  box-shadow:0 0 0 1px rgba(90,160,255,.14),0 30px 70px rgba(0,0,0,.62),inset 0 0 44px rgba(50,130,230,.1) !important;}
.spanel .sh h4{color:#eaf5ff !important;}
.spanel .sh .sx{background:rgba(60,130,230,.18) !important;color:#bcd9ff !important;}
.srow{background:rgba(24,52,92,.5) !important;border-color:rgba(86,152,255,.18) !important;}
.srow .rn{color:#dbeafb !important;}
.srow .go{background:rgba(52,118,220,.18) !important;border-color:rgba(110,180,255,.34) !important;color:#d6ebff !important;}
.srow .ch .go.on{background:rgba(90,170,255,.32) !important;box-shadow:0 0 12px rgba(70,150,255,.4) inset;}
/* 面板里的天气详情 */
.spanel .wx{background:none !important;border:none !important;box-shadow:none !important;padding:0 !important;cursor:default;}
.spanel .wxtop{padding:0 0 6px !important;gap:12px !important;}
.spanel .wic{--mdc-icon-size:44px !important;}
.spanel .wxcnd{font-size:17px !important;color:#eef6ff !important;}
.spanel .wxloc{font-size:10px !important;color:#7f9dc4 !important;}
.spanel .wxtemp{font-size:30px !important;color:#f4faff !important;}
.spanel .wxsug{padding:4px 0 8px !important;gap:5px !important;}
.spanel .wxsug .s{font-size:11px !important;}
.spanel .wxmet{grid-template-columns:repeat(3,1fr) !important;padding:9px 0 !important;border-top:1px solid rgba(96,160,255,.16) !important;}
.spanel .wxmet .m{font-size:10px !important;}
.spanel .wxmet .m ha-icon{display:inline-flex !important;--mdc-icon-size:13px !important;}
.spanel .wxmet .m b{font-size:11px !important;}
.spanel .wxdays .d{border-right:1px solid rgba(96,160,255,.12) !important;}
.spanel .wxdays .dw{font-size:10.5px !important;}
.spanel .wxdays .dh{font-size:12px !important;}
.spanel .wxdays .dl{font-size:10.5px !important;}
.spanel .wxlink{font-size:10px !important;padding:8px 0 0 !important;}

/* ===== v6 参考图版式：左环境能源空调 / 中平面图 / 右设备窗帘 / 底部小卡 ===== */
.board{padding:10px 13px 9px !important;gap:7px !important;}
/* v6.8：右列与左列等宽，中列加宽；系统通知并入右列底部 */
.body{grid-template-columns:.87fr 1.52fr .87fr !important;gap:8px !important;}
.col.center{gap:8px !important;}
.board .rcol .ntc{padding:6px 8px !important;flex:0 0 auto;}
.board .rcol .nt{padding:3px 1px;gap:4px;}
.board .rcol .nt .ntt{font-size:8.5px;}
.board .rcol .nt .ntx{font-size:9px;}
/* 右列变窄后磁贴/窗帘压缩，保证不挤掉文字 */
.board .rcol .devs{gap:5px !important;}
.board .rcol .dev{padding:4px 5px !important;gap:3px !important;}
.board .rcol .dev .dv-ic{width:19px;height:19px;border-radius:6px;}
.board .rcol .dev .dv-ic ha-icon{--mdc-icon-size:12px !important;}
.board .rcol .dev .dn{font-size:9.5px !important;}
.board .rcol .dev .ds{font-size:7px !important;}
.board .rcol .dev .dv-sw{width:13px;height:8px;}
.board .rcol .dev .dv-sw::after{width:4px;height:4px;top:1px;left:1px;}
.board .rcol .dev.on .dv-sw::after{left:7px;}
.board .rcol .crow{padding:4px 6px !important;gap:4px !important;}
.board .rcol .crow .cn{font-size:9.5px !important;}
.board .rcol .crow .cb{padding:2px 5px !important;font-size:8.5px !important;}
.board .rcol .rttl b{font-size:9px;}
.board .rcol .nt{gap:3px;}
.board .rcol .nt .ntt{font-size:8px;}
.board .rcol .nt .nti{--mdc-icon-size:11px !important;}
.board .rcol .nt .ntx{font-size:8.5px;}
.board .rcol .nt .ntg{font-size:7px;padding:1px 4px;}
.col.center .ph{flex:1 1 auto !important;width:100%;min-height:0 !important;}
.col.center .phimg{object-fit:contain;object-position:center;}
.col.center .ntc{flex:0 0 auto !important;}
.notis{display:flex;flex-direction:column;}
.lcol .rttl:first-child{margin-top:0;}
/* 环境总览 2×2 */
.envs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
.en{padding:7px 9px;border-radius:10px;background:rgba(22,48,86,.5);
  border:1px solid rgba(86,152,255,.16);display:flex;flex-direction:column;gap:1px;min-width:0;}
.en .enh{display:flex;align-items:center;gap:4px;font-size:9.5px;color:#8ba9cd;white-space:nowrap;}
.en .enh ha-icon{--mdc-icon-size:12px !important;}
.en .enval{font-size:16px;font-weight:700;color:#eaf6ff;letter-spacing:.5px;line-height:1.15;
  text-shadow:0 0 14px rgba(80,170,255,.4);white-space:nowrap;}
.en .enx{font-size:8.5px;color:#6f8fb8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
/* 顶部分区条 */
.zonebar{display:flex;align-items:center;gap:6px;padding:0 2px;}
.zonebar i{font-style:normal;font-size:10.5px;color:#cfe4ff;padding:3px 9px;border-radius:7px;
  background:rgba(46,104,190,.24);border:1px solid rgba(96,160,255,.24);white-space:nowrap;}
.zonebar b{margin-left:auto;font-size:10px;color:#7fa4d0;font-weight:500;}
/* 平面图占位：更大更空 */
.ph{border-style:solid !important;border-color:rgba(96,160,255,.28) !important;
  background:radial-gradient(60% 60% at 50% 45%,rgba(28,86,170,.16),rgba(4,10,18,.9)) !important;}
.ph ha-icon{--mdc-icon-size:42px !important;opacity:.55;filter:drop-shadow(0 0 16px rgba(80,170,255,.6));}
.ph b{font-size:13px !important;}
.ph small{font-size:10px !important;}
/* 平面图（蓝图版）铺满中列 */
.ph{overflow:hidden !important;padding:6px !important;
  background:radial-gradient(60% 60% at 50% 45%,rgba(22,70,140,.22),rgba(4,10,18,.92)) !important;}
.phimg{position:absolute;inset:6px;width:calc(100% - 12px);height:calc(100% - 12px);
  object-fit:contain;object-position:center;pointer-events:none;
  filter:drop-shadow(0 0 14px rgba(72,164,255,.35)) saturate(1.05) contrast(1.05);}
.phfall{display:none;flex-direction:column;align-items:center;gap:5px;}
.ph.nolayout .phfall{display:flex;}
/* 常用设备：右侧 2 列 × 3 行，参考图磁贴（图标块 + 名称/状态 + 状态开关） */
.devs{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:6px !important;}
.dev{padding:6px 7px !important;border-radius:10px !important;min-height:0 !important;
  display:flex !important;flex-direction:row !important;align-items:center !important;gap:5px !important;}
.dev .dv-ic{width:23px;height:23px;flex:0 0 auto;border-radius:7px;display:grid;place-items:center;
  background:rgba(44,104,196,.24);border:1px solid rgba(92,158,255,.28);box-shadow:inset 0 0 10px rgba(60,140,255,.18);}
.dev .dv-ic ha-icon{--mdc-icon-size:14px !important;}
.dev .dv-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;}
.dev .dn{font-size:10.5px !important;color:#dbeafb;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dev .ds{font-size:8px !important;color:#7f9dc4;-webkit-line-clamp:2;line-height:1.25;}
.dev .dv-sw{width:17px;height:10px;border-radius:6px;flex:0 0 auto;position:relative;
  background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);transition:.2s;}
.dev .dv-sw::after{content:"";position:absolute;top:1px;left:1px;width:6px;height:6px;border-radius:50%;
  background:#8ea6c2;transition:.2s;}
.dev.on .dv-ic{background:rgba(255,170,70,.2);border-color:rgba(255,186,100,.45);box-shadow:inset 0 0 10px rgba(255,170,70,.25);}
.dev.on .dv-sw{background:rgba(56,146,255,.55);border-color:rgba(120,196,255,.75);box-shadow:0 0 9px rgba(70,150,255,.5);}
.dev.on .dv-sw::after{left:8px;background:#eef8ff;}
.dev.empty .dv-ic{background:rgba(120,140,170,.12);border-color:rgba(140,160,190,.18);}
.dev.empty .dv-sw{opacity:.35;}
.dev.on{background:linear-gradient(160deg,rgba(26,66,128,.55),rgba(8,20,38,.92)) !important;
  border-color:rgba(110,178,255,.38) !important;}
/* 系统通知 */
.notis{display:flex;flex-direction:column;gap:2px;}
.nt{display:flex;align-items:center;gap:6px;padding:3.5px 1px;border-bottom:1px dashed rgba(96,160,255,.12);}
.nt:last-child{border-bottom:none;}
.nt .ntt{font-size:9px;color:#6f8fba;font-variant-numeric:tabular-nums;flex:0 0 auto;}
.nt .nti{--mdc-icon-size:12px !important;flex:0 0 auto;}
.nt .ntx{flex:1;min-width:0;font-size:9.5px;color:#cfe0f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nt .ntg{font-size:8px;padding:1px 5px;border-radius:5px;flex:0 0 auto;line-height:1.5;}
.ntg.sec{background:rgba(255,90,90,.16);color:#ff9a9a;}
.ntg.env{background:rgba(60,220,150,.14);color:#7fe3b0;}
.ntg.en{background:rgba(255,190,80,.16);color:#ffd08a;}
.ntg.dev{background:rgba(90,150,255,.18);color:#9fc8ff;}
.notis .empty{padding:6px 0 !important;font-size:10px !important;}
/* 窗帘紧凑 */
.curs{gap:4px !important;}
.crow{padding:4px 7px !important;border-radius:8px !important;gap:5px !important;}
.crow .cn{font-size:10px !important;}
.crow .cv{font-size:8.5px !important;}
.crow .cb{font-size:9px !important;padding:2px 6px !important;}
/* 底部两卡条（天气已移入左列） */
.strip{display:grid;grid-template-columns:1.25fr 1fr;gap:8px;flex:0 0 auto;}
.strip>section{padding:8px 10px !important;}
.strip .ring{width:42px;height:42px;flex:0 0 auto;}
.strip .ring b{font-size:9.5px;}
.strip .ring::after{inset:4px;}
.lightsum,.devsum{display:flex;flex-direction:row !important;align-items:center;gap:9px;}
.lightsum{cursor:pointer;}
.lightsum .foot{margin:0 0 0 auto;display:flex;flex-direction:column;gap:3px;}
.lightsum .foot .btn{padding:3px 7px !important;font-size:9px !important;white-space:nowrap;border-radius:7px;line-height:1.35;}
.sumt{display:flex;flex-direction:column;gap:2px;min-width:0;}
.sumt em{font-style:normal;font-size:10.5px;color:#cfe4ff;letter-spacing:.5px;white-space:nowrap;}
.sumt small{font-size:8.5px;color:#7f9dc4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.card.wx{padding:8px 10px !important;cursor:pointer;}
.strip .wxmini{gap:9px !important;}
.strip .wic{--mdc-icon-size:30px !important;}
.strip .wxcnd{font-size:12.5px !important;}
.strip .wxloc{font-size:8.5px !important;}
.strip .wxt b{font-size:22px !important;}
.strip .wxt em{font-size:9px !important;}
.strip .wxm-m{display:flex;gap:10px;padding-top:3px;}
.strip .wxm-i{font-size:8.5px;color:#8fb2dd;display:flex;gap:3px;white-space:nowrap;}
.strip .wxm-i b{font-size:9.5px;color:#e2f0ff;font-weight:650;}
.strip .wxmore{padding-top:3px;font-size:8.5px;display:flex;gap:8px;}
.strip .wxmore span:last-child{color:#6fc4ff;margin-left:auto;}

/* 左列天气一级卡（完整信息，无二级） */
.card.wxl{padding:8px 10px !important;cursor:default;}
.wl{display:flex;flex-direction:column;gap:6px;}
.wl-top{display:flex;align-items:center;gap:9px;}
.wl-ic{--mdc-icon-size:34px !important;}
.wl-mid{flex:1;min-width:0;}
.wl-cond{font-size:14px;font-weight:650;color:#eaf4ff;line-height:1.15;}
.wl-loc{font-size:8.5px;color:#6f8dbb;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wl-t{text-align:right;line-height:1;flex:0 0 auto;}
.wl-t b{font-size:25px;font-weight:700;color:#f2f9ff;font-variant-numeric:tabular-nums;letter-spacing:.5px;}
.wl-t small{font-size:10px;color:#8fb2dd;margin-left:1px;}
.wl-t em{display:block;font-style:normal;font-size:8.5px;color:#7d97b9;margin-top:4px;}
.wl-sug{display:flex;flex-direction:column;gap:2px;}
.wl-sug span{display:flex;align-items:center;gap:4px;font-size:9px;color:#a9c4e0;line-height:1.45;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wl-sug ha-icon{--mdc-icon-size:11px !important;color:#6fc4ff;flex:0 0 auto;}
.wl-met{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px 6px;padding:5px 7px;border-radius:8px;
  background:rgba(22,48,86,.45);border:1px solid rgba(86,152,255,.14);}
.wl-met .m{display:flex;align-items:baseline;gap:3px;font-size:8.5px;color:#7f9dc4;white-space:nowrap;}
.wl-met .m b{margin-left:auto;font-size:9px;color:#e2f0ff;font-weight:600;}
.wl-days{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;}
.wl-days .d{display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 1px;border-radius:7px;
  background:rgba(255,255,255,.035);}
.wl-days .dw{font-size:8.5px;color:#9db8d8;}
.wl-days .dd,.wl-days .dp{display:none;}
.wl-days .d ha-icon{--mdc-icon-size:14px !important;}
.wl-days .dh{font-size:8.5px;color:#e2f0ff;}
.wl-days .dl{font-size:8px;color:#7f9dc4;}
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
    const xc = h.states['sensor.xiaomi_weather_condition'];
    const xt = h.states['sensor.xiaomi_weather_temperature'];
    const xOk = xc && xc.state !== 'unavailable' && xc.state !== 'unknown'
      && xt && xt.state !== 'unavailable' && xt.state !== 'unknown';
    /* 备用风场：Windy 同源（Open-Meteo / ECMWF+GFS），小米天气不可用时接管 */
    const gw = (k) => {
      const st = h.states['sensor.windy_weather_' + k];
      return st && st.state !== 'unavailable' && st.state !== 'unknown' ? st : null;
    };
    const wcond = gw('condition');
    const wtemp = gw('temperature');
    if (!xOk && wcond && wtemp) {
      const wwind = gw('wind_speed');
      const wa = (wwind && wwind.attributes) || {};
      const aqi = gw('aqi');
      const aq = (aqi && aqi.attributes) || {};
      const fc = gw('forecast');
      const hr = gw('hourly');
      return {
        src: 'Windy 风场 · ECMWF/GFS', windy: true,
        cond: wcond.state, temp: wtemp.state, loc: '湖北 · 沙市',
        feel: gw('feels_like'), hum: gw('humidity'), press: gw('pressure'),
        uv: null, vis: null, sunrise: gw('sunrise'), sunset: gw('sunset'),
        wind: wwind,
        gust: gw('wind_gusts'),
        bearingTxt: wa.wind_bearing || '',
        windDeg: wa.wind_degree != null ? Number(wa.wind_degree) : null,
        cloud: gw('cloud_cover'), precip: gw('precipitation'),
        aqi: aqi ? aqi.state : null, aqiLevel: aq.level || '',
        hours: (hr && hr.attributes && hr.attributes.hours) || [],
        fc: (fc && fc.attributes && fc.attributes.forecast) || null,
      };
    }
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
      /* 小米天气状况偶尔返回「未知」，用 Windy 备源状况兜底显示 */
      let condTxt = cond.state;
      if (!condTxt || /未知|unknown/i.test(condTxt)) {
        const wc = h.states['sensor.windy_weather_condition'];
        if (wc && wc.state && wc.state !== 'unavailable' && wc.state !== 'unknown') condTxt = wc.state;
      }
      return {
        src: '小米天气', cond: condTxt, temp: temp.state, loc: '湖北 · 沙市',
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
        s += id + st.state + ((st.attributes && st.attributes.brightness) || 0) + ((st.attributes && (st.attributes.color_temp_kelvin || st.attributes.color_temp)) || '') + (this._chanFor(id) ? '*' : '');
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
      if (slot.st) {
        const z = this._hass.states[slot.st];
        const zl = this._hass.states[slot.left];
        const zm = this._hass.states[slot.mode];
        s += (z ? z.state : '-') + (zl ? zl.state : '') + (zm ? zm.state : '');
      }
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
          <div class="greet"><div class="g1"></div><div class="g2"></div></div>
          <div class="brand">潘潘和俊儿的家<span>SMART HOME · 30-1-2201</span></div>
          <div class="hright">
            <div class="clock"><b>--:--</b><i>:--</i></div>
          </div>
        </div>
        <div class="body">
          <div class="col lcol">
            <div class="rttl"><s></s>环境总览<b>室内</b></div>
            <section class="card"><div class="envs"></div></section>
            <div class="rttl"><s></s>天气<b class="wx-src"></b></div>
            <section class="card wxl"></section>
            <div class="rttl"><s></s>能源 · 国家电网<b class="sg-kwh"></b></div>
            <section class="card"><div class="power"></div></section>
            <div class="rttl"><s></s>空调<b class="ac-on"></b></div>
            <section class="card"><div class="acs"></div></section>
          </div>
          <div class="col center">
            <div class="zonebar">
              <i>3 室</i><i>1 厅</i><i>1 厨</i><i>2 卫</i><b class="n-devs"></b>
            </div>
            <section class="card ph">
              <img class="phimg" alt="户型平面图" src="/local/ha3d/floor-blueprint.png"
                onerror="this.style.display='none';this.parentNode.classList.add('nolayout')">
              <div class="phfall"><ha-icon icon="mdi:floor-plan"></ha-icon>
                <b>户型平面图 · 预留</b><small>平面图 / 3D 模型做好后放这里</small></div>
            </section>
          </div>
          <div class="col rcol">
            <div class="rttl"><s></s>常用设备<b>点开控制</b></div>
            <section class="card"><div class="devs"></div></section>
            <div class="rttl"><s></s>窗帘 / 窗纱<b class="cv-n"></b></div>
            <section class="card"><div class="curs"></div></section>
            <div class="rttl"><s></s>系统通知<b class="nt-n"></b></div>
            <section class="card ntc"><div class="notis"></div></section>
          </div>
        </div>
        <div class="strip">
          <section class="card lightsum">
            <div class="ring r-lights" style="--c:#3f8cff"><b class="s-lights">-</b></div>
            <div class="sumt"><em>灯光 · 全屋</em><small class="lsum">点开按房间</small></div>
            <div class="foot">
              <div class="btn warm" data-act="allon">全部灯亮</div>
              <div class="btn" data-act="alloff">全屋关灯</div>
            </div>
          </section>
          <section class="card devsum">
            <div class="ring r-devp" style="--c:#2fe0c0"><b class="s-devp">-</b></div>
            <div class="sumt"><em>设备在线率</em><small class="dsum">--</small></div>
          </section>
        </div>
        <div class="sheet"><div class="spanel"><div class="sh"><span class="sbk" title="返回">‹</span><h4 class="sht"></h4><span class="sx">✕</span></div>
          <div class="sb"></div>
          <div class="sfoot"></div>
          <div class="sn">面板内操作即可；底部「全部」按钮要点两次才生效</div></div></div>
      </div>`;
    this._built = true;

    root.querySelector('.lightsum').addEventListener('click', (e) => {
      if (e.target.closest('.btn')) return;
      this._sheet = { k: 'lights' };
      this._paintSheet();
    });
    root.querySelector('.curs').addEventListener('click', (e) => {
      const b = e.target.closest('.cb');
      if (!b) return;
      const ids = (b.dataset.ids || '').split(',').filter(Boolean);
      if (!ids.length) return;
      this._hass.callService('cover', b.dataset.act, { entity_id: ids });
      setTimeout(() => { this._sig = ''; this._paint(); }, 900);
    });
    root.querySelector('.power').addEventListener('click', (e) => {
      const c = e.target.closest('.pw');
      if (!c || !c.dataset.id) return;
      this._moreInfo(c.dataset.id);
    });
    root.querySelector('.foot').addEventListener('click', (e) => {
      const b = e.target.closest('.btn');
      if (!b) return;
      const act = b.dataset.act;
      /* 两段式确认，防误触全屋 */
      const key = 'foot_' + act;
      if (this._armKey !== key || Date.now() - (this._armTs || 0) > 5000) {
        this._armKey = key; this._armTs = Date.now();
        this._paintFootArm();
        return;
      }
      this._armKey = null; this._armTs = 0;
      const lights = this._areaLights();
      const ids = Object.values(lights).flat();
      this._switchLight(ids, act === 'allon');
      this._paintFootArm();
    });
    root.querySelector('.devs').addEventListener('click', (e) => {
      const d = e.target.closest('.dev');
      if (!d || d.classList.contains('empty')) return;
      this._sheet = { k: 'dev', key: d.dataset.k, id: d.dataset.id };
      this._paintSheet();
    });
    root.querySelector('.acs').addEventListener('click', (e) => {
      const c = e.target.closest('.ac');
      if (!c) return;
      this._sheet = { k: 'ac', id: c.dataset.id };
      this._paintSheet();
    });
    root.querySelector('.wxl').addEventListener('click', () => {});
    const sheetEl = root.querySelector('.sheet');
    sheetEl.addEventListener('click', (e) => {
      if (e.target.closest('.sbk')) {
        this._sheet = { k: 'lights' };
        this._paintSheet();
        return;
      }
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
    sheetEl.addEventListener('input', (e) => {
      const r = e.target.closest('input[type=range][data-ctl]');
      if (!r) return;
      const box = r.closest('.lc-r');
      const b = box && box.querySelector('.lc-v');
      if (!b) return;
      if (r.dataset.ctl === 'bri') {
        b.textContent = r.value + '%';
        r.style.setProperty('--p', r.value + '%');
      } else {
        const v = Number(r.value);
        b.innerHTML = `<span class="ct-k">${v}</span>K <em>${v <= 3500 ? '暖光' : v >= 5000 ? '冷光' : '中性光'}</em>`;
        const mn = Number(r.min), mx = Number(r.max);
        r.style.setProperty('--p', Math.round((v - mn) / (mx - mn) * 100) + '%');
      }
    });
    sheetEl.addEventListener('change', (e) => {
      const r = e.target.closest('input[type=range][data-ctl]');
      if (r) this._lightCtlApply(r);
    });

    if (!this._tick) {
      this._tick = setInterval(() => this._paintClock(), 1000);
      this._paintClock();
    }
  }

  /* ---------------- 二级面板（先展开，再动手，避免误触） ---------------- */
  _sheetKind() {
    const s = this._sheet;
    return s && typeof s === 'object' ? s.k : s;
  }

  _sheetTitle() {
    const s = this._sheet;
    const kind = this._sheetKind();
    if (kind === 'lights') return '全屋灯光 · 按房间';
    if (kind === 'room') {
      const a = this._areaList().find((x) => x.id === s.room);
      return (a ? a.name : '房间') + ' · 灯光';
    }
    if (kind === 'ac') {
      const st = this._hass.states[s.id];
      return ((st && st.attributes && st.attributes.friendly_name) || '空调') + ' · 控制';
    }
    if (kind === 'wx') {
      const wx = this._wx();
      return '天气 · ' + ((wx && wx.src) || '小米天气');
    }
    if (kind === 'dev') {
      const slot = DEVICE_SLOTS.find((x) => x.key === s.key);
      return (slot ? slot.name : '设备') + ' · 控制';
    }
    const m = { covers: '全屋窗帘 · 按房间', vacuum: '扫地机器人' };
    return m[kind] || '';
  }

  _sheetRows() {
    const rows = [];
    const areas = this._areaList();
    const kind = this._sheetKind();
    const s = this._sheet;
    if (kind === 'lights') {
      const lights = this._areaLights();
      for (const a of areas) {
        const ids = lights[a.id] || [];
        if (!ids.length) continue;
        const on = this._on(ids).length;
        rows.push({ k: 'light', id: a.id, room: a.name, txt: '亮 ' + on + ' / ' + ids.length, allOn: ids.length > 0 && on >= ids.length, detail: a.id });
      }
    } else if (kind === 'room') {
      const groups = this._lightGroups()[s.room] || [];
      const a = areas.find((x) => x.id === s.room);
      if (a) {
        const on = this._on(a.lights).length;
        rows.push({ k: 'light', id: s.room, room: '整个 ' + a.name, txt: '亮 ' + on + ' / ' + a.lights.length, allOn: a.lights.length > 0 && on >= a.lights.length });
      }
      for (const g of groups) {
        const on = this._effOn(g.ids[0]);
        const n = g.ids.length;
        rows.push({
          k: 'grp',
          id: g.ids.join(','),
          room: (n > 1 ? this._grpLabel(g.ids) : this._nmOf(g.ids[0])) + (n > 1 ? ' ×' + n : ''),
          txt: on ? '已开' : '已关',
          allOn: on,
        });
      }
    } else if (kind === 'ac') {
      const st = this._hass.states[s.id];
      if (st) {
        const at = st.attributes || {};
        const on = st.state !== 'off';
        const MODE_CN = { cool: '制冷', heat: '制热', dry: '除湿', fan_only: '送风', auto: '自动', heat_cool: '自动' };
        const FAN_CN = { auto: '自动', low: '低', medium_low: '中低', medium: '中', high: '高', max: '强劲', low_mid: '中低', mid_high: '中高', silent: '静音', turbo: '强劲' };
        const MODE_ORDER = ['cool', 'heat', 'dry', 'fan_only', 'auto', 'heat_cool'];
        const modeTxt = MODE_CN[st.state] || st.state;
        rows.push({ k: 'ac_toggle', id: s.id, room: '电源', txt: on ? modeTxt + '中' : '已关闭', allOn: on });
        const modes = (at.hvac_modes || []).filter((m) => m !== 'off')
          .sort((a, b) => (MODE_ORDER.indexOf(a) + 1 || 9) - (MODE_ORDER.indexOf(b) + 1 || 9));
        if (modes.length) {
          rows.push({
            k: 'ac_mode', ent: s.id, room: '运行模式', cur: on ? st.state : '',
            chips: modes.map((m) => ({ id: m, t: MODE_CN[m] || m })),
          });
        }
        rows.push({ k: 'ac_temp', id: s.id + '|-', room: '温度 −', txt: (at.temperature != null ? '设定 ' + at.temperature + '°C' : '--') + ' · 降 1°', allOn: false, plain: true });
        rows.push({ k: 'ac_temp', id: s.id + '|+', room: '温度 +', txt: (at.current_temperature != null ? '室温 ' + at.current_temperature + '°C' : '--') + ' · 升 1°', allOn: false, plain: true });
        const fans = at.fan_modes || [];
        if (fans.length) {
          rows.push({
            k: 'ac_fan', ent: s.id, room: '风速', cur: at.fan_mode || '',
            chips: fans.map((f) => ({ id: f, t: FAN_CN[f] || f })),
          });
        }
      }
    } else if (kind === 'covers') {
      for (const id of Object.keys(this._hass.states).filter((i) => i.startsWith('cover.'))) {
        const st = this._hass.states[id];
        const t = st.attributes || {};
        const open = st.state === 'open';
        const nm = ((this._hass.entities || {})[id] || {}).name || (t.friendly_name || id);
        rows.push({ k: 'cover', id, room: nm, txt: open ? '已打开' + (t.current_position != null ? ' ' + t.current_position + '%' : '') : '已关闭', allOn: open });
      }
    } else if (kind === 'vacuum') {
      const id = 'vacuum.roborock_ca86_2mv3_robot_cleaner';
      const st = this._hass.states[id];
      if (st) {
        const txt = ({ docked: '在充电', charging: '充电中', cleaning: '清扫中', returning: '回充中', idle: '待机', paused: '暂停' }[st.state] || st.state);
        rows.push({ k: 'vac', id, room: '扫地机器人', txt, allOn: st.state === 'cleaning' });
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
    const kind = this._sheetKind();
    sh.querySelector('.sht').textContent = this._sheetTitle();
    const bk = sh.querySelector('.sbk');
    if (bk) bk.classList.toggle('show', kind === 'room');
    if (kind === 'wx') {
      sh.querySelector('.sb').innerHTML = this._wxFull();
      sh.querySelector('.sfoot').innerHTML = '';
      sh.querySelector('.sn').style.display = 'none';
      return;
    }
    if (kind === 'dev') {
      sh.querySelector('.sb').innerHTML = this._devFull();
      sh.querySelector('.sfoot').innerHTML = '';
      sh.querySelector('.sn').style.display = 'none';
      return;
    }
    const rows = this._sheetRows();
    let top = '';
    if (kind === 'lights') {
      const all = Object.values(this._areaLights()).flat();
      top = this._lightCtl(all, 'all', '');
    } else if (kind === 'room') {
      const ids = this._areaLights()[this._sheet.room] || [];
      top = this._lightCtl(ids, 'room', this._sheet.room);
    }
    sh.querySelector('.sb').innerHTML = top + (rows.map((r) => (r.chips
      ? `<div class="srow"><span class="rn">${r.room}</span><span class="ch">`
        + r.chips.map((c) => `<span class="go${c.id === r.cur ? ' on' : ''}" data-k="${r.k}" data-id="${r.ent}|${c.id}">${c.t}</span>`).join('')
        + '</span></div>'
      : `<div class="srow">
      <span class="rn">${r.room}</span><span class="rv">${r.txt}</span>
      ${r.plain ? '<span class="go" data-k="' + r.k + '" data-id="' + r.id + '">执行</span>'
    : '<span class="go' + (r.allOn ? ' off' : '') + '" data-k="' + r.k + '" data-id="' + r.id + '">' + (r.allOn ? '关闭' : '打开') + '</span>'}
      ${r.detail ? '<span class="go sub" data-k="room_open" data-id="' + r.detail + '">调节 ›</span>' : ''}</div>`)).join('')
      || '<div class="empty">没有可操作的设备</div>');
    const acts = kind === 'room' || kind === 'lights'
      ? [{ a: 'on', l: '全部灯亮' }, { a: 'off', l: '全屋关灯' }]
      : null;
    const armed = this._sheetArm && Date.now() - (this._sheetArmTs || 0) < 5000 ? this._sheetArm : null;
    sh.querySelector('.sfoot').innerHTML = acts
      ? acts.map((x) => `<div class="b${armed === x.a ? ' armed' : ''}" data-act="${x.a}" data-lbl="${x.l}">${armed === x.a ? '再点一次 · ' + x.l : x.l}</div>`).join('')
      : '';
    sh.querySelector('.sn').style.display = acts ? '' : 'none';
  }

  /* 灯光亮度 / 色温滑块：只作用于当前已亮的灯，逐盏下发，不建灯组也能同步调 */
  _lightCtl(ids, scope, room) {
    const on = this._on(ids);
    const sts = on.map((id) => this._hass.states[id]).filter(Boolean);
    const bris = sts.map((s) => s.attributes && s.attributes.brightness).filter((x) => x != null);
    const briPct = bris.length ? Math.max(1, Math.min(100, Math.round(bris.reduce((a, b) => a + b, 0) / bris.length / 255 * 100))) : 60;
    const cts = sts.map((s) => s.attributes && s.attributes.color_temp_kelvin).filter((x) => x != null);
    let minK = 6500, maxK = 2700;
    for (const s of sts) {
      const a = s.attributes || {};
      if (a.min_color_temp_kelvin) minK = Math.min(minK, a.min_color_temp_kelvin);
      if (a.max_color_temp_kelvin) maxK = Math.max(maxK, a.max_color_temp_kelvin);
    }
    if (minK >= maxK) { minK = 2700; maxK = 6500; }
    let ctVal = cts.length ? Math.round(cts.reduce((a, b) => a + b, 0) / cts.length / 50) * 50 : 4000;
    ctVal = Math.max(minK, Math.min(maxK, ctVal));
    const ctPct = Math.round((ctVal - minK) / (maxK - minK) * 100);
    const none = !on.length;
    const dis = none ? ' disabled' : '';
    const sc = scope === 'room' ? `data-scope="room" data-room="${room}"` : 'data-scope="all"';
    const kindTxt = (v) => v <= 3500 ? '暖光' : v >= 5000 ? '冷光' : '中性光';
    return `<div class="lc${none ? ' off' : ''}">
      <div class="lc-h"><span><ha-icon icon="mdi:lightbulb-group"></ha-icon>${scope === 'room' ? '房间灯光调节' : '全屋灯光调节'}</span>
        <small>${none ? '先开灯再调节' : '已亮 ' + on.length + ' 盏 · 同步调节'}</small></div>
      <div class="lc-r">
        <span class="lc-ic"><ha-icon icon="mdi:brightness-6"></ha-icon></span>
        <div class="lc-m">
          <div class="lc-top"><span>亮度</span><b class="lc-v">${none ? '—' : briPct + '%'}</b></div>
          <input type="range" min="1" max="100" step="1" value="${briPct}" data-ctl="bri" ${sc}${dis} style="--p:${briPct}%">
        </div>
      </div>
      <div class="lc-r">
        <span class="lc-ic"><ha-icon icon="mdi:theme-light-dark"></ha-icon></span>
        <div class="lc-m">
          <div class="lc-top"><span>色温</span><b class="lc-v">${none ? '—' : `<span class="ct-k">${ctVal}</span>K <em>${kindTxt(ctVal)}</em>`}</b></div>
          <input type="range" min="${minK}" max="${maxK}" step="50" value="${ctVal}" data-ctl="ct" ${sc}${dis} style="--p:${ctPct}%">
        </div>
      </div>
    </div>`;
  }

  _lightCtlApply(r) {
    const lights = this._areaLights();
    const ids = r.dataset.scope === 'room' ? (lights[r.dataset.room] || []) : Object.values(lights).flat();
    const on = this._on(ids);
    if (!on.length) return;
    const ctl = r.dataset.ctl;
    const val = Number(r.value) || 0;
    for (const id of on) {
      const st = this._hass.states[id];
      if (!st) continue;
      const a = st.attributes || {};
      const modes = a.supported_color_modes || [];
      if (ctl === 'bri') {
        if (modes.length && !modes.some((m) => m !== 'onoff')) continue;
        this._hass.callService('light', 'turn_on', { entity_id: id, brightness_pct: val });
      } else if (ctl === 'ct') {
        if (modes.length && !modes.includes('color_temp')) continue;
        const mn = a.min_color_temp_kelvin || 2700;
        const mx = a.max_color_temp_kelvin || 6500;
        const k = Math.max(mn, Math.min(mx, val));
        this._hass.callService('light', 'turn_on', { entity_id: id, color_temp_kelvin: k });
      }
    }
    setTimeout(() => { this._sig = ''; this._paint(); }, 800);
  }

  _sheetAct(k, id) {
    const h = this._hass;
    if (k === 'room_open') {
      this._sheet = { k: 'room', room: id };
      this._paintSheet();
      return;
    }
    if (k === 'light') {
      const ids = this._areaLights()[id] || [];
      if (!ids.length) return;
      this._switchLight(ids, !(this._on(ids).length >= ids.length));
    } else if (k === 'grp') {
      const ids = id.split(',').filter(Boolean);
      if (!ids.length) return;
      this._switchLight(ids, !this._effOn(ids[0]));
    } else if (k === 'ac_toggle') {
      const st = h.states[id];
      if (st) h.callService('climate', st.state === 'off' ? 'turn_on' : 'turn_off', { entity_id: id });
    } else if (k === 'ac_temp') {
      const [eid, sign] = id.split('|');
      const st = h.states[eid];
      if (!st) return;
      const cur = st.attributes.temperature != null ? Number(st.attributes.temperature) : 26;
      const next = Math.max(16, Math.min(30, cur + (sign === '+' ? 1 : -1)));
      h.callService('climate', 'set_temperature', { entity_id: eid, temperature: next });
    } else if (k === 'ac_mode') {
      const [eid, mode] = id.split('|');
      if (eid && mode) h.callService('climate', 'set_hvac_mode', { entity_id: eid, hvac_mode: mode });
    } else if (k === 'ac_fan') {
      const [eid, fan] = id.split('|');
      if (eid && fan) h.callService('climate', 'set_fan_mode', { entity_id: eid, fan_mode: fan });
    } else if (k === 'climate') {
      const st = h.states[id];
      if (st) h.callService('climate', st.state === 'off' ? 'turn_on' : 'turn_off', { entity_id: id });
    } else if (k === 'cover') {
      const st = h.states[id];
      if (st) h.callService('cover', st.state === 'open' ? 'close_cover' : 'open_cover', { entity_id: id });
    } else if (k === 'vac') {
      const st = h.states[id];
      if (st) h.callService('vacuum', st.state === 'cleaning' ? 'return_to_base' : 'start', { entity_id: id });
    } else if (k === 'dev_toggle') {
      this._toggleDevice(id);
    } else if (k === 'app_press') {
      if (id) h.callService('button', 'press', { entity_id: id });
    } else if (k === 'app_mode') {
      const [eid, val] = id.split('|');
      if (eid && val) h.callService('select', 'select_option', { entity_id: eid, option: val });
    } else if (k === 'dev_more') {
      this._sheet = null;
      this._paintSheet();
      this._moreInfo(id);
      return;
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
    const key = this._sheetKind();
    this._sheet = null;
    const on = act === 'on';
    const h = this._hass;
    if (key === 'lights') this._switchLight(Object.values(this._areaLights()).flat(), on);
    else if (key === 'ac') for (const id of Object.keys(h.states).filter((i) => i.startsWith('climate.'))) h.callService('climate', on ? 'turn_on' : 'turn_off', { entity_id: id });
    else if (key === 'covers') for (const id of Object.keys(h.states).filter((i) => i.startsWith('cover.'))) h.callService('cover', on ? 'open_cover' : 'close_cover', { entity_id: id });
    this._paintSheet();
    setTimeout(() => { this._sig = ''; this._paint(); }, 900);
  }

  /* 常用设备的二级面板：先看状态，再动手 */
  _devFull() {
    const s = this._sheet || {};
    const slot = DEVICE_SLOTS.find((x) => x.key === s.key);
    if (!slot) return '<div class="empty">未知设备</div>';
    const id = s.id || this._findEntity(slot);
    const st = id ? this._hass.states[id] : null;
    if (!st) {
      return `<div class="devd"><div class="devd-top"><ha-icon icon="${slot.icon}"></ha-icon>
        <div class="devd-info"><div class="devd-n">${slot.name}</div>
        <div class="devd-s">尚未接入 Home Assistant</div></div></div></div>`;
    }
    const dom = id.split('.')[0];
    let on = ['on', 'open', 'cleaning', 'heating', 'cooling'].includes(st.state);
    const CN = { docked: '在充电', charging: '充电中', cleaning: '清扫中', returning: '回充中',
      idle: '待机', paused: '暂停', off: '已关闭', on: '已开启', unavailable: '离线', unknown: '未知' };
    const txt = CN[st.state] || st.state;
    const attrs = st.attributes || {};
    const gv = (i) => {
      const x = i ? this._hass.states[i] : null;
      return x && x.state !== 'unavailable' && x.state !== 'unknown' ? x.state : '--';
    };
    let detail = '';
    if (slot.st) {
      const raw = gv(slot.st);
      const mins = parseInt(gv(slot.left), 10);
      const md = gv(slot.mode);
      const ft = slot.fault ? gv(slot.fault) : null;
      if (raw === 'running' || raw === 'paused' || raw === 'delayedstart' || raw === 'finished') on = true;
      detail = `<div class="devd-met">
        <span>状态<b>${BSH_STATE[raw] || raw}</b></span>
        <span>剩余<b>${mins > 0 ? mins + ' 分钟' : '--'}</b></span>
        <span>程序<b>${md === '--' || md === 'unknown' ? '--' : (BSH_MODE[md] || md)}</b></span>
        ${ft != null ? `<span>故障<b class="${ft !== 'no faults' && ft !== '--' ? 'warn' : ''}">${ft === 'no faults' ? '无' : ft}</b></span>` : ''}</div>`;
      const optSt = this._hass.states[slot.mode];
      const opts = (optSt && optSt.attributes && optSt.attributes.options) || [];
      if (opts.length) {
        detail += `<div class="devd-modes-lab">洗涤程序</div><div class="devd-modes">${opts.map((o) =>
          `<span class="go${o === md ? ' on' : ''}" data-k="app_mode" data-id="${slot.mode}|${o}">${BSH_MODE[o] || o}</span>`).join('')}</div>`;
      }
    } else if (slot.key === 'fridge') {
      const doors = (slot.doors || []).map((d) => this._hass.states[d]).filter(Boolean);
      const open = doors.filter((d) => d.state === 'on').length;
      detail = `<div class="devd-met">
        <span>冷藏<b>${gv(slot.ent)}°C</b></span><span>冷冻<b>${gv(slot.extra)}°C</b></span>
        <span>变温<b>${gv(slot.alter)}°C</b></span>
        <span>门状态<b class="${open ? 'warn' : ''}">${open ? '未关' : '已关'}</b></span></div>`;
    } else if (slot.key === 'water') {
      detail = `<div class="devd-met">
        <span>出水 TDS<b>${gv('sensor.chu_fang_jing_shui_ji_chu_shui_tds')}</b></span>
        <span>进水 TDS<b>${gv('sensor.chu_fang_jing_shui_ji_jin_shui_tds')}</b></span>
        <span>RO 寿命<b>${gv('sensor.chu_fang_jing_shui_ji_rolu_xin_sheng_yu_shou_ming')}%</b></span>
        <span>设备<b>${attrs.friendly_name || slot.name}</b></span></div>`;
    } else if (attrs.percentage != null) {
      detail = `<div class="devd-met"><span>档位<b>${attrs.percentage}%</b></span>
        <span>设备<b>${attrs.friendly_name || slot.name}</b></span></div>`;
    }
    const acts = [];
    if (slot.st) {
      acts.push({ k: 'dev_toggle', id, t: st.state === 'on' ? '关机' : '开机' });
      if (slot.start) acts.push({ k: 'app_press', id: slot.start, t: slot.key === 'dryer' ? '开始烘干' : '开始洗涤' });
      if (slot.pause) acts.push({ k: 'app_press', id: slot.pause, t: '暂停' });
      if (slot.stop) acts.push({ k: 'app_press', id: slot.stop, t: '停止' });
    } else if (dom === 'vacuum') {
      acts.push({ k: 'dev_toggle', id, t: st.state === 'cleaning' ? '回充' : '开始清扫' });
    } else if (['switch', 'light', 'fan', 'climate', 'humidifier', 'water_heater'].includes(dom)) {
      acts.push({ k: 'dev_toggle', id, t: on ? '关闭' : '打开' });
    }
    acts.push({ k: 'dev_more', id, t: '更多信息 ›' });
    return `<div class="devd">
      <div class="devd-top">
        <ha-icon icon="${slot.icon}"></ha-icon>
        <div class="devd-info"><div class="devd-n">${slot.name}</div>
          <div class="devd-s">${txt}</div></div>
        <b class="devd-badge${on ? ' on' : ''}">${on ? '运行中' : '待机'}</b>
      </div>
      ${detail}
      <div class="devd-acts">${acts.map((a) => `<span class="go" data-k="${a.k}" data-id="${a.id}">${a.t}</span>`).join('')}</div>
    </div>`;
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
    if (g1) g1.textContent = hi;
    if (g2) {
      const wd = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
      let lunar = '';
      try {
        const ps = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(now);
        const yr = (ps.find((p) => p.type === 'yearName') || {}).value || '';
        const mo = (ps.find((p) => p.type === 'month') || {}).value || '';
        const dv = (ps.find((p) => p.type === 'day') || {}).value || '';
        const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
        const cnDay = (n) => {
          if (n <= 0 || n > 30) return String(n);
          if (n <= 10) return '初' + (n === 10 ? '十' : CN[n]);
          if (n < 20) return '十' + CN[n - 10];
          if (n === 20) return '二十';
          if (n < 30) return '廿' + CN[n - 20];
          return '三十';
        };
        const num = parseInt(String(dv).replace(/[^\d]/g, ''), 10);
        const day = /^\d/.test(String(dv).trim()) && !isNaN(num) ? cnDay(num) : String(dv).replace(/日$/, '');
        lunar = yr + mo + day;
      } catch (e) { lunar = ''; }
      g2.textContent = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 星期' + wd
        + (lunar ? ' · 农历' + lunar : '');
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
    /* 顶部三个环形仪表：灯光开启率 / 设备在线率 / 空调开启率 */
    const totStates = Object.keys(this._hass.states || {});
    const liveStates = totStates.filter((id) => {
      const st = this._hass.states[id];
      return st && st.state !== 'unavailable' && st.state !== 'unknown';
    });
    const devPct = totStates.length ? (liveStates.length / totStates.length) * 100 : 0;
    const ringSet = (sel, pct) => {
      const el = root.querySelector(sel);
      if (el) el.style.setProperty('--p', String(Math.max(0, Math.min(100, Math.round(pct)))));
    };
    ringSet('.r-lights', allIds.length ? (onIds.length / allIds.length) * 100 : 0);
    ringSet('.r-devp', devPct);
    const rDevp = root.querySelector('.s-devp');
    if (rDevp) rDevp.textContent = Math.round(devPct) + '%';
    const climAll0 = Object.keys(this._hass.states).filter((id) => id.startsWith('climate.'));
    const climOn0 = climAll0.filter((id) => this._hass.states[id].state !== 'off');
    const rAc = root.querySelector('.s-ac');
    if (rAc) rAc.textContent = `${climOn0.length}/${climAll0.length}`;
    ringSet('.r-ac', climAll0.length ? (climOn0.length / climAll0.length) * 100 : 0);
    this._paintClock();

    /* 快捷场景（磁贴已按本轮要求移除，仅留变量供统计） */
    const clim = Object.keys(this._hass.states).filter((id) => id.startsWith('climate.'));
    const climOn = clim.filter((id) => this._hass.states[id].state !== 'off');
    const vacId = 'vacuum.roborock_ca86_2mv3_robot_cleaner';
    const vac = this._hass.states[vacId];
    const vacTxt = vac ? ({ docked: '在充电', charging: '充电中', cleaning: '清扫中', returning: '回充中', idle: '待机', paused: '暂停' }[vac.state] || vac.state) : '--';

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
        return `<div class="dev card empty"><span class="dv-ic"><ha-icon icon="${slot.icon}"></ha-icon></span>
          <div class="dv-tx"><div class="dn">${slot.name}</div><div class="ds">未接入</div></div>
          <span class="dv-sw"></span></div>`;
      }
      let on = ['on', 'open', 'cleaning', 'heating', 'cooling'].includes(st.state);
      let txt = st.state;
      let warn = false;
      if (slot.st) {
        const ss0 = this._hass.states[slot.st];
        const raw = ss0 ? ss0.state : 'unknown';
        const lt = slot.left ? this._hass.states[slot.left] : null;
        const mins = lt && lt.state && !isNaN(parseInt(lt.state, 10)) ? parseInt(lt.state, 10) : 0;
        txt = BSH_STATE[raw] || raw;
        if (mins > 0) txt = '剩 ' + mins + ' 分钟';
        const ft = slot.fault ? this._hass.states[slot.fault] : null;
        if (ft && ft.state && ft.state !== 'no faults' && ft.state !== 'unavailable' && ft.state !== 'unknown') { warn = true; txt = '故障'; }
        if (raw === 'running' || raw === 'paused' || raw === 'delayedstart' || raw === 'finished') on = true;
        if (raw === 'unavailable' || !ss0) { txt = '离线'; on = false; }
      }
      else if (slot.key === 'vacuum') txt = vacTxt;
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
      else if (slot.key === 'water') {
        const g = (i) => {
          const s = this._hass.states[i];
          return s && s.state !== 'unavailable' && s.state !== 'unknown' ? s.state : null;
        };
        const out = g('sensor.chu_fang_jing_shui_ji_chu_shui_tds');
        const inn = g('sensor.chu_fang_jing_shui_ji_jin_shui_tds');
        const ro = g('sensor.chu_fang_jing_shui_ji_rolu_xin_sheng_yu_shou_ming');
        txt = 'TDS ' + (out || '--') + (inn ? ' · 原水 ' + inn : '') + (ro ? ' · RO ' + ro + '%' : '');
      }
      const nmAttrs = st.attributes || {};
      return `<div class="dev card${on ? ' on' : ''}${warn ? ' warn' : ''}" data-id="${id}" data-k="${slot.key}">
        <span class="dv-ic"><ha-icon icon="${slot.icon}"></ha-icon></span>
        <div class="dv-tx"><div class="dn" title="${nmAttrs.friendly_name || slot.name}">${slot.name}</div>
        <div class="ds">${txt}</div></div>
        <span class="dv-sw${on ? ' on' : ''}"></span></div>`;
    }).join('');

    /* 天气 · 左侧一级卡（完整信息直接展示，不做二级） */
    const wx = this._wx();
    if (wx) this._paintWx(wx);
    else root.querySelector('.wxl').innerHTML = '<div class="empty">未接入天气</div>';
    const wsrc = root.querySelector('.wx-src');
    if (wsrc) wsrc.textContent = wx ? (wx.src || '小米天气') : '';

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
        card('', 'mdi:wallet-outline', '账户余额', bal ? bal.state : '--', '元', bal && bal.entity_id),
        card('', 'mdi:receipt-text-outline', '本月电费', est ? est.state : '--', '元', est && est.entity_id),
        card('', 'mdi:lightning-bolt-outline', '当月用电', mon ? mon.state : '--', 'kWh', mon && mon.entity_id),
        card('', 'mdi:chart-bell-curve-cumulative', '今日用电', day ? day.state : '--', 'kWh', day && day.entity_id),
      ].join('');
      root.querySelector('.power').dataset.days = days != null ? days : '';
    } else {
      root.querySelector('.power').innerHTML = '<div class="empty" style="grid-column:span 2">未接入国家电网</div>';
    }

    /* 环境总览：客厅（空调传感器）/ 餐厅（温湿度计）；室外与空气归天气卡 */
    const AREA_SENSOR = {
      '客厅': { t: 'sensor.ke_ting_ke_ting_kong_diao_dang_qian_wen_du', h: 'sensor.ke_ting_ke_ting_kong_diao_shi_nei_shi_du' },
      '餐厅': { t: 'sensor.miaomiaoce_t9_512d_temperature', h: 'sensor.miaomiaoce_t9_512d_relative_humidity' },
    };
    const numSt = (id) => {
      if (!id) return null;
      const s = this._hass.states[id];
      return s && s.state !== 'unavailable' && s.state !== 'unknown' && !isNaN(parseFloat(s.state)) ? s : null;
    };
    const envCell = (icon, name, val, sub) => `<div class="en">
      <div class="enh"><ha-icon icon="${icon}"></ha-icon><span>${name}</span></div>
      <div class="enval">${val}</div>
      <div class="enx">${sub || ''}</div></div>`;
    const inOf = (name) => {
      const m = AREA_SENSOR[name];
      const t = numSt(m.t);
      const hh = numSt(m.h);
      return {
        t: t ? parseFloat(t.state).toFixed(1) + '°' : '--',
        h: hh ? Math.round(parseFloat(hh.state)) + '%' : '',
        ok: !!t,
      };
    };
    const lv = inOf('客厅');
    const dn = inOf('餐厅');
    const wx0 = this._wx();
    root.querySelector('.envs').innerHTML = [
      envCell('mdi:sofa-outline', '客厅', lv.t, lv.h ? '湿度 ' + lv.h : (lv.ok ? '' : '空调传感器离线')),
      envCell('mdi:table-chair', '餐厅', dn.t, dn.h ? '湿度 ' + dn.h : (dn.ok ? '' : '温湿度计离线')),
    ].join('');

    /* 窗帘 / 窗纱（右上） */
    const CUR_GROUPS = [
      { n: '儿童房窗帘', ids: ['cover.raex_cura01_9391_curtain'] },
      { n: '儿童房窗纱', ids: ['cover.raex_cura01_3b6c_curtain'] },
      { n: '主卧窗帘', ids: ['cover.scisto_d92_c6d9_left_curtain', 'cover.scisto_d92_c6d9_right_curtain'] },
      { n: '主卧窗纱', ids: ['cover.scisto_d92_a9ff_left_curtain', 'cover.scisto_d92_a9ff_right_curtain'] },
      { n: '父母间窗帘', ids: ['cover.raex_cura01_22ae_curtain'] },
      { n: '阳台窗纱', ids: ['cover.raex_cura01_ce0c_curtain'] },
    ];
    let curOpen = 0;
    const curRows = CUR_GROUPS.map((g) => {
      const live = g.ids.map((id) => this._hass.states[id]).filter(Boolean);
      if (!live.length) {
        return `<div class="crow" style="border-style:dashed;opacity:.55"><span class="cn">${g.n}</span>
          <span class="cv">待接入</span></div>`;
      }
      const opened = live.filter((s) => s.state === 'open').length;
      if (opened) curOpen += 1;
      const isOpen = opened >= live.length;
      const pos = live[0].attributes && live[0].attributes.current_position;
      const txt = isOpen ? '已开' : pos != null && Number(pos) > 0 ? Number(pos) + '%' : '已合';
      const all = live.map((s) => s.entity_id).join(',');
      return `<div class="crow">
        <span class="cn">${g.n}</span><span class="cv">${txt}</span>
        <span class="cb" data-act="open_cover" data-ids="${all}">开</span>
        <span class="cb cs" data-act="stop_cover" data-ids="${all}">停</span>
        <span class="cb cl" data-act="close_cover" data-ids="${all}">合</span></div>`;
    }).join('');
    const missRow = `<div class="crow" style="border-style:dashed;opacity:.5">
      <span class="cn">客厅 / 书房 / 公卫</span><span class="cv">暂无窗帘实体</span></div>`;
    root.querySelector('.curs').innerHTML = curRows + missRow;
    root.querySelector('.cv-n').textContent = `已开 ${curOpen} 组`;

    /* 系统通知：全部由真实实体状态与最近变化时间生成 */
    const notes = [];
    const tsOf = (id) => {
      const s = this._hass.states[id];
      const t = s && (s.last_changed || s.last_updated);
      const d = t ? new Date(t) : null;
      return d && !isNaN(d) ? d : new Date();
    };
    const hmOf = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    DEVICE_SLOTS.filter((sl) => sl.key === 'fridge').forEach((sl) => {
      (sl.doors || []).forEach((did) => {
        const s = this._hass.states[did];
        if (s && s.state === 'on') notes.push({ t: tsOf(did), i: 'mdi:fridge-alert', c: '#ff9a5a', x: '冰箱门未关', g: '安防', gc: 'sec' });
      });
    });
    climAll.forEach((id) => {
      const s = this._hass.states[id];
      if (s && s.state !== 'off') {
        const nm = (areas.find((a) => a.id === areaOfClim[id]) || {}).name || '空调';
        const tt = s.attributes && s.attributes.temperature != null ? ' · ' + Math.round(s.attributes.temperature) + '°C' : '';
        notes.push({ t: tsOf(id), i: 'mdi:snowflake', c: '#6fc4ff', x: nm + '空调运行中' + tt, g: '设备', gc: 'dev' });
      }
    });
    if (wx0 && wx0.aqi && Number(wx0.aqi) > 100) {
      notes.push({ t: new Date(), i: 'mdi:weather-hazy', c: '#ffd08a', x: '室外' + (wx0.aqiLevel || '轻度污染') + ' AQI' + wx0.aqi, g: '环境', gc: 'env' });
    }
    if (bal && !isNaN(parseFloat(bal.state)) && parseFloat(bal.state) < 100) {
      notes.push({ t: tsOf(bal.entity_id), i: 'mdi:wallet-outline', c: '#ffd08a', x: '余额 ' + bal.state + ' 元，注意续费', g: '能源', gc: 'en' });
    }
    if (day && day.state && !isNaN(parseFloat(day.state))) {
      notes.push({ t: tsOf(day.entity_id), i: 'mdi:lightning-bolt-outline', c: '#7fe3b0', x: '今日用电 ' + day.state + ' kWh', g: '能源', gc: 'en' });
    }
    if (onIds.length) {
      notes.push({ t: new Date(), i: 'mdi:lightbulb-on-outline', c: '#6fc4ff', x: onIds.length + ' 盏灯正在亮着', g: '设备', gc: 'dev' });
    }
    if (curOpen) {
      notes.push({ t: new Date(), i: 'mdi:curtains', c: '#6fc4ff', x: curOpen + ' 组窗帘处于打开状态', g: '设备', gc: 'dev' });
    }
    const offN = totStates.length - liveStates.length;
    if (offN > 0) {
      notes.push({ t: new Date(), i: 'mdi:lan-disconnect', c: '#ff9a9a', x: offN + ' 个实体离线', g: '系统', gc: 'sec' });
    }
    notes.sort((a, b) => b.t - a.t);
    const nTop = notes.slice(0, 4);
    root.querySelector('.notis').innerHTML = nTop.length
      ? nTop.map((n) => `<div class="nt"><span class="ntt">${hmOf(n.t)}</span><ha-icon class="nti" icon="${n.i}" style="color:${n.c}"></ha-icon><span class="ntx">${n.x}</span><span class="ntg ${n.gc}">${n.g}</span></div>`).join('')
      : '<div class="empty">暂无通知 · 一切正常</div>';
    root.querySelector('.nt-n').textContent = nTop.length ? nTop.length + ' 条' : '';

    /* 灯光 · 按房间汇总已并入「空间」卡，单独列表已删除 */
    root.querySelector('.ac-on').textContent = `开 ${climOn.length}/${clim.length}`;
    root.querySelector('.n-devs').textContent = `${Object.values(this._hass.devices || {}).length} 台设备`;
    const ls = root.querySelector('.lsum');
    if (ls) ls.textContent = `开启 ${onIds.length} / ${allIds.length} 盏 · 点开按房间`;
    const ds = root.querySelector('.dsum');
    if (ds) ds.textContent = `${liveStates.length} / ${totStates.length} 实体在线`;
    const sgk = base ? this._hass.states[base + '_month_ele_num'] : null;
    root.querySelector('.sg-kwh').textContent = sgk && sgk.state !== 'unavailable' ? `本月 ${Math.round(parseFloat(sgk.state))} 度` : '';
    this._paintFootArm();

    this._paintSheet();
  }

  /* ---------------- 天气渲染 ---------------- */
  _wxModel(wx) {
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
    const hours = wx.hours || [];
    const isWet = (t) => /雨|雷|雪/.test(t || '');
    const nextWet = hours.find((hh, i) => i > 0 && i <= 6 && isWet(hh.wx));
    let tip1 = '未来 6 小时无降水';
    if (isWet(wx.cond)) {
      tip1 = nextWet && nextWet.wx !== wx.cond ? `当前${wx.cond}，${nextWet.t} 前后转${nextWet.wx}` : `当前${wx.cond}，短时内仍将持续`;
    } else if (nextWet) {
      tip1 = `${nextWet.t} 前后转${nextWet.wx}，出门带把伞`;
    } else if (hours.length) {
      const far = hours.find((hh) => isWet(hh.wx));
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
    const windTxt = wx.wind
      ? (wx.windy ? (wx.bearingTxt ? wx.bearingTxt + ' ' : '') : '')
        + (isNaN(Number(wx.wind.state)) ? wx.wind.state : Math.round(Number(wx.wind.state))) + ' km/h'
      : '--';
    const gustTxt = wx.gust && !isNaN(Number(wx.gust.state)) ? Math.round(Number(wx.gust.state)) + ' km/h' : '--';
    const metWind = wx.windy
      ? met('mdi:weather-windy-variant', '阵风', gustTxt)
      : (wx.vis
        ? met('mdi:eye-outline', '能见度', Math.round(Number(wx.vis.state)) + ' km')
        : met('mdi:thermometer-lines', '体感', wx.feel && !isNaN(Number(wx.feel.state)) ? Math.round(Number(wx.feel.state)) + '°C' : '--'));
    const foot3 = wx.windy
      ? `云量 ${wx.cloud && !isNaN(Number(wx.cloud.state)) ? Math.round(Number(wx.cloud.state)) + '%' : '--'}`
      : `紫外线 ${uv != null ? uv : '--'}`;
    return { wicon, wcolor, tip1, tip2, uv, dayCells, met, windTxt, metWind, foot3 };
  }

  _paintWx(wx) {
    const root = this.shadowRoot;
    const m = this._wxModel(wx);
    const hum = wx.hum && !isNaN(parseFloat(wx.hum.state)) ? Math.round(parseFloat(wx.hum.state)) + '%' : '--';
    const feelTxt = wx.feel && !isNaN(parseFloat(wx.feel.state)) ? Math.round(parseFloat(wx.feel.state)) + '°C' : '--';
    const aq = wx.aqi ? wx.aqi + ' ' + (wx.aqiLevel || '') : '--';
    const press = wx.press && wx.press.state != null ? wx.press.state + ' hPa' : '--';
    const uvTxt = m.uv != null ? String(m.uv) : '--';
    const sunTxt = wx.sunrise ? String(wx.sunrise.state).slice(0, 5) : '--';
    root.querySelector('.wxl').innerHTML = `
      <div class="wl">
        <div class="wl-top">
          <ha-icon class="wl-ic" icon="${m.wicon(wx.cond)}" style="color:${m.wcolor(wx.cond)}"></ha-icon>
          <div class="wl-mid"><div class="wl-cond">${wx.cond}</div><div class="wl-loc">${wx.loc || ''} · ${wx.src}</div></div>
          <div class="wl-t"><b>${wx.temp}</b><small>°C</small><em>湿度 ${hum}</em></div>
        </div>
        <div class="wl-sug">
          <span><ha-icon icon="mdi:weather-pouring"></ha-icon>${m.tip1}</span>
          <span><ha-icon icon="mdi:tshirt-crew-outline"></ha-icon>${m.tip2}</span>
        </div>
        <div class="wl-met">
          <div class="m">体感<b>${feelTxt}</b></div>
          <div class="m">风速<b>${m.windTxt}</b></div>
          <div class="m">气压<b>${press}</b></div>
          <div class="m">空气<b>${aq}</b></div>
          <div class="m">紫外线<b>${uvTxt}</b></div>
          <div class="m">日出<b>${sunTxt}</b></div>
        </div>
        <div class="wl-days">${m.dayCells}</div>
      </div>`;
  }

  _wxFull() {
    const wx = this._wx();
    if (!wx) return '<div class="empty">未接入天气</div>';
    const m = this._wxModel(wx);
    const hum = wx.hum && !isNaN(parseFloat(wx.hum.state)) ? Math.round(parseFloat(wx.hum.state)) + '%' : '--';
    return `
      <div class="wxtop">
        <ha-icon class="wic" icon="${m.wicon(wx.cond)}" style="color:${m.wcolor(wx.cond)}"></ha-icon>
        <div class="wxinfo"><div class="wxcnd">${wx.cond}</div><div class="wxloc">${wx.loc || ''} · ${wx.src}</div></div>
        <div class="wxbig"><div class="wxtemp">${wx.temp}<small>°C</small></div>
          <div class="wxhum">${hum}</div></div>
      </div>
      <div class="wxsug">
        <div class="s"><ha-icon icon="mdi:weather-pouring"></ha-icon>${m.tip1}</div>
        <div class="s"><ha-icon icon="mdi:tshirt-crew-outline"></ha-icon>${m.tip2}</div>
      </div>
      <div class="wxmet">
        ${m.met('mdi:water-percent', '湿度', hum)}
        ${m.met('mdi:gauge', '气压', wx.press ? wx.press.state + ' hPa' : '--')}
        ${m.met('mdi:weather-windy', '风速', m.windTxt)}
        ${m.metWind}
        ${m.met('mdi:weather-sunset-up', '日出', wx.sunrise ? wx.sunrise.state : '--')}
        ${m.met('mdi:weather-sunset-down', '日落', wx.sunset ? wx.sunset.state : '--')}
      </div>
      <div class="wxdays">${m.dayCells}</div>
      <div class="wxlink"><span>空气 ${wx.aqi ? wx.aqi + ' ' + wx.aqiLevel : '--'}</span>
        <span>${m.foot3}</span></div>`;
  }

  /* 底部两键的两段式确认文案 */
  _paintFootArm() {
    if (!this._built) return;
    const armed = this._armKey && Date.now() - (this._armTs || 0) < 5000;
    this.shadowRoot.querySelectorAll('.foot .btn').forEach((b) => {
      const isArm = armed && this._armKey === 'foot_' + b.dataset.act;
      b.classList.toggle('armed', !!isArm);
      b.textContent = isArm
        ? (b.dataset.act === 'allon' ? '再点一次 · 全部灯亮' : '再点一次 · 全屋关灯')
        : (b.dataset.act === 'allon' ? '全部灯亮' : '全屋关灯');
    });
  }
}

customElements.define('xiaoboard-card', Xiaoboard);

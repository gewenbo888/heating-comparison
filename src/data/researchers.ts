export interface Researcher {
  id: number;
  name_en: string;
  name_zh: string;
  affiliation_en: string;
  affiliation_zh: string;
  field_en: string;
  field_zh: string;
  h_index: number;
  citations: number;
  papers: number;
  notable_work_en: string;
  notable_work_zh: string;
  country: string;
  native_province_en: string;
  native_province_zh: string;
  homepage?: string;
}

export interface ProvinceStats {
  province_en: string;
  province_zh: string;
  count: number;
  researchers: Researcher[];
  avg_h_index: number;
  total_citations: number;
}

export function getProvinceStats(data: Researcher[]): ProvinceStats[] {
  const map = new Map<string, Researcher[]>();
  for (const r of data) {
    const key = r.native_province_en;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(r);
  }
  const stats: ProvinceStats[] = [];
  for (const [province_en, rs] of map) {
    stats.push({
      province_en,
      province_zh: rs[0].native_province_zh,
      count: rs.length,
      researchers: rs.sort((a, b) => b.h_index - a.h_index),
      avg_h_index: Math.round(rs.reduce((s, r) => s + r.h_index, 0) / rs.length),
      total_citations: rs.reduce((s, r) => s + r.citations, 0),
    });
  }
  return stats.sort((a, b) => b.count - a.count || b.avg_h_index - a.avg_h_index);
}

type _R = {
  n: string; z: string;
  a: string; az: string;
  f: string; fz: string;
  h: number; c: number; p: number;
  w: string; wz: string;
  g: string;
  pn: string; pz: string;
  hp?: string;
};

// Score legend (all higher = better, sortable in same direction):
// h = Overall Score      (0-100, composite of efficiency × climate × cost-stability)
// c = Efficiency Index   (COP×100 for heat pumps, AFUE/efficiency-% for combustion, η for electric)
// p = Carbon Avoidance   (0-100, vs natural-gas-furnace baseline of 0; 100 = ~zero operational CO2e)
// Sources: IEA Heat Pumps 2025 report, US DOE Energy Star directory, NREL system efficiency
// database, IEA District Heating Outlook 2025, EU EHPA Heat Pump Stats. Approximate, not endorsement.

const _data: _R[] = [
  // === Electric (heat pumps + resistance) ===
  {n:"Ground-Source Heat Pump (Vertical Loop)",z:"地源热泵（垂直埋管）",a:"Geothermal Heat Pump",az:"地热源热泵",f:"Year-round, all climates",fz:"全年候、所有气候",h:96,c:480,p:96,w:"Highest sustained COP (4.5-5.0). Borehole loops 50-150m deep. Best lifecycle TCO; highest install cost (~$25-35K residential).",wz:"COP 4.5-5.0，业界最高持续效率。井深 50-150 米。全生命周期成本最优；初装成本最高（住宅约 18-25 万元）。",g:"⚡",pn:"Geothermal",pz:"地热",hp:"https://www.energystar.gov/products/heating_cooling/heat_pumps_geothermal"},
  {n:"Water-Source Heat Pump",z:"水源热泵",a:"Hydrothermal Heat Pump",az:"水源热泵",f:"Lake/river/aquifer adjacent",fz:"近湖泊/河流/含水层",h:94,c:500,p:95,w:"COP 5.0+ when usable water source available. Used in Stockholm waterfront, Vancouver, Toronto. Permits required.",wz:"COP 5.0 以上，需可用水源。常用于斯德哥尔摩沿岸、温哥华、多伦多。需取水许可。",g:"⚡",pn:"Geothermal",pz:"地热"},
  {n:"Ductless Mini-Split Heat Pump",z:"无管道分体式热泵",a:"Air-Source Heat Pump",az:"空气源热泵",f:"Single-zone retrofit",fz:"单区改造",h:92,c:450,p:88,w:"COP 4.0-4.5. Best for additions/no-duct retrofits. Mitsubishi, Daikin, Fujitsu lead. Cold-climate variants down to -25°C.",wz:"COP 4.0-4.5。无管道改造最佳。三菱、大金、富士通领先。寒带版可达 -25°C。",g:"⚡",pn:"Electric",pz:"电力",hp:"https://www.energystar.gov/products/heating_cooling/heat_pumps_air_source"},
  {n:"Cold-Climate Air-Source Heat Pump",z:"寒带空气源热泵",a:"Air-Source Heat Pump",az:"空气源热泵",f:"Sub-zero winters",fz:"零下严冬",h:88,c:340,p:86,w:"Modern variable-speed inverter ASHPs (Mitsubishi Hyper-Heat, Bosch IDS). COP 2.5 at -20°C, 4.0+ at +7°C.",wz:"现代变频喷气增焓 ASHP（三菱寒冷地、博世 IDS）。-20°C 时 COP 2.5，+7°C 时 COP 4.0+。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"Standard Air-Source Heat Pump",z:"普通空气源热泵",a:"Air-Source Heat Pump",az:"空气源热泵",f:"Mild climates",fz:"温和气候",h:90,c:400,p:84,w:"COP 4.0 in mild climates (CA, southern EU, southern China). Performance drops sharply below 0°C.",wz:"温和气候（加州、南欧、华南）COP 4.0。0°C 以下性能下降明显。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"VRF / Variable Refrigerant Flow",z:"VRF 多联机",a:"Commercial Heat Pump",az:"商用热泵",f:"Multi-zone commercial",fz:"商用多区",h:87,c:430,p:85,w:"Common in offices, hotels. Single outdoor unit serves dozens of indoor zones with simultaneous heating/cooling.",wz:"常见于写字楼、酒店。单台室外机服务数十个室内区，可同时供冷供热。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"Air-Source Heat Pump + Thermal Storage",z:"空气源热泵 + 蓄热",a:"Hybrid Electric",az:"电力混合",f:"Off-peak shifting",fz:"峰谷套利",h:85,c:380,p:90,w:"ASHP charges hot-water tank during off-peak hours; discharges during demand peaks. Common in UK/CN/JP smart-grid pilots.",wz:"ASHP 在低谷时段为蓄热罐充热，高峰时段放热。英中日智能电网试点常见。",g:"⚡",pn:"Hybrid",pz:"混合"},
  {n:"Electric Storage Heater (Off-Peak)",z:"蓄热电暖器（夜间低谷）",a:"Resistance + Storage",az:"电阻蓄热",f:"Time-of-use tariffs only",fz:"仅适合分时电价",h:55,c:100,p:40,w:"Charges ceramic core overnight on cheap rate, releases heat during day. Saves money but not energy. Common in UK, France.",wz:"夜间低价电对陶瓷核心充热，白天放热。省钱不省能。英、法常见。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"Electric Radiant Floor Heating",z:"电地暖",a:"Resistance Heating",az:"电阻加热",f:"Bathroom / single-room",fz:"卫生间/单室",h:48,c:100,p:35,w:"100% efficient at point of use, but COP 1.0 means 1 kWh in = 1 kWh heat. Only sensible if grid is clean + room small.",wz:"末端 100% 效率，但 COP 1.0——1 kWh 进 = 1 kWh 出。仅在电网清洁且房间较小时合理。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"Infrared Electric Panel",z:"远红外电热板",a:"Resistance Heating",az:"电阻加热",f:"Spot heating",fz:"局部点热",h:46,c:100,p:32,w:"Heats objects/people directly via IR, not air. Useful for drafty spaces, but still COP 1.0.",wz:"红外辐射直接加热物体或人员，不加热空气。漏风空间可用，但 COP 仍为 1.0。",g:"⚡",pn:"Electric",pz:"电力"},
  {n:"Electric Baseboard / Resistance",z:"电阻基板加热",a:"Resistance Heating",az:"电阻加热",f:"Backup / very mild winters",fz:"备用/极轻冬季",h:38,c:100,p:25,w:"Cheap to install, expensive to run. COP 1.0 means highest grid load per unit heat. Typical of older NA apartments.",wz:"安装便宜，运行最贵。COP 1.0 意味着每单位热量最高电网负荷。北美老公寓常见。",g:"⚡",pn:"Electric",pz:"电力"},

  // === Solar ===
  {n:"Solar PV + Heat Pump (Combined)",z:"光伏 + 热泵 一体化系统",a:"Solar-Electric Hybrid",az:"光电混合",f:"Grid-tied residential",fz:"并网住宅",h:97,c:520,p:99,w:"PV-generated electricity drives ASHP/GSHP. Effective COP can exceed 10 against grid baseline. EU Solar Energy Initiative flagship.",wz:"光伏电直驱 ASHP/GSHP，对电网折算 COP 可超 10。欧盟太阳能倡议旗舰方案。",g:"☀",pn:"Solar",pz:"太阳能"},
  {n:"Solar Thermal — Evacuated Tube",z:"太阳能集热（真空管）",a:"Solar Thermal",az:"太阳能热利用",f:"DHW + space heating",fz:"生活热水+采暖",h:84,c:280,p:92,w:"40-60% optical efficiency. Dominates Chinese DHW market (~70% global capacity). Frost-resistant.",wz:"光学效率 40-60%。中国生活热水市场主导（占全球总容量 70%）。耐霜冻。",g:"☀",pn:"Solar",pz:"太阳能"},
  {n:"Solar Thermal — Flat Plate",z:"太阳能集热（平板式）",a:"Solar Thermal",az:"太阳能热利用",f:"DHW preheat",fz:"生活热水预热",h:78,c:240,p:88,w:"30-50% optical efficiency. Standard EU/US residential rooftop. Best paired with auxiliary backup.",wz:"光学效率 30-50%。欧美住宅屋顶标配。需配辅助热源。",g:"☀",pn:"Solar",pz:"太阳能"},
  {n:"Solar Thermal + Electric Backup",z:"太阳能 + 电辅热",a:"Hybrid Solar",az:"太阳能混合",f:"DHW year-round",fz:"全年生活热水",h:75,c:260,p:80,w:"Solar covers 60-80% of DHW load; electric coil tops up. Common Australian, Spanish, Israeli config.",wz:"太阳能覆盖生活热水负荷的 60-80%，电辅热补足。澳洲、西班牙、以色列常见。",g:"☀",pn:"Hybrid",pz:"混合"},

  // === Geothermal (deep + district) ===
  {n:"Deep Geothermal District Heating",z:"深层地热区域供暖",a:"Geothermal District",az:"地热区域",f:"City-scale, Iceland/Turkey/PRC",fz:"城市级，冰岛/土耳其/中国",h:93,c:600,p:97,w:"Direct hot-water extraction from 1-3km wells. Reykjavik 90%+ heated this way. Xiongan New Area pilots.",wz:"1-3 公里井直接抽取热水。雷克雅未克 90% 以上以此供暖。雄安新区试点。",g:"♨",pn:"Geothermal",pz:"地热"},
  {n:"Hot-Spring District Heating",z:"温泉区域供暖",a:"Geothermal District",az:"地热区域",f:"Volcanic regions",fz:"火山地区",h:81,c:380,p:90,w:"Lower-temp resources (50-90°C) used directly or via plate exchanger. Tianjin, Beppu (Japan), Boise (USA) examples.",wz:"中低温（50-90°C）直供或板换。天津、日本别府、美国博伊西均有应用。",g:"♨",pn:"Geothermal",pz:"地热"},

  // === District heating (centralized) ===
  {n:"District Heating — Industrial Waste Heat",z:"区域供暖（工业余热）",a:"Waste-Heat Recovery",az:"余热回收",f:"Steel/refining/chemical adjacent",fz:"钢铁/炼化/化工周边",h:91,c:800,p:96,w:"Recovers heat that would otherwise be vented. Hebei, Liaoning steel-belt cities; Rotterdam refinery district.",wz:"回收原本排放的废热。河北、辽宁钢铁带城市；鹿特丹炼厂区。",g:"🏘",pn:"District",pz:"集中供暖"},
  {n:"District Heating — Data Center Waste Heat",z:"区域供暖（数据中心余热）",a:"Data-Center Waste-Heat",az:"数据中心余热",f:"Tech-corridor cities",fz:"科技走廊城市",h:88,c:750,p:95,w:"Stockholm Data Parks, Helsinki, Frankfurt pilots. Heat pumps lift 30-40°C server exhaust to district network.",wz:"斯德哥尔摩数据园、赫尔辛基、法兰克福试点。热泵将 30-40°C 服务器废热提升至区网温度。",g:"🏘",pn:"District",pz:"集中供暖"},
  {n:"District Heating — Biomass CHP",z:"生物质热电联产区域供暖",a:"Biomass CHP",az:"生物质热电联",f:"Forested regions",fz:"林木资源丰富地区",h:78,c:300,p:78,w:"Wood-pellet or wood-chip cogeneration. Common Sweden, Finland, Denmark. ~80% total system efficiency.",wz:"木屑/木粒热电联产。瑞典、芬兰、丹麦常见。系统总效率约 80%。",g:"🏘",pn:"District",pz:"集中供暖"},
  {n:"District Heating — Natural Gas CHP",z:"天然气热电联产区域供暖",a:"Gas CHP",az:"燃气热电联",f:"Northern China, Russia, Eastern EU",fz:"华北、俄罗斯、东欧",h:72,c:340,p:35,w:"Combined heat + power = 80-90% total system η, but still fossil. Backbone of Beijing/Moscow/Warsaw winter heat.",wz:"热电联产总效率 80-90%，但仍是化石能源。北京、莫斯科、华沙冬季供热的主力。",g:"🏘",pn:"District",pz:"集中供暖"},
  {n:"District Heating — Coal CHP (Legacy)",z:"燃煤热电联产（老旧）",a:"Coal CHP",az:"燃煤热电联",f:"Aging Northern systems",fz:"老化的北方系统",h:42,c:280,p:-30,w:"Common in older Chinese, Polish, Ukrainian cities. Efficient on energy basis but worst CO2/PM2.5 footprint. Being phased out.",wz:"中国、波兰、乌克兰老城常见。能效尚可但 CO2 与 PM2.5 排放最差。正逐步淘汰。",g:"🏘",pn:"District",pz:"集中供暖"},

  // === Gas / Combustion ===
  {n:"Natural Gas Condensing Furnace",z:"冷凝式燃气炉",a:"Natural Gas",az:"天然气",f:"Cold climate residential",fz:"寒带住宅",h:68,c:96,p:18,w:"AFUE 95-98%. Captures latent heat from combustion water vapor. Standard for new NA + EU homes — but now banned in NL/DE new builds.",wz:"AFUE 95-98%，回收烟气冷凝潜热。北美及欧盟新房标配——但荷兰、德国新建已禁。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Natural Gas Boiler (Hydronic)",z:"燃气壁挂炉（水暖）",a:"Natural Gas",az:"天然气",f:"Radiator + radiant floor",fz:"散热器+地暖",h:65,c:92,p:15,w:"Drives hot-water radiators or radiant floors. Modulating combi boilers (Vaillant, Viessmann, Bosch) lead the EU market.",wz:"驱动暖气片或地暖。冷凝式两用炉（威能、菲斯曼、博世）主导欧洲市场。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Natural Gas Conventional Furnace",z:"普通燃气炉",a:"Natural Gas",az:"天然气",f:"Older construction",fz:"老旧建筑",h:55,c:80,p:5,w:"AFUE 78-82%. The pre-2010 default in N. America. Still legal for replacement in most US states; banned in CA new construction 2025+.",wz:"AFUE 78-82%。2010 年前北美默认配置。多数美国州仍允许替换；加州 2025 年起新建禁用。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Propane Furnace (LPG)",z:"丙烷炉（液化石油气）",a:"Propane",az:"丙烷",f:"Off-grid rural",fz:"无管网农村",h:58,c:90,p:8,w:"AFUE 88-92%. Used where natural gas unavailable. Higher fuel cost than NG. Common rural NA, Australia.",wz:"AFUE 88-92%。无天然气管网时使用。燃料成本高于 NG。北美农村、澳洲常见。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Heat Pump + Gas Backup (Hybrid)",z:"热泵 + 燃气备份",a:"Hybrid",az:"混合",f:"Cold-snap insurance",fz:"极寒备份",h:82,c:320,p:62,w:"ASHP runs most of season; gas furnace kicks in below -10°C or during peak demand. EU 'hybrid heat pump' segment fastest-growing.",wz:"ASHP 主供，-10°C 以下或高峰由燃气补足。欧盟「混合热泵」赛道增速最快。",g:"🔥",pn:"Hybrid",pz:"混合"},
  {n:"Oil-Fired Furnace",z:"燃油炉",a:"Heating Oil",az:"取暖油",f:"NE USA / Ireland legacy",fz:"美东北/爱尔兰存量",h:48,c:85,p:-10,w:"AFUE 80-87%. Phased out in EU; ~5M US homes still use it (mostly Maine, NH, VT). High carbon + price volatility.",wz:"AFUE 80-87%。欧盟已淘汰；美国约 500 万户仍在用（主要在缅因、新罕布什尔、佛蒙特）。碳排高、价格波动大。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Oil-Fired Boiler (Hydronic)",z:"燃油锅炉（水暖）",a:"Heating Oil",az:"取暖油",f:"Older European homes",fz:"欧洲老旧住宅",h:46,c:85,p:-12,w:"AFUE 80-87%. Many EU countries banning new installs (DE 2024, NL 2026). Replacement subsidies for heat pumps.",wz:"AFUE 80-87%。多数欧盟国家禁止新装（德 2024、荷 2026）。配套热泵替换补贴。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Coal Stove (Rural)",z:"燃煤炉（农村）",a:"Coal",az:"燃煤",f:"N. China rural legacy",fz:"华北农村存量",h:25,c:42,p:-90,w:"η 30-50%. China 'coal-to-gas/electric' campaign cut tens of millions but stock remains. Worst PM2.5 + CO2.",wz:"效率 30-50%。中国「煤改气/煤改电」工程已削减数千万户但存量尚在。PM2.5 与 CO2 排放最差。",g:"🔥",pn:"Gas",pz:"燃气"},
  {n:"Kerosene Heater (Portable)",z:"煤油暖炉（便携式）",a:"Kerosene",az:"煤油",f:"Japan / Korea winter",fz:"日韩冬季",h:40,c:88,p:-20,w:"η 88-95% but unvented models cause indoor air quality + CO risk. Standard JP/KR winter appliance — banned in many US states.",wz:"效率 88-95%，无烟道型号有 CO 与室内空气风险。日韩冬季标配——美国多州禁用。",g:"🔥",pn:"Gas",pz:"燃气"},

  // === Biomass ===
  {n:"Wood Pellet Boiler (District Scale)",z:"木屑颗粒锅炉（小型集中）",a:"Wood Pellet",az:"木屑颗粒",f:"Small village clusters",fz:"小型村落集群",h:72,c:300,p:75,w:"η 85-90%. Common Austria, Bavaria, Vermont. Carbon-neutral if forest sustainably managed.",wz:"效率 85-90%。奥地利、巴伐利亚、佛蒙特常见。森林可持续经营时碳中和。",g:"🌳",pn:"Biomass",pz:"生物质"},
  {n:"Pellet Stove (EPA-Certified)",z:"颗粒炉（EPA 认证）",a:"Wood Pellet",az:"木屑颗粒",f:"Single-room residential",fz:"单室住宅",h:65,c:280,p:68,w:"η 75-85%. Auger-fed, thermostat-controlled. Cleaner than cordwood; pellet supply chain matters.",wz:"效率 75-85%。螺杆送料、温控自动。比劈柴清洁；颗粒供应链是关键。",g:"🌳",pn:"Biomass",pz:"生物质"},
  {n:"Wood Stove (EPA-Certified)",z:"柴火炉（EPA 认证）",a:"Cordwood",az:"劈柴",f:"Off-grid rural",fz:"无网农村",h:55,c:240,p:55,w:"η 70-78%. Catalytic or non-cat. EPA 2020 standards reduced PM by 70% vs older models.",wz:"效率 70-78%。催化或非催化型。EPA 2020 标准较老型号 PM 排放减 70%。",g:"🌳",pn:"Biomass",pz:"生物质"},
  {n:"Traditional Wood Stove",z:"传统柴火炉",a:"Cordwood",az:"劈柴",f:"Pre-1990 installs",fz:"1990 前装机",h:32,c:130,p:25,w:"η 30-50%. High PM2.5 emissions. Many US/EU jurisdictions paying owners to replace.",wz:"效率 30-50%。PM2.5 排放高。许多美/欧地方政府补贴更换。",g:"🌳",pn:"Biomass",pz:"生物质"},
  {n:"Biochar Cookstove (Improved)",z:"生物质炭炉（改良型）",a:"Biochar",az:"生物炭",f:"Developing-world cooking + heat",fz:"发展中国家炊事+采暖",h:38,c:120,p:50,w:"η 30-45%. Combined cooking + space heat. Captures fraction of carbon as biochar. Subsidized in India, Kenya, Cambodia.",wz:"效率 30-45%。炊事采暖一体。部分碳以生物炭形式封存。印度、肯尼亚、柬埔寨补贴推广。",g:"🌳",pn:"Biomass",pz:"生物质"},
];

export const researchers: Researcher[] = _data.map((d, i) => ({
  id: i + 1,
  name_en: d.n, name_zh: d.z,
  affiliation_en: d.a, affiliation_zh: d.az,
  field_en: d.f, field_zh: d.fz,
  h_index: d.h, citations: d.c, papers: d.p,
  notable_work_en: d.w, notable_work_zh: d.wz,
  country: d.g,
  native_province_en: d.pn, native_province_zh: d.pz,
  homepage: d.hp,
}));

export type SortKey = "h_index" | "citations" | "papers";

export function sortResearchers(data: Researcher[], key: SortKey): Researcher[] {
  return [...data].sort((a, b) => b[key] - a[key]);
}

export type Asset={id:string;name:string;kind:string;owner:string;status:string;size:number;updated:string;note:string};
export type Release={id:string;name:string;version:string;owner:string;status:string;progress:number;date:string;changes:string[];note:string};
export type Invoice={id:string;name:string;client:string;status:string;amount:number;due:string;items:{name:string;quantity:number;price:number}[];note:string};
export const assetKinds=['影像','照片','音频','文档'];
export const assetStatuses=['已入库','待整理','已归档'];
export const releaseStatuses=['开发中','待审核','可发布','已发布'];
export const invoiceStatuses=['待收款','已逾期','已收款'];
export const assetSeed:Asset[]=[
 {id:'AS-101',name:'东沙晨潮 · 主镜头',kind:'影像',owner:'林禾',status:'已入库',size:2140,updated:'2026-11-07',note:'4K / 25fps，现场原片'},
 {id:'AS-102',name:'码头环境声',kind:'音频',owner:'周远',status:'待整理',size:186,updated:'2026-11-07',note:'立体声，48kHz / 24bit'},
 {id:'AS-103',name:'观测站平面图',kind:'文档',owner:'沈予',status:'已入库',size:12,updated:'2026-11-06',note:'点位、尺度及设备走线'},
 {id:'AS-104',name:'渔港傍晚 · 接触表',kind:'照片',owner:'陈屿',status:'已入库',size:328,updated:'2026-11-06',note:'72 张照片，RAW 与 JPEG'},
 {id:'AS-105',name:'潮位尺 · 延时摄影',kind:'影像',owner:'林禾',status:'待整理',size:1740,updated:'2026-11-05',note:'每 30 秒一帧，持续 6 小时'},
 {id:'AS-106',name:'访谈提纲 · 第二稿',kind:'文档',owner:'沈予',status:'已入库',size:3,updated:'2026-11-05',note:'采访安排与受访者授权'},
 {id:'AS-107',name:'防波堤近景',kind:'照片',owner:'陈屿',status:'已入库',size:412,updated:'2026-11-04',note:'细部与材质，36 张'},
 {id:'AS-108',name:'船厂口述 · 录音',kind:'音频',owner:'周远',status:'待整理',size:264,updated:'2026-11-04',note:'时长 42 分钟，待逐字整理'},
 {id:'AS-109',name:'航拍路线 · 南岸',kind:'影像',owner:'林禾',status:'已入库',size:3120,updated:'2026-11-03',note:'三条航线，保留起降记录'},
 {id:'AS-110',name:'器材交接单',kind:'文档',owner:'沈予',status:'已归档',size:2,updated:'2026-11-03',note:'签收、归还与维护记录'},
 {id:'AS-111',name:'雨后街巷',kind:'照片',owner:'陈屿',status:'待整理',size:586,updated:'2026-11-02',note:'街道与公共设施，58 张'},
 {id:'AS-112',name:'潮汐观测 · 空镜',kind:'影像',owner:'林禾',status:'已入库',size:960,updated:'2026-11-02',note:'静态镜头，3 分钟'},
 {id:'AS-113',name:'集市人声',kind:'音频',owner:'周远',status:'已入库',size:148,updated:'2026-11-01',note:'场景声音，分轨录制'},
 {id:'AS-114',name:'第一轮采集索引',kind:'文档',owner:'沈予',status:'已归档',size:4,updated:'2026-11-01',note:'拍摄日期、位置与文件对应'},
 {id:'AS-115',name:'灯塔日落',kind:'照片',owner:'陈屿',status:'已入库',size:234,updated:'2026-10-31',note:'18 张，含包围曝光'},
 {id:'AS-116',name:'返航航线',kind:'影像',owner:'林禾',status:'待整理',size:1280,updated:'2026-10-31',note:'海面与船只运动'},
 {id:'AS-117',name:'风速计校准记录',kind:'文档',owner:'沈予',status:'已入库',size:6,updated:'2026-10-30',note:'原始读数与校准参数'},
 {id:'AS-118',name:'夜间岸线',kind:'音频',owner:'周远',status:'已归档',size:352,updated:'2026-10-30',note:'低频噪声与海浪声'},
];
export const releaseSeed:Release[]=[
 {id:'REL-201',name:'搜索与筛选',version:'3.20.0',owner:'陈屿',status:'可发布',progress:100,date:'2026-11-09',changes:['多条件筛选','查询状态保留','键盘定位搜索结果'],note:'桌面工作台'},
 {id:'REL-202',name:'成员与权限',version:'3.20.1',owner:'沈予',status:'待审核',progress:100,date:'2026-11-10',changes:['邀请有效期','权限范围校验','成员停用与恢复'],note:'等待产品验收'},
 {id:'REL-203',name:'文件上传',version:'3.21.0',owner:'林禾',status:'开发中',progress:72,date:'2026-11-12',changes:['分片上传','断点续传','重复文件检查'],note:'大文件路径联调'},
 {id:'REL-204',name:'操作记录',version:'3.19.2',owner:'周远',status:'可发布',progress:100,date:'2026-11-08',changes:['记录筛选','导出时间范围','详情抽屉'],note:'已完成回归'},
 {id:'REL-205',name:'通知中心',version:'3.18.2',owner:'陈屿',status:'已发布',progress:100,date:'2026-11-05',changes:['按类型查看','批量已读','消息跳转'],note:'运行中'},
 {id:'REL-206',name:'账单导出',version:'3.21.1',owner:'沈予',status:'开发中',progress:48,date:'2026-11-14',changes:['发票抬头','按月汇总','币种列'],note:'财务数据核对'},
 {id:'REL-207',name:'设计令牌',version:'3.20.2',owner:'林禾',status:'待审核',progress:100,date:'2026-11-11',changes:['间距比例','明暗主题','禁用状态'],note:'等待视觉校对'},
 {id:'REL-208',name:'项目归档',version:'3.18.1',owner:'周远',status:'已发布',progress:100,date:'2026-11-04',changes:['批量归档','恢复项目','归档检索'],note:'运行中'},
 {id:'REL-209',name:'复制与撤销',version:'3.20.3',owner:'陈屿',status:'可发布',progress:100,date:'2026-11-13',changes:['按钮内反馈','中断恢复','撤销最近操作'],note:'已完成回归'},
 {id:'REL-210',name:'设备预览',version:'3.22.0',owner:'林禾',status:'开发中',progress:36,date:'2026-11-18',changes:['缩放测量','设备外框','分窗同步'],note:'独立窗口联调'},
 {id:'REL-211',name:'内容审核',version:'3.20.4',owner:'沈予',status:'待审核',progress:100,date:'2026-11-15',changes:['审核队列','退回说明','审核历史'],note:'等待内容验收'},
 {id:'REL-212',name:'访问统计',version:'3.17.1',owner:'周远',status:'已发布',progress:100,date:'2026-11-02',changes:['时间筛选','访问来源','本地导出'],note:'运行中'},
];
export const invoiceSeed:Invoice[]=[
 {id:'INV-301',name:'品牌网站 · 尾款',client:'山海工作室',status:'待收款',amount:1860000,due:'2026-11-12',items:[{name:'网站开发',quantity:1,price:1500000},{name:'上线交付',quantity:1,price:360000}],note:'项目验收后支付'},
 {id:'INV-302',name:'秋季影像 · 制作费',client:'北岸文化',status:'已逾期',amount:960000,due:'2026-11-02',items:[{name:'现场拍摄',quantity:2,price:320000},{name:'剪辑与调色',quantity:1,price:320000}],note:'付款联系人：许宁'},
 {id:'INV-303',name:'空间导视 · 首款',client:'青石美术馆',status:'已收款',amount:2400000,due:'2026-10-28',items:[{name:'导视设计',quantity:1,price:2400000}],note:'已开票'},
 {id:'INV-304',name:'年度服务 · 十一月',client:'清禾科技',status:'待收款',amount:680000,due:'2026-11-15',items:[{name:'维护服务',quantity:1,price:480000},{name:'内容更新',quantity:4,price:50000}],note:'月结'},
 {id:'INV-305',name:'产品摄影 · 第二批',client:'原野器物',status:'已逾期',amount:420000,due:'2026-11-04',items:[{name:'产品拍摄',quantity:12,price:35000}],note:'按已验收张数结算'},
 {id:'INV-306',name:'包装设计 · 尾款',client:'小满食品',status:'待收款',amount:1260000,due:'2026-11-18',items:[{name:'系列包装',quantity:3,price:420000}],note:'含印前文件'},
 {id:'INV-307',name:'编辑系统 · 部署费',client:'北岸文化',status:'已收款',amount:320000,due:'2026-11-01',items:[{name:'部署与培训',quantity:1,price:320000}],note:'交付完成'},
 {id:'INV-308',name:'展览图录 · 排版费',client:'青石美术馆',status:'待收款',amount:870000,due:'2026-11-20',items:[{name:'图录排版',quantity:116,price:7500}],note:'116 页'},
 {id:'INV-309',name:'品牌网站 · 维护费',client:'山海工作室',status:'待收款',amount:180000,due:'2026-11-25',items:[{name:'网站维护',quantity:3,price:60000}],note:'第四季度'},
 {id:'INV-310',name:'访谈栏目 · 音频后期',client:'听见传媒',status:'已逾期',amount:540000,due:'2026-10-31',items:[{name:'音频剪辑',quantity:6,price:90000}],note:'六期栏目'},
 {id:'INV-311',name:'设计系统 · 组件规范',client:'清禾科技',status:'待收款',amount:3600000,due:'2026-11-28',items:[{name:'基础规范',quantity:1,price:1200000},{name:'组件体系',quantity:1,price:2400000}],note:'阶段验收'},
 {id:'INV-312',name:'新刊 · 插画授权',client:'南窗出版',status:'已收款',amount:280000,due:'2026-11-03',items:[{name:'插画授权',quantity:4,price:70000}],note:'纸质出版授权'},
];
const currency=new Intl.NumberFormat('zh-CN',{style:'currency',currency:'CNY'});
export const money=(cents:number)=>currency.format(cents/100);
export const fileSize=(mb:number)=>mb>=1024?(mb/1024).toFixed(1)+' GB':mb+' MB';

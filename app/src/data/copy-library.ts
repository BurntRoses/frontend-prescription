export type CopyText={title:string;value:string;cta:string;empty:string;error:string;success:string;loading:string;undo:string;restored:string};
export type CopyToneId='direct'|'precise'|'editorial'|'warm'|'campaign'|'technical';
export const copyTones=[
 {id:'direct',label:'简洁',use:'功能页与工具',avoid:'省略操作对象、空泛口号',principles:['先写动作和对象','一句只说一件事','状态写实际结果']},
 {id:'precise',label:'专业',use:'管理与业务',avoid:'含糊的状态、没有依据的数字',principles:['写清范围和条件','数值带单位','区分草稿、提交与完成']},
 {id:'editorial',label:'编辑',use:'内容与出版',avoid:'故作深沉、装饰性比喻',principles:['标题交代主题','正文补充具体内容','按阅读顺序安排信息']},
 {id:'warm',label:'温和',use:'生活与服务',avoid:'假装熟悉、情绪劝慰、过度陪伴',principles:['语气平和','错误直接给出改法','尊重用户的决定']},
 {id:'campaign',label:'鲜明',use:'产品与活动',avoid:'连串口号、夸张承诺、虚构背书',principles:['标题突出具体卖点','正文给事实','行动按钮写下一步']},
 {id:'technical',label:'技术',use:'开发与系统',avoid:'不明对象的报错、无依据的性能承诺',principles:['对象、操作、结果完整','保留必要路径和单位','写明下一步处理']},
] as const;
export function copyToneId(id:string):CopyToneId {return ({commercial:'precise',teaching:'direct',service:'warm'} as Record<string,CopyToneId>)[id]??(copyTones.some(t=>t.id===id)?id as CopyToneId:'direct');}
export type CopyField={id:string;label:string;type?:'text'|'date'|'number';placeholder?:string;required?:boolean};
export type CopyExample={id:string;label:string;brand:string;entity:string;facts:string[];fields:CopyField[];base:CopyText;voices:Record<CopyToneId,{title:string;value:string}>};
export const copyExamples:CopyExample[]=[
 {id:'copy-project',label:'项目协作',brand:'项目',entity:'项目',facts:['任务有负责人和截止日期','按项目查看工作进度','当前操作保存项目草稿'],fields:[{id:'name',label:'项目名称',placeholder:'秋季产品发布',required:true},{id:'date',label:'交付日期',type:'date'}],base:{title:'新建项目',value:'填写项目名称和交付日期，随后添加任务和成员。',cta:'保存项目',empty:'暂无项目',error:'请输入项目名称',success:'项目草稿已保存',loading:'正在保存项目',undo:'恢复项目',restored:'项目已恢复'},voices:{
 direct:{title:'新建项目',value:'填写项目名称和交付日期，随后添加任务和成员。'},
 precise:{title:'创建项目草稿',value:'先登记名称与交付日期，再设置任务、负责人和截止时间。'},
 editorial:{title:'项目计划',value:'项目名称和交付日期确定后，再安排具体任务与负责人。'},
 warm:{title:'安排一个新项目',value:'先填项目名称。日期可以稍后补充，任务和成员也能随时调整。'},
 campaign:{title:'团队共用的项目计划',value:'在同一项目中安排任务、指定负责人，跟进每项工作的截止日期。'},
 technical:{title:'创建项目',value:'保存项目草稿。名称为必填项，交付日期可留空。'},
 }},
 {id:'copy-shop',label:'商品购买',brand:'折光灯具',entity:'商品',facts:['商品为适合阅读与桌面工作的可调光台灯','选项记录在购物袋','当前操作不生成订单'],fields:[{id:'name',label:'商品名称',placeholder:'可调光台灯',required:true},{id:'spec',label:'颜色',placeholder:'暖白'}],base:{title:'加入购物袋',value:'填写商品和颜色，保存本次选购。',cta:'加入购物袋',empty:'购物袋里还没有商品',error:'请输入商品名称',success:'已加入购物袋',loading:'正在加入',undo:'放回购物袋',restored:'商品已放回购物袋'},voices:{
 direct:{title:'加入购物袋',value:'填写商品和颜色，保存本次选购。'},
 precise:{title:'确认商品与颜色',value:'本次选择存入购物袋，可在购物袋中继续调整。'},
 editorial:{title:'书桌上的台灯',value:'选一盏可调光的台灯，用于阅读和桌面工作。商品与颜色保存在购物袋中。'},
 warm:{title:'先放进购物袋',value:'选好商品和颜色，稍后还可以修改。'},
 campaign:{title:'阅读用光，随手调节',value:'可调光台灯适合阅读与桌面工作。选择颜色，加入购物袋。'},
 technical:{title:'保存商品选项',value:'记录商品名称与颜色，写入购物袋清单。'},
 }},
 {id:'copy-course',label:'课程学习',brand:'字课',entity:'学习计划',facts:['课程为中文排版入门','课程包含分章节练习，按标题、正文、图文编排顺序教学','每周学时由学员安排'],fields:[{id:'name',label:'计划名称',placeholder:'中文排版入门',required:true},{id:'hours',label:'每周学时',type:'number',placeholder:'3'}],base:{title:'制定学习计划',value:'学习标题、正文和图文编排，按自己的时间安排练习。',cta:'保存学习计划',empty:'还没有学习计划',error:'请输入计划名称',success:'学习计划已保存',loading:'正在保存计划',undo:'恢复学习计划',restored:'学习计划已恢复'},voices:{
 direct:{title:'制定学习计划',value:'学习标题、正文和图文编排，按自己的时间安排练习。'},
 precise:{title:'中文排版入门计划',value:'课程涵盖标题层级、正文排版与图文编排。每周学时可自行设置。'},
 editorial:{title:'中文排版入门',value:'课程从标题层级讲起，逐步练习正文排版与图文编排。'},
 warm:{title:'按你的时间学排版',value:'先定一个每周学时，完成标题、正文和图文练习。安排可以随时修改。'},
 campaign:{title:'用练习学会中文排版',value:'练习标题层级、正文排版和图文编排，按每周学时安排学习。'},
 technical:{title:'创建课程计划',value:'保存课程名称与每周学时。后续按章节记录学习进度。'},
 }},
 {id:'copy-booking',label:'预约服务',brand:'社区服务站',entity:'预约草稿',facts:['服务为社区证件咨询','用户先保存事项和日期','正式受理需提交完整材料'],fields:[{id:'name',label:'预约事项',placeholder:'证件咨询',required:true},{id:'date',label:'意向日期',type:'date'}],base:{title:'准备预约',value:'记录咨询事项和意向日期，方便整理所需材料。',cta:'保存预约草稿',empty:'暂无预约草稿',error:'请输入预约事项',success:'预约草稿已保存',loading:'正在保存草稿',undo:'恢复预约草稿',restored:'预约草稿已恢复'},voices:{
 direct:{title:'准备预约',value:'记录咨询事项和意向日期，方便整理所需材料。'},
 precise:{title:'登记预约信息',value:'保存事项和意向日期。材料齐全后，再提交正式申请。'},
 editorial:{title:'预约前的准备',value:'先写下要咨询的事项，再整理材料和日期。'},
 warm:{title:'先记下要办的事',value:'填写咨询事项。日期还没确定，可以先留空。'},
 campaign:{title:'提前准备证件咨询',value:'记录咨询事项和意向日期，整理材料后再提交正式申请。'},
 technical:{title:'保存预约草稿',value:'记录咨询事项与意向日期，供后续补充材料。'},
 }},
 {id:'copy-editorial',label:'内容出版',brand:'城市手记',entity:'稿件',facts:['专题讨论城市步行','稿件包含路线、街区观察与照片','当前专题征集稿件；示例路线为旧码头至居民区的沿河三个街区','当前操作保存编辑草稿'],fields:[{id:'name',label:'稿件标题',placeholder:'沿河走过的三个街区',required:true},{id:'author',label:'作者',placeholder:'林禾'}],base:{title:'城市步行专题',value:'记录路线、街区观察和照片，整理成本期稿件。',cta:'保存稿件',empty:'本期还没有稿件',error:'请输入稿件标题',success:'稿件已保存为草稿',loading:'正在保存稿件',undo:'恢复稿件',restored:'稿件已恢复'},voices:{
 direct:{title:'城市步行专题',value:'记录路线、街区观察和照片，整理成本期稿件。'},
 precise:{title:'新建专题稿件',value:'填写标题与作者。路线、观察记录和照片在后续编辑中补充。'},
 editorial:{title:'沿河走过的三个街区',value:'从旧码头到居民区，这篇稿件记录一条步行路线，以及路上见到的日常。'},
 warm:{title:'记录这次城市步行',value:'填写标题和作者，观察记录与照片可以稍后补充。'},
 campaign:{title:'城市步行专题征稿',value:'我们征集步行路线、街区观察与沿途照片。填写标题和作者，保存稿件草稿。'},
 technical:{title:'创建稿件草稿',value:'保存标题与作者信息，供后续编辑和校对。'},
 }},
 {id:'copy-release',label:'开发发布',brand:'项目控制台',entity:'发布配置',facts:['配置记录应用与分支','保存配置不会触发部署','发布日志由实际部署产生'],fields:[{id:'name',label:'应用名称',placeholder:'studio-web',required:true},{id:'branch',label:'发布分支',placeholder:'main'}],base:{title:'保存发布配置',value:'设置应用名称与发布分支，供下次部署使用。',cta:'保存配置',empty:'暂无发布配置',error:'请输入应用名称',success:'配置已保存',loading:'正在保存配置',undo:'恢复配置',restored:'配置已恢复'},voices:{
 direct:{title:'保存发布配置',value:'设置应用名称与发布分支，供下次部署使用。'},
 precise:{title:'应用发布配置',value:'记录应用与分支。保存配置后，需单独启动部署。'},
 editorial:{title:'本次发布的准备',value:'确认应用名称和代码分支，再进入构建与部署。'},
 warm:{title:'准备发布配置',value:'填写应用名称和分支，保存后可继续修改，准备完成时再启动部署。'},
 campaign:{title:'按应用管理发布配置',value:'为应用保存发布分支，部署前核对本次配置。'},
 technical:{title:'创建部署配置',value:'保存应用名称和目标分支。部署由发布页单独启动。'},
 }},
];
export const copyReferences=[
 {name:'Apple 产品页',url:'https://www.apple.com.cn/macbook-air/',adopted:'标题之后接产品事实；购买动作明确',authorship:'表达结构参考'},
 {name:'Notion 产品页',url:'https://www.notion.com/zh-cn/product',adopted:'功能用具体动作命名；注册与演示分别引导',authorship:'信息组织参考'},
 {name:'Linear 功能页',url:'https://linear.app/features',adopted:'按规划、开发与分析组织产品能力',authorship:'任务结构参考'},
 {name:'Microsoft Fluent 内容设计',url:'https://fluent2.microsoft.design/content-design',adopted:'主动语态、简短句子、明确下一步',authorship:'写作规范参考'},
];

export const copyWritingRules=[
 '标题交代主题，正文补充事实，按钮写动作，反馈写实际结果。',
 '同一场景切换语气时，保留受众、业务事实、操作条件和完成结果。',
 '按钮、校验与状态可共用准确表达；不为语气差异更改操作含义。',
 '按中文语序写清主体、动作和对象。标题使用名词短语，按钮使用动词与对象。',
 '删除把字句、让字套句、假口语、装饰比喻、对照套句、口号和重复解释。',
 '错误说明原因与改法；必要条件只在影响操作的位置出现。',
 '数字、引语、承诺和用户评价应有来源；样例中的事实单独记录。',
 '官网用于研究信息组织与表达结构，引用与改写分别标注。',
] as const;

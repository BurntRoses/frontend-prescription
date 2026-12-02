import designContract from './design-contract.json';
export const aestheticRules=designContract.map(({id,title,rule,acceptance})=>({id,title,rule,check:acceptance}));
export const overlays=[
 {id:'modal',name:'Modal',label:'编辑对话框',placement:'center',intent:'修改集合名称'},
 {id:'popconfirm',name:'Popconfirm',label:'轻量确认',placement:'anchor',intent:'归档单个组件'},
 {id:'alertdialog',name:'AlertDialog',label:'重要确认',placement:'center',intent:'永久删除草稿'},
 {id:'drawer',name:'Drawer',label:'侧边编辑',placement:'right',intent:'对照资源编辑属性'},
 {id:'sheet',name:'Bottom Sheet',label:'底部面板',placement:'bottom',intent:'浏览材质变体'},
 {id:'actionsheet',name:'ActionSheet',label:'动作集合',placement:'bottom',intent:'分享或导出'},
 {id:'toast',name:'Toast',label:'短时回执',placement:'bottom',intent:'复制完成'},
 {id:'message',name:'Message',label:'全局消息',placement:'top',intent:'保存完成'},
 {id:'snackbar',name:'Snackbar',label:'可撤销反馈',placement:'bottom',intent:'归档并撤销'},
 {id:'notification',name:'Notification',label:'任务通知',placement:'right-top',intent:'导出任务完成'},
 {id:'alert',name:'Alert',label:'区域提醒',placement:'inline',intent:'集合有待发布组件'},
 {id:'inline',name:'Inline Alert',label:'字段反馈',placement:'inline',intent:'名称不能为空'},
 {id:'tooltip',name:'Tooltip',label:'操作提示',placement:'anchor',intent:'解释图标动作'},
 {id:'popover',name:'Popover',label:'附着面板',placement:'anchor',intent:'查看组件信息'},
 {id:'dropdown',name:'Dropdown',label:'命令菜单',placement:'anchor',intent:'复制、重命名与归档'},
 {id:'loading',name:'Loading',label:'局部进度',placement:'inline',intent:'整理资源'},
 {id:'tour',name:'Tour',label:'分步引导',placement:'anchor',intent:'定位设计轴'},
 {id:'lightbox',name:'Lightbox',label:'媒体放大',placement:'center',intent:'查看材质细节'},
] as const;

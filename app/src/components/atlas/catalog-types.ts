import {groups,type AtlasItem} from '../../data/atlas';
import {componentDesigns} from '../../data/component-designs';
import {componentRole} from '../../data/component-pools';

const originalGroups=groups.filter(group=>group.id!=='all');
export const catalogFamilies=[...new Set(originalGroups.flatMap(group=>group.families.filter(family=>family!=='icons')))];
const utilityUse:Record<string,string>={
  分组表单:'input', 双栏穿梭:'input',
  操作菜单:'action', 顶部操作栏:'action', 悬浮菜单:'action',
  二次确认:'overlay', 加载遮罩:'overlay',
  属性清单:'data', 数字摘要:'data', 图标底色:'display',
};
function categoryFor(item:AtlasItem){
  if(item.family==='utility')return utilityUse[componentRole(item)]??'system';
  return originalGroups.find(group=>(group.families as readonly string[]).includes(item.family))?.id;
}
// Source library classifications are preserved on each item. Catalogue choices follow the task it performs.
export const catalogTypes=originalGroups.flatMap(group=>{
  const items=componentDesigns.filter(item=>item.family!=='icons'&&categoryFor(item)===group.id);
  if(!items.length)return [];
  return [{id:group.id,label:group.id==='art'?'动效与空间':group.label,ids:items.map(item=>item.id),families:[...new Set([...group.families,...items.map(item=>item.family)])]}];
});
// Old bookmarks can still display all implementations that their source called utilities.
export const legacySystemType={id:'system',label:'系统能力',families:['archive','utility'],ids:componentDesigns.filter(item=>['archive','utility'].includes(item.family)).map(item=>item.id)};

export const frequentUses:Record<string,string[]>={
  action:['标准按钮','图标按钮','页签','操作菜单','分页'],
  input:['单行文本','多行文本','下拉单选','复选框','开关','单选组'],
  overlay:['对话框','抽屉','点击面板','状态通知','短时反馈','条形进度'],
  display:['内容卡片','内容列表','头像组合','状态徽标','标题与正文','纵向时间线'],
};

import {useId,useState} from 'react';
import {CaretDown,CaretUp} from '@phosphor-icons/react';
import {SegmentedControl} from '../../studio/SegmentedControl';
import {ButtonStateSample,DesignedButton,type ButtonState} from './DesignedButton';
import {bookmarkButtonAsset,buttonAssets,buttonAssetConfig,buttonAxes,buttonStyleAxes,buttonStyleParameters,buttonParameters,type ButtonConfig} from './model';

const views = [
 {id:'assets',label:'组件试用'}, {id:'states',label:'状态对照'}, {id:'group',label:'组合排布'},
] as const;
const states: [ButtonState,string][] = [
 ['default','默认'], ['hover','悬停'], ['focus','键盘焦点'], ['pressed','按下'],
 ['loading','加载'], ['success','完成'], ['error','错误'], ['disabled','禁用'],
];

type Props = { config: ButtonConfig; disabled?: boolean; reduced?: boolean };
export function ButtonSystemPreview({config, disabled=false, reduced=false}: Props) {
 const [view,setView] = useState<typeof views[number]['id']>('assets');
 const [removed,setRemoved] = useState(false);
 const [bookmarked,setBookmarked] = useState(false);
 const [showParameters,setShowParameters] = useState(false);
 const detailsId=useId();
 const perform = async (role: ButtonConfig['role'], undo=false) => {
  const parameters = role === 'save' || role === 'copy' ? JSON.stringify(buttonStyleParameters(buttonParameters(config)), null, 2) : '';
  // Start clipboard access in the original activation. The paced callback belongs only to this preview.
  const copy = role === 'copy' ? navigator.clipboard.writeText(parameters) : undefined;
  if (config.feedback === 'progress') {
   await Promise.all([copy, new Promise<void>(resolve => window.setTimeout(resolve, 600))]);
  } else await copy;
  if (role === 'save') localStorage.setItem('frontend-prescription:button-demo', parameters);
  if (role === 'toggle') setBookmarked(value=>!value);
  if (role === 'danger') setRemoved(!undo);
  if (role === 'action') setShowParameters(value=>!value);
 };
 const shared = {disabled,reduced};
 const inspect = {label:showParameters?'收起参数':'查看参数',doneLabel:showParameters?'已收起':'已展开',
  icon:showParameters?CaretUp:CaretDown,expanded:showParameters,controls:detailsId};
 const primary: ButtonConfig = {...config,role:'action',content:'leading',shape:'auto'};
 const secondary: ButtonConfig = {
  ...primary, role:'copy', emphasis:primary.emphasis === 'solid' ? 'outline' : 'ghost',
  border:'auto', surface:'flat', shadow:'none', light:'none',
 };

 return <div className="button-system-preview">
  <SegmentedControl className="button-preview-modes" label="组件示例" value={view} options={views} onChange={setView} reduced={reduced}/>
  <div className={'button-system-canvas button-canvas-'+view}>
   {view==='assets'&&<div className="button-asset-grid">
    {buttonAssets.map(asset=><div key={asset.id}>
     <span>{asset.label}</span>
     <DesignedButton {...shared} {...(asset.role==='action'?inspect:{})} config={buttonAssetConfig(config,asset)}
      pressed={asset.role === 'toggle' ? bookmarked : undefined} removed={asset.role === 'danger' ? removed : undefined}
      onAction={()=>perform(asset.role)} onUndo={()=>perform(asset.role,true)}/>
     {asset.role==='danger'&&removed&&<output className="button-removal-status">已移除</output>}
    </div>)}
    <div><span>文字按钮</span><DesignedButton {...shared} {...inspect} config={{...primary,content:'text'}} onAction={()=>perform('action')}/></div>
   </div>}
   {view==='states'&&<>
    <dl className="button-toggle-states" aria-label="收藏按钮的选中状态">
     {[false,true].map(selected=><div key={String(selected)}>
      <dt>{selected?'已收藏':'未收藏'}</dt>
      <dd><ButtonStateSample config={buttonAssetConfig(config,bookmarkButtonAsset)} state="default" selected={selected} reduced={reduced}/></dd>
     </div>)}
    </dl>
    <dl className="button-state-grid" aria-label="操作反馈">
    {states.filter(([state])=>state!=='hover'||config.inputMode!=='touch').map(([state,label])=><div key={state}>
     <dt>{label}</dt><dd><ButtonStateSample config={primary} state={state} reduced={reduced}/></dd>
    </div>)}
    </dl>
   </>}
   {view==='group'&&<div className="button-composition" role="group" aria-label="操作按钮">
    <DesignedButton {...shared} {...inspect} config={primary} onAction={()=>perform('action')}/>
    <DesignedButton {...shared} config={secondary} onAction={()=>perform('copy')}/>
    <DesignedButton {...shared} config={{...secondary,role:'toggle',content:'icon',emphasis:'ghost'}} pressed={bookmarked} onAction={()=>perform('toggle')}/>
   </div>}
  </div>
  <div id={detailsId} hidden={!showParameters||view==='states'} className="button-parameter-summary">
   {showParameters&&<dl>{buttonStyleAxes.map(key=>
    <div key={key}><dt>{buttonAxes[key].label}</dt><dd>{buttonAxes[key].options.find(([value])=>value===config[key])?.[1]}</dd></div>)}</dl>}
  </div>
 </div>;
}

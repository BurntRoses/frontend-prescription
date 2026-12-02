import * as Popover from '@radix-ui/react-popover';
import {Desktop,DeviceMobile,ArrowSquareOut,X,CornersOut} from '@phosphor-icons/react';
import type {useDetachedPreview} from '../../hooks/useDetachedPreview';
import {IconButton} from './ControlPrimitives';
import {useControlPortal} from './useControlPortal';
export function PreviewWindowsMenu({preview}:{preview:ReturnType<typeof useDetachedPreview>}){
 const {container,attachTrigger}=useControlPortal();
 return <Popover.Root><Popover.Trigger asChild><IconButton ref={attachTrigger} className="theme-toggle preview-windows-trigger" label="多窗口预览"><ArrowSquareOut/><small className="workspace-tool-caption" aria-hidden="true">多窗口</small>{preview.windows.length>0&&<span>{preview.windows.length}</span>}</IconButton></Popover.Trigger><Popover.Portal container={container}><Popover.Content className="editor-group-menu preview-windows-menu" align="end" sideOffset={12}>
  <h2>添加预览窗口</h2><div className="preview-window-add"><button type="button" onClick={()=>preview.open('phone')}><DeviceMobile size={21}/>手机</button><button type="button" onClick={()=>preview.open('desktop')}><Desktop size={21}/>电脑</button></div>
  {preview.blocked&&<button className="window-retry" type="button" onClick={preview.retry}>弹窗未打开，重试</button>}
  {!!preview.windows.length&&<div className="preview-window-list">{preview.windows.map((entry,index)=><div key={entry.id}><button type="button" onClick={()=>preview.focus(entry.id)}><CornersOut size={17}/>{entry.label} {index+1}</button><button type="button" aria-label={'关闭'+entry.label+(index+1)} onClick={()=>preview.close(entry.id)}><X size={17}/></button></div>)}<button type="button" className="close-all-previews" onClick={preview.merge}>关闭全部预览窗口</button></div>}
 </Popover.Content></Popover.Portal></Popover.Root>;
}

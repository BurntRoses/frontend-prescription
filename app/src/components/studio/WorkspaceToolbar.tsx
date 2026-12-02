import {MobileWorkbenchDirectory} from './WorkbenchDirectory';
import {PreviewWindowsMenu} from './PreviewWindowsMenu';
import { memo, useRef, type ReactNode } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { ListChecks, Moon, Sun,SidebarSimple,Columns,IconContext,Copy,ArrowCounterClockwise } from '@phosphor-icons/react';
import {IconButton} from './ControlPrimitives';
import type { StudioRoute } from '../../data/studio';
import { homeRoute, reviewRoute } from '../../data/studio';
import type { WorkspaceLayout } from '../../hooks/useSplitWorkspace';
import type { useDetachedPreview } from '../../hooks/useDetachedPreview';
import { type Navigate } from './StudioNavigation';
import { SegmentedControl } from './SegmentedControl';
import { ActionButton } from '../../../../components/buttons/ActionButton';
import { generalPrescription } from '../../data/general-prescription';

type Props = {
  route: StudioRoute;
  navigate: Navigate;
  layout: WorkspaceLayout;
  singlePane: boolean;
  showLayout: boolean;
  setLayout: (layout: WorkspaceLayout) => void;
  detached: ReturnType<typeof useDetachedPreview>;
  appearance: 'light' | 'dark';
  onThemeChange: () => void;
  onResetRecipe: () => void;
};

/** Pane and component changes leave the toolbar's own interaction state intact. */
export const WorkspaceToolbar = memo(function WorkspaceToolbar({
  route, navigate, layout, singlePane, showLayout, setLayout, detached, appearance, onThemeChange, onResetRecipe,
}: Props) {
  const resetTrigger = useRef<HTMLButtonElement>(null);
  return <IconContext.Provider value={{size:19,weight:'regular'}}><header className="registry-topbar workspace-toolbar">
    <div className="workspace-identity">
      {singlePane&&<MobileWorkbenchDirectory route={route} navigate={navigate}/>}
    <button type="button" className="brand-lockup" onClick={() => navigate(homeRoute())} aria-label="前端处方首页">
      <span className="brand-glyph" aria-hidden="true"><i/><i/><i/><i/></span>
      <span><strong>前端处方</strong></span>
    </button>
    </div>
    <div className="registry-top-actions">
        {showLayout&&<SegmentedControl className="workspace-layout-control" label="工作区布局" value={layout} onChange={setLayout} options={[
          { id: 'editor', label: '仅操作区', title: '仅操作区', content: <><SidebarSimple weight={layout==='editor'?'fill':'regular'}/><span>规则</span></> },
          { id: 'split', label: '三栏', title: '三栏', content: <><Columns weight={layout==='split'?'fill':'regular'}/><span>三栏</span></> },
          { id: 'preview', label: '仅预览区', title: '仅预览区', content: <><SidebarSimple style={{transform:'scaleX(-1)'}} weight={layout==='preview'?'fill':'regular'}/><span>预览</span></> },
        ].filter(choice=>!singlePane||choice.id!=='split') as {id:WorkspaceLayout;label:string;title:string;content:ReactNode}[]}/>}
      <PreviewWindowsMenu preview={detached}/>
      <IconButton className="theme-toggle" label="切换主题" title={appearance==='dark'?'切换至浅色主题':'切换至深色主题'} aria-pressed={appearance==='dark'} onClick={onThemeChange}>{appearance === 'dark' ? <Moon weight="fill"/> : <Sun/>}<small className="workspace-tool-caption" aria-hidden="true">主题</small></IconButton>
      <AlertDialog.Root>
        <AlertDialog.Trigger asChild><IconButton className="reset-prescription-trigger" ref={resetTrigger} label="恢复整份处方默认设置"><ArrowCounterClockwise/><small className="workspace-tool-caption" aria-hidden="true">恢复</small></IconButton></AlertDialog.Trigger>
        <AlertDialog.Portal container={resetTrigger.current?.closest<HTMLElement>('.studio-app') ?? undefined}>
          <AlertDialog.Overlay className="registry-modal-overlay recipe-reset-overlay"/>
          <AlertDialog.Content className="recipe-reset-dialog">
            <AlertDialog.Title>恢复默认处方？</AlertDialog.Title>
            <AlertDialog.Description>当前处方的设计设置、所选组件和参考来源将恢复到初始状态。</AlertDialog.Description>
            <div className="recipe-reset-actions">
              <AlertDialog.Cancel asChild><button type="button">取消</button></AlertDialog.Cancel>
              <AlertDialog.Action asChild><button type="button" className="recipe-reset-confirm" onClick={onResetRecipe}>恢复默认</button></AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <div className="general-prescription-copy">
        <ActionButton label="复制通用处方" title="复制通用处方" icon={<Copy size={17}/>} variant="quiet"
          onAction={() => navigator.clipboard.writeText(generalPrescription())}
          messages={{pending:'正在复制',success:'已复制',error:'复制失败，请重试'}} />
      </div>
      <button type="button" className="current-recipe-button" aria-label="当前处方" aria-current={route.mode==='review'?'page':undefined} onClick={()=>navigate(reviewRoute())}>
        <ListChecks size={19} weight={route.mode==='review'?'bold':'regular'} aria-hidden="true"/>
        <span>当前处方</span>
      </button>
    </div>
  </header></IconContext.Provider>;
});

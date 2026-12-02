import {useRef, useState, type MouseEvent} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {Books, CirclesFour, Compass, CursorClick, List, Palette, Rows, SlidersHorizontal, Sparkle, Stack, TextAlignLeft, X} from '@phosphor-icons/react';
import {composeRoute, directoryDestination, presetRoute, resourceRoute, routeTitle, studioHash, type StudioRoute} from '../../data/studio';
import {designSteps, type DesignStep} from '../../data/design-steps';
import {IconButton} from './ControlPrimitives';
import type {Navigate} from './StudioNavigation';

const stepIcons = {
  intent: Compass, structure: Rows, visual: Palette, components: SlidersHorizontal,
  interaction: CursorClick, effects: Sparkle, voice: TextAlignLeft,
} satisfies Record<DesignStep, typeof Compass>;
const directory = [
  {label: '设计规范', entries: designSteps.map(step => ({route: composeRoute('language', step.id), icon: stepIcons[step.id]}))},
  {label: '选用资源', entries: [
    {route: resourceRoute('types', 'action'), icon: CirclesFour},
    {route: presetRoute('applications'), icon: Stack},
    {route: resourceRoute('sources'), icon: Books},
  ]},
];

type DirectoryProps = {route: StudioRoute; navigate: Navigate};
export function WorkbenchDirectory({route, navigate}: DirectoryProps) {
  const current = directoryDestination(route);
  const follow = (event: MouseEvent<HTMLAnchorElement>, target: StudioRoute) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(target);
  };
  return <nav className="prescription-directory" aria-label="工作台目录">
    {directory.map(group => <section key={group.label} aria-label={group.label}>
      <h2>{group.label}</h2>
      {group.entries.map(({route: target, icon: Icon}) => {
        const id = directoryDestination(target), selected = id === current;
        return <a key={id} href={studioHash(target)} aria-current={selected ? 'page' : undefined} onClick={event => follow(event,target)}>
          <Icon size={18} weight={selected ? 'fill' : 'regular'} aria-hidden="true"/>
          <span>{routeTitle(target)}</span>
        </a>;
      })}
    </section>)}
  </nav>;
}

export function MobileWorkbenchDirectory({route, navigate}: DirectoryProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><IconButton ref={trigger} className="workspace-menu-trigger" label="打开目录"><List size={21}/></IconButton></Dialog.Trigger>
    <Dialog.Portal container={trigger.current?.closest<HTMLElement>('.studio-app') ?? undefined}>
      <Dialog.Overlay className="workbench-directory-scrim"/>
      <Dialog.Content ref={panel} className="workbench-directory-sheet" aria-describedby={undefined} onOpenAutoFocus={event => {
        const link = panel.current?.querySelector<HTMLElement>('a[aria-current]') ?? panel.current?.querySelector<HTMLElement>('a');
        if (link) { event.preventDefault(); link.focus(); }
      }}>
        <header><Dialog.Title>目录</Dialog.Title><Dialog.Close asChild><IconButton label="关闭目录"><X size={20}/></IconButton></Dialog.Close></header>
        <WorkbenchDirectory route={route} navigate={next => {navigate(next); setOpen(false);}}/>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

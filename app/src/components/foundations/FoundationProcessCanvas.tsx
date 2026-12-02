import {useStoredJson} from '../../hooks/useStoredJson';
import {useEffect, useId, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {foundationStyle, resolveFoundation, type FoundationTopic} from '../../data/foundations';

import {useFoundationGrid,FoundationGridGuides} from './FoundationGrid';

type Stage = 'structure' | 'type' | 'surface' | 'check';
const stages: {id: Stage; label: string}[] = [
  {id: 'structure', label: '结构'}, {id: 'type', label: '文字'},
  {id: 'surface', label: '表面'}, {id: 'check', label: '检查'},
];
const topicStage: Record<FoundationTopic, Stage> = {
  environment: 'structure', layout: 'structure', spacing: 'structure', type: 'type', color: 'surface',
  boundary: 'surface', controls: 'check', feedback: 'check', access: 'check',
};
const resources = [
  {id: 'type', title: '界面排版手册', category: '文字', count: '18 页', author: '林禾', date: '11 月 03 日', sections: ['中文标题与正文', '数字、单位与表格', '长标题与字体回退']},
  {id: 'space', title: '空间与留白', category: '布局', count: '12 页', author: '沈予', date: '11 月 02 日', sections: ['内容起点与网格', '组内、组间与页面边距', '窄栏与主次分栏']},
  {id: 'state', title: '控件状态记录', category: '交互', count: '24 例', author: '周远', date: '10 月 31 日', sections: ['输入与字段校验', '选中、焦点与禁用', '保存、撤销与完成反馈']},
  {id: 'motion', title: '动态节奏笔记', category: '动态', count: '8 组', author: '陈简', date: '10 月 29 日', sections: ['按下与轻回弹', '布局与连续转场', '系统动态偏好']},
];
const storageKey = 'foundation-process-library-v1';
type LibraryState = {bookmarks: string[]; completed: string[]};
function storedLibrary(): LibraryState {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    const valid = (list: unknown) => Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string' && resources.some(resource => resource.id === id)) : [];
    return {bookmarks: valid(value.bookmarks), completed: valid(value.completed)};
  } catch {return {bookmarks: [], completed: []};}
}

function Icon({name, className = ''}: {name: 'arrow' | 'check' | 'bookmark' | 'search' | 'close' | 'select' | 'grid' | 'chevron'; className?: string}) {
  const paths: Record<typeof name, ReactNode> = {
    arrow: <><path d="M4 12h15M13 6l6 6-6 6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z"/>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    select: <><rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></>,
    chevron: <path d="m9 5 7 7-7 7"/>,
  };
  return <svg className={'fp-icon '+className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function ResourceArt({kind}: {kind: string}) {
  if (kind === 'type') return <div className="fp-art-type"><span>字</span><i aria-hidden="true">Aa</i><div aria-hidden="true"><b/><b/><b/></div></div>;
  if (kind === 'space') return <div className="fp-art-space" aria-hidden="true"><i/><i/><i/><span/><span/><span/></div>;
  if (kind === 'state') return <div className="fp-art-state" aria-hidden="true"><span><Icon name="check"/></span><span><i/></span><span><i/></span><div><i/><i/><i/></div></div>;
  return <svg className="fp-art-motion" viewBox="0 0 420 210" fill="none" aria-hidden="true"><path className="fp-motion-track" d="M44 148C108 148 110 55 190 55S273 148 376 148"/><path className="fp-motion-curve" d="M44 148C108 148 110 55 190 55S273 148 376 148"/><circle cx="44" cy="148" r="7"/><circle cx="190" cy="55" r="13"/><circle cx="376" cy="148" r="7"/><path d="m180 55 7 7 13-14"/></svg>;
}

/** An isolated, code-generated composition. Import its stylesheet as raw text into the preview document. */
export function FoundationProcessCanvas({recipe, topic = '', guides = false, revision = 0}: {recipe: RecipeV2; topic?: FoundationTopic | ''; guides?: boolean; revision?: number}) {
  const {ref:gridRoot,grid,style:gridStyle}=useFoundationGrid(recipe);
  const tokens = resolveFoundation(recipe,'light',grid.width);
  const [stage, setStage] = useState<Stage>(() => topic ? topicStage[topic] : 'check');
  const [library, setLibrary] = useState(storedLibrary);
  const [filter, setFilter] = useState<'全部' | '收藏' | '完成'>('全部');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [opened, setOpened] = useState<string | null>(null);
  const [receipt, setReceipt] = useState(0);
  const resetReceipt = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const stageIndex = stages.findIndex(item => item.id === stage);
  useEffect(() => {if (topic) setStage(topicStage[topic]);}, [topic, revision]);
  useEffect(() => () => {if(resetReceipt.current)clearTimeout(resetReceipt.current);}, []);
 useStoredJson('localStorage',storageKey,library);
  const visible = resources.filter(resource => (filter !== '收藏' || library.bookmarks.includes(resource.id)) && (filter !== '完成' || library.completed.includes(resource.id)) && (resource.title + resource.category + resource.author).includes(query.trim()));
  const detail = resources.find(resource => resource.id === opened);
  const toggleSelected = (resourceId: string) => {
    setReceipt(0);
    setSelected(old => old.includes(resourceId) ? old.filter(value => value !== resourceId) : [...old, resourceId]);
  };
  const toggleBookmark = (resourceId: string) => setLibrary(old => ({...old, bookmarks: old.bookmarks.includes(resourceId) ? old.bookmarks.filter(value => value !== resourceId) : [...old.bookmarks, resourceId]}));
  const complete = (ids: string[]) => {
    setLibrary(old => ({...old, completed: [...new Set([...old.completed, ...ids])]}));
    setSelected([]); setReceipt(ids.length);
    if (resetReceipt.current) clearTimeout(resetReceipt.current);
    resetReceipt.current = setTimeout(() => setReceipt(0), 2000);
  };
  const rootStyle = {...foundationStyle(recipe,'light',grid.width),...gridStyle, '--fp-stage-index': stageIndex} as CSSProperties;
  return <div ref={gridRoot} className="foundation-process" data-media-ratio={tokens.layout.mediaRatio} data-rhythm={grid.rhythm>0} data-columns={grid.columns} data-stage={stage} data-guides={guides} data-grid={tokens.layout.grid} data-align={tokens.layout.alignment} data-boundary={tokens.shape.boundary} data-feedback={tokens.feedback} data-focus={tokens.focus} data-input={tokens.environment.input} data-navigation={tokens.control.navigation} data-disabled={tokens.control.disabled} data-reduced={tokens.reducedMotion} style={rootStyle}>
    <nav className="fp-process-bar" aria-label="成稿阶段">
      <div className="fp-stage-tabs" role="tablist" aria-label="设计过程">{stages.map((item, index) => <button type="button" role="tab" id={`${id}-stage-${item.id}`} aria-controls={`${id}-composition`} aria-selected={stage === item.id} tabIndex={stage === item.id ? 0 : -1} ref={element => {stageButtons.current[index] = element;}} key={item.id} onClick={() => setStage(item.id)} onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (index + 1) % stages.length : event.key === 'ArrowLeft' ? (index + stages.length - 1) % stages.length : event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1 : -1;
        if(next < 0)return;event.preventDefault();setStage(stages[next].id);stageButtons.current[next]?.focus();
      }}><span className="fp-stage-number" aria-hidden="true">{index < stageIndex ? <Icon name="check"/> : String(index + 1).padStart(2, '0')}</span><span>{item.label}</span></button>)}</div>
    </nav>
    <main className="fp-composition" id={`${id}-composition`} role="tabpanel" aria-labelledby={`${id}-stage-${stage}`}>
      <FoundationGridGuides columns={grid.columns} visible={guides}/>
      <header className="fp-library-header">
        <div className="fp-library-identity"><span className="fp-library-mark" aria-hidden="true"><Icon name="grid"/></span><span>研究室</span><span className="fp-library-divider" aria-hidden="true">/</span><span>资料</span></div>
        <div className="fp-title-row"><h1>设计资料库</h1><span className="fp-library-count">{resources.length} 份资料</span></div>
        {guides && <div className="fp-measure fp-measure-section" aria-label={'区块间距 '+tokens.spacing.section+' 像素'}><span>{tokens.spacing.section} px</span></div>}
      </header>
      <section className="fp-library" aria-label="资料目录">
        <div className="fp-library-tools">
          <div className="fp-filters" aria-label="筛选资料">{(['全部', '收藏', '完成'] as const).map(value => <button className="fp-filter" type="button" key={value} aria-pressed={filter === value} onClick={() => {setFilter(value);setOpened(null);}}>{value}{value !== '全部' && <span>{value === '收藏' ? library.bookmarks.length : library.completed.length}</span>}</button>)}</div>
          <label className="fp-search"><Icon name="search"/><input type="search" aria-label="搜索资料" placeholder="搜索资料" value={query} onChange={event => setQuery(event.target.value)}/>{query && <button type="button" onClick={() => setQuery('')} aria-label="清空搜索"><Icon name="close"/></button>}</label>
        </div>
        <div className="fp-selection-tools">
          <button type="button" className="fp-select-all" aria-pressed={visible.length > 0 && visible.every(resource => selected.includes(resource.id))} disabled={!visible.length} onClick={() => {setReceipt(0);setSelected(visible.every(resource => selected.includes(resource.id)) ? [] : visible.map(resource => resource.id));}}><Icon name="select"/>{selected.length ? '已选 '+selected.length+' 项' : '选择资料'}</button>
          <button type="button" className="fp-complete" data-result={receipt ? 'done' : 'idle'} aria-live="polite" disabled={!selected.length && !receipt} onClick={() => {if(selected.length)complete(selected);}}><Icon name={receipt ? 'check' : 'arrow'}/><span>{receipt ? '已完成 '+receipt+' 项' : '完成整理'}</span></button>
        </div>
        <div className="fp-resources">{visible.map((resource, index) => {
          const bookmarked = library.bookmarks.includes(resource.id), completed = library.completed.includes(resource.id), isSelected = selected.includes(resource.id);
          return <article className="fp-resource" key={resource.id} style={{'--fp-order': index} as CSSProperties}>
            <div className="fp-resource-art" data-art={resource.id}>
              <button type="button" className="fp-art-open" aria-label={'打开'+resource.title} aria-expanded={opened === resource.id} aria-controls={`${id}-detail`} onClick={() => setOpened(opened === resource.id ? null : resource.id)}><div className="fp-art-content"><ResourceArt kind={resource.id}/></div></button>
              <label className="fp-resource-select"><input type="checkbox" aria-label={'选择'+resource.title} checked={isSelected} onChange={() => toggleSelected(resource.id)}/><span aria-hidden="true">{isSelected && <Icon name="check"/>}</span></label>
              {completed && <span className="fp-resource-completed"><Icon name="check"/>已完成</span>}
              {guides && index === 0 && <span className="fp-radius-measure" aria-label={`外圆角 ${tokens.shape.outerRadius} 像素，内圆角 ${tokens.shape.radius} 像素`}>R {tokens.shape.outerRadius} / {tokens.shape.radius}</span>}
            </div>
            <div className="fp-resource-info">
              {guides && index === 0 && <div className="fp-measure fp-measure-inside" aria-label={'内容间距 '+tokens.spacing.group+' 像素'}><span>{tokens.spacing.group} px</span></div>}
              <button className="fp-resource-open" type="button" aria-expanded={opened === resource.id} onClick={() => setOpened(opened === resource.id ? null : resource.id)}><h2>{resource.title}</h2><span>{resource.category}<i aria-hidden="true">·</i>{resource.count}</span></button>
              <button className="fp-bookmark" type="button" aria-label={(bookmarked ? '取消收藏' : '收藏')+resource.title} title={bookmarked ? '取消收藏' : '收藏'} aria-pressed={bookmarked} onClick={() => toggleBookmark(resource.id)}><Icon name="bookmark"/></button>
            </div>
          </article>;
        })}</div>
        {!visible.length && <div className="fp-empty"><Icon name="search"/><h2>{query ? '没有匹配的资料' : filter === '收藏' ? '暂无收藏' : '暂无完成项'}</h2><button type="button" className="fp-complete" onClick={() => {setQuery('');setFilter('全部');}}>查看全部<Icon name="arrow"/></button></div>}
        {detail && <aside className="fp-detail" id={`${id}-detail`} aria-label={detail.title+'目录'}><div className="fp-detail-header"><h2>{detail.title}</h2><button className="fp-icon-button" type="button" aria-label="收起资料" onClick={() => setOpened(null)}><Icon name="close"/></button></div><div className="fp-detail-meta"><span>{detail.author}</span><span>{detail.date}</span><span>{detail.count}</span></div><ol>{detail.sections.map((section, index) => <li key={section}><span>{String(index + 1).padStart(2, '0')}</span>{section}</li>)}</ol><button type="button" className="fp-complete" data-result={library.completed.includes(detail.id) ? 'done' : 'idle'} onClick={() => library.completed.includes(detail.id) ? setLibrary(old => ({...old, completed: old.completed.filter(value => value !== detail.id)})) : complete([detail.id])}><Icon name="check"/>{library.completed.includes(detail.id) ? '已完成 · 撤销' : '标记完成'}</button></aside>}
      </section>
    </main>
  </div>;
}

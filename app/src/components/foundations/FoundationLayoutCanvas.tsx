import {useId, useState, type CSSProperties} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {resolveFoundation} from '../../data/foundations';
import {FoundationGridGuides, useFoundationGrid} from './FoundationGrid';

/** Local layout study using published grid guidance, not an upstream page template. */
export function FoundationLayoutCanvas({recipe, guides=false}: {recipe:RecipeV2; guides?:boolean}) {
  const {ref, grid, style}=useFoundationGrid(recipe);
  const tokens=resolveFoundation(recipe,'light',grid.width);
  const [active,setActive]=useState('轨道');
  const [expanded,setExpanded]=useState(false);
  const id=useId();
  const main=grid.split ? (recipe.foundations.grid==='editorial' ? grid.nav : recipe.foundations.grid==='12' ? Math.floor(grid.columns/2) : grid.main) : grid.columns;
  const aside=grid.columns-main;
  const styleVars={...style,'--proof-main':main,'--proof-aside':aside,'--proof-copy-start':grid.split?main+1:1} as CSSProperties;
  const notes:Record<string,{title:string;text:string}>={
    '轨道':{title:'共用内容起点',text:'页眉、主图、标题与正文沿同一组列轨排列。主内容跨列，辅助内容占据剩余列。列距在整个版心内保持一致。'},
    '留白':{title:'用间距表达关系',text:'图注贴近图像，段落之间保留连续性，独立章节扩大间隔。页面边距、列距和组件内距分别管理。'},
    '阅读':{title:'保留自然阅读顺序',text:'正文按当前行长排列。窄栏将内容顺序堆叠，标题、正文和操作保持完整。放大文字后，版式继续向下伸展。'},
  };
  const note=notes[active];
  return <div ref={ref} className="foundation-layout-host">
    <main className="foundation-layout" data-split={grid.split} data-guides={guides} data-alignment={recipe.foundations.alignment} style={styleVars}>
      <FoundationGridGuides columns={grid.columns} visible={guides}/>
      {guides&&<div className="fl-ruler" aria-label="实际网格尺寸">
        <div className="fl-measurements"><span>{grid.columns} 列</span><span>列宽 {Number(grid.columnWidth.toFixed(1))}</span><span>列距 {Number(grid.gutter.toFixed(1))}</span><span>边距 {Number(grid.margin.toFixed(1))}</span></div>
        <div className="fl-column-numbers" aria-hidden="true">{Array.from({length:grid.columns},(_,i)=><span key={i}>{String(i+1).padStart(2,'0')}</span>)}</div>
      </div>}
      <header className="fl-mast"><strong>版式研究</strong><span>网格 / 留白 / 阅读</span></header>
      <h1 className="fl-title">版式与秩序</h1>
      <div className="fl-intro"><p>标题、正文与操作沿共同列轨对齐。</p></div>
      <figure className="fl-figure">
        <svg className="fl-art" viewBox="0 0 600 400" role="img" aria-labelledby={id+'-art'} preserveAspectRatio="xMidYMid slice">
          <title id={id+'-art'}>由矩形、圆与平行线构成的版式研究图</title>
          <rect width="600" height="400" fill="var(--f-surface)"/>
          <path d="M0 308H600M0 332H600M0 356H600" stroke="var(--f-ink)" strokeOpacity=".12"/>
          <rect x="64" y="64" width="168" height="272" fill="var(--f-ink)"/>
          <circle cx="358" cy="194" r="130" fill="var(--f-accent)"/>
          <path d="M358 64V324M228 194H488" stroke="var(--f-background)" strokeWidth="2" strokeOpacity=".65"/>
          <path d="M502 64V336M522 64V336M542 64V336" stroke="var(--f-ink)" strokeWidth="2"/>
        </svg>
        <figcaption><span>几何构图</span><span>{tokens.layout.mediaRatio==='auto'?'3 : 2':tokens.layout.mediaRatio.replace('/', ' : ')}</span></figcaption>
      </figure>
      <aside className="fl-aside"><h2>从内容开始</h2><p>先确定内容顺序，再选择列数、跨度与留白。图片宽度跟随列轨，高度由所选比例决定。</p><dl><div><dt>版心</dt><dd>{Math.round(grid.innerWidth)} px</dd></div><div><dt>主栏</dt><dd>{main} 列</dd></div><div><dt>正文</dt><dd>{tokens.type.measure} {tokens.type.script==='latin'?'ch':'字'}</dd></div></dl></aside>
      <section className="fl-study" aria-label="版式细节">
        <div className="fl-tabs" aria-label="版式主题">{Object.keys(notes).map(value=><button type="button" key={value} aria-pressed={active===value} onClick={()=>setActive(value)}>{value}</button>)}</div>
        <div className="fl-study-copy"><h2>{note.title}</h2><p>{note.text}</p><button type="button" className="fl-expand" aria-expanded={expanded} aria-controls={id+'-detail'} onClick={()=>setExpanded(value=>!value)}>{expanded?'收起规则':'展开规则'}<span aria-hidden="true">{expanded?'−':'＋'}</span></button><div id={id+'-detail'} hidden={!expanded}><p>对齐、可读性与键盘顺序作为质量要求保留。列数、主次比例、图片比例和间距体系由当前处方确定。</p></div></div>
      </section>
      <footer className="fl-footer"><span>结构 → 文字 → 表面 → 状态</span><button type="button" onClick={()=>{const view=ref.current?.ownerDocument.defaultView;view?.scrollTo({top:0,behavior:tokens.reducedMotion||view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}}>返回页首<span aria-hidden="true">↑</span></button></footer>
    </main>
  </div>;
}

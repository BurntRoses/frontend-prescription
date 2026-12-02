import {useContext,useId,useRef,useState} from 'react';
import {BookmarkSimple,Check,FloppyDisk,NotePencil} from '@phosphor-icons/react';
import {collectionWorks} from '../../data/effect-collection';
import {Surface,SystemContext} from './SystemEffects';
import {SystemButton} from './SystemPrimitives';
import {IconHint} from '../studio/IconHint';

export function CatalogControls() {
  const {spec}=useContext(SystemContext)!;
  const work=collectionWorks[0];
  const [name,setName]=useState<string>(work.title);
  const [draft,setDraft]=useState(name);
  const [editing,setEditing]=useState(false);
  const [pinned,setPinned]=useState(false);
  const [reviewed,setReviewed]=useState(false);
  const inputId=useId();
  const editButton=useRef<HTMLButtonElement>(null);
  const {weight}=spec.rules.icons;
  function endEdit() {setEditing(false);requestAnimationFrame(()=>editButton.current?.focus());}
  return <article className="ds-rule-scene ds-control-record">
    <header><h1>馆藏校对</h1></header>
    <Surface className="ds-control-sheet">
      <figure><img src={work.image} alt={work.title}/></figure>
      <div className="ds-control-record-body">
        <div className="ds-control-record-top"><span>馆藏 {work.number}</span>
          <div className="ds-control-tools" role="group" aria-label="条目操作">
            <IconHint label={pinned?'取消收藏':'收藏条目'}><SystemButton variant="quiet" className="ds-tool-button" aria-label="收藏条目" aria-pressed={pinned} onClick={()=>setPinned(value=>!value)}><BookmarkSimple aria-hidden="true" weight={pinned?'fill':weight}/></SystemButton></IconHint>
            <IconHint label="编辑名称"><SystemButton ref={editButton} variant="quiet" className="ds-tool-button" aria-label="编辑名称" aria-expanded={editing} onClick={()=>{if(editing)endEdit();else{setDraft(name);setEditing(true);}}}><NotePencil aria-hidden="true"/></SystemButton></IconHint>
          </div>
        </div>
        {editing?<form onSubmit={event=>{event.preventDefault();if(draft.trim()){setName(draft.trim());endEdit();}}} onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();endEdit();}}}>
          <label className="ds-field" htmlFor={inputId}>作品名称<input autoFocus id={inputId} className="ds-input" required value={draft} onChange={event=>setDraft(event.target.value)}/></label>
          <div className="ds-sample-actions"><SystemButton type="submit" disabled={!draft.trim()}><FloppyDisk aria-hidden="true"/>保存名称</SystemButton><SystemButton variant="quiet" onClick={endEdit}>取消</SystemButton></div>
        </form>:<h2>{name}</h2>}
        <dl className="ds-sample-detail"><div><dt>年代</dt><dd>{work.period}</dd></div><div><dt>材质</dt><dd>{work.material}</dd></div><div><dt>尺寸</dt><dd>{work.dimensions}</dd></div></dl>
        <div className="ds-control-record-footer"><span role="status">{reviewed?'已校对':'待校对'}{pinned?' · 已收藏':''}</span><SystemButton className="ds-review-action" variant={reviewed?'secondary':'primary'} onClick={()=>setReviewed(value=>!value)}><Check aria-hidden="true"/>{reviewed?'撤销校对':'完成校对'}</SystemButton></div>
      </div>
    </Surface>
  </article>;
}

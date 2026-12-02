import {Disclosure} from '../studio/Disclosure';
import frameworkImplementations from '../../data/framework-runtime-adoptions.json';
import frameworkSources from '../../data/resource-source-manifest.json';
import {presetDesignBaseline} from '../../data/preset-design-baselines';
import {principleSources} from '../../data/design-principles';
import chartProvenance from '../../vendor/charts/provenance.json';
import tableProvenance from '../../vendor/tables/provenance.json';
import {artDirections,artReferences,artDirectionSources} from '../../data/art-directions';
import {copyReferences} from '../../data/copy-library';
import { useMemo, useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { resourceEntries, styleEntries } from '../../data/registry';
import { websitePresets, websitePresetFor } from '../../data/website-presets';
import { presetOriginFor } from '../../data/preset-origins';
import { foundationSources, foundationReferences } from '../../data/foundations';
import { websiteReferences } from '../../data/website-references';
import { referenceSites } from '../../data/catalog';
import { typographyResearch } from '../../data/typography';
import { curatedFor } from '../../data/curated';
import { SegmentedControl } from '../studio/SegmentedControl';
import { StudioSearch } from '../studio/StudioSearch';
import {visualPresets,visualPresetMatches} from '../../data/visual-presets';

const references=[...artReferences,...copyReferences,...foundationReferences,...websiteReferences.map(site=>({name:site.name,url:site.url})),...typographyResearch.sources.map(source=>({name:({
    'css-font-loading':'CSS 字体加载', 'css-font-matching':'CSS 字体匹配', 'apple-fonts':'macOS 字体目录', 'windows-font-rights':'Windows 字体许可',
  } as Record<string,string>)[source.id]??source.id,url:source.url})),...referenceSites].filter((site,index,items)=>items.findIndex(item=>item.url===site.url)===index);

export default function SourceInfoPanel({selectedIds}:{selectedIds:readonly string[]}) {
  const [scope, setScope] = useState<'all' | 'selected' | 'presets' | 'references'>('all');
  const [query, setQuery] = useState('');
  const entries = useMemo(() => resourceEntries.filter(source =>
    !artDirectionSources.some(art=>art.id===source.id) && !principleSources.some(guide=>guide.id===source.id) &&
    (scope !== 'selected' || selectedIds.includes(source.id)) &&
    `${source.name} ${source.role}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [selectedIds, scope, query]);
  const tokenEntries=foundationSources.filter(source=>source.name.toLowerCase().includes(query.trim().toLowerCase()));

  return <div className="source-info-embedded">
        <SegmentedControl className="source-info-tabs" label="信息分类" value={scope} onChange={setScope} options={[{id:'all',label:'全部资源'},{id:'selected',label:'处方资源'},{id:'presets',label:'预设来源'},{id:'references',label:'设计参考'}]}/>
        {scope !== 'references' && <StudioSearch className="source-info-search" label="查找来源" value={query} onChange={setQuery}/>}
        <div className="source-info-list">
          {scope!=='references'&&principleSources.filter(source=>(scope!=='selected'||selectedIds.includes(source.id))&&[source.id,source.adoption].join(' ').toLowerCase().includes(query.toLowerCase())).map(source=><section className="source-info-entry" key={source.id}><div><h3>{source.id==='anti-slop'?'Anti-Slop':'Huashu Design'}</h3><span>{source.license} · 设计规范</span></div><nav><a href={source.repository+'/tree/'+source.commit} target="_blank" rel="noreferrer">版本 {source.commit.slice(0,8)}<ArrowUpRight size={14}/></a></nav><div className="source-preset-capabilities">{source.adoption}</div></section>)}
          {scope === 'presets' && artDirections.filter(entry=>[entry.name,...entry.keywords].join(' ').toLowerCase().includes(query.toLowerCase())).map(entry=><section className="source-info-entry source-preset-origin" key={entry.id}><div><h3>{entry.name}</h3><span>设计研究与本地组合</span></div><div className="source-preset-capabilities">{entry.layout}</div>{entry.references.map(reference=><nav key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.name}<ArrowUpRight size={14}/></a></nav>)}</section>)}
          {scope !== 'references' && artDirectionSources.filter(entry=>(scope!=='selected'||selectedIds.includes(entry.id))&&[entry.name,entry.adopted].join(' ').toLowerCase().includes(query.toLowerCase())).map(source=><section className="source-info-entry" key={'art-'+source.id}><div><h3>{source.name}</h3><span>{source.license} · 源码适配</span></div><nav><a href={source.repository+'/tree/'+source.commit} target="_blank" rel="noreferrer">原稿 {source.commit.slice(0,8)}<ArrowUpRight size={14}/></a></nav><div className="source-preset-capabilities">{source.adopted}</div><div className="source-preset-changes">{source.changes.join(' · ')}</div></section>)}
          {scope === 'presets' && websitePresets.filter(entry=>`${entry.name} ${entry.project}`.toLowerCase().includes(query.toLowerCase())).map(entry=><section className="source-info-entry source-preset-origin" key={entry.id}><div><h3>{entry.name}</h3><span>{entry.license} · {entry.project} · 完整项目</span></div><nav><a href={entry.repository+'/tree/'+entry.commit+'/'+entry.originalPath} target="_blank" rel="noreferrer">原稿 {entry.commit.slice(0,8)}<ArrowUpRight size={14}/></a></nav><div className="source-preset-capabilities">{entry.capabilities.join(' · ')}</div></section>)}
          {scope === 'presets' ? styleEntries.filter(entry=>`${entry.name} ${entry.english} ${presetOriginFor(entry.id).project}`.toLowerCase().includes(query.toLowerCase())).map(entry=>{const origin=presetOriginFor(entry.id);return <section className="source-info-entry source-preset-origin" key={entry.id}><div><h3>{entry.name}</h3><span>{origin.label} · {origin.project}</span></div>{origin.commit&&<nav><a href={origin.repository+'/tree/'+origin.commit+'/'+origin.originalPath} target="_blank" rel="noreferrer">原稿 {origin.commit.slice(0,8)}<ArrowUpRight size={14}/></a></nav>}<div className="source-preset-capabilities">{origin.adopted.join(' · ')}</div>{origin.changes.length>0&&<div className="source-preset-changes">{origin.changes.join(' · ')}</div>}<Disclosure title={presetDesignBaseline(entry.id).name}>{(['layout','type','input','motion'] as const).map(key=><p key={key}>{presetDesignBaseline(entry.id)[key]}</p>)}</Disclosure></section>}) : scope === 'references' ? references.map(site => <a className="source-info-reference" href={site.url} key={site.url} target="_blank" rel="noreferrer"><span>{site.name}</span><ArrowUpRight size={16}/></a>) : entries.map(source => <section className="source-info-entry" key={source.id}>
            <div><h3>{source.name}</h3><span>{source.license} · {source.status}</span></div>
            <nav aria-label={source.name+'来源链接'}><a href={source.url} target="_blank" rel="noreferrer">{source.url.includes('github.com') ? '仓库' : source.url.includes('license') ? '许可' : '文档'}<ArrowUpRight size={14}/></a>{source.repository && source.repository !== source.url && <a href={source.repository} target="_blank" rel="noreferrer">仓库<ArrowUpRight size={14}/></a>}</nav>
            {frameworkImplementations.filter(entry=>entry.id===source.id).map(entry=><Disclosure key={'runtime-'+entry.id} title={'运行接入 · '+entry.version}><div className="source-preset-capabilities">{entry.adoption}</div><div className="source-preset-changes">{entry.runtime}</div></Disclosure>)}
            {frameworkSources.filter(entry=>entry.id===source.id).map(entry=><Disclosure key={'framework-'+entry.id} title={'参考原稿 · '+entry.commit.slice(0,8)}><div className="source-preset-capabilities">{entry.adoption}</div><nav><a href={entry.repository+'/tree/'+entry.commit} target="_blank" rel="noreferrer">固定版本<ArrowUpRight size={14}/></a><span>{entry.files.length-1} 个原稿文件 · {entry.license}</span></nav>{entry.files.filter(file=>file.originalPath!==entry.licenseFile).map(file=><nav key={file.localPath}><a href={file.url} target="_blank" rel="noreferrer">{file.originalPath.split('/').at(-1)}<ArrowUpRight size={14}/></a></nav>)}</Disclosure>)}
            {chartProvenance.sources.filter(entry=>entry.id===source.id).map(entry=><Disclosure key={'charts-'+entry.id} title={'交互图表 · '+(entry.id==='recharts'?chartProvenance.version:entry.ref.slice(0,8))}><div className="source-preset-capabilities">{chartProvenance.composition}</div><nav>{entry.files.filter(file=>file.originalPath.endsWith('.tsx')).map(file=><a href={file.url} key={file.localPath} target="_blank" rel="noreferrer">{file.originalPath.split('/').at(-1)}<ArrowUpRight size={14}/></a>)}</nav></Disclosure>)}
            {tableProvenance.sources.filter(entry=>entry.id===source.id).map(entry=><Disclosure key={entry.id} title={'数据表格 · '+entry.version}><div className="source-preset-capabilities">{tableProvenance.composition}</div><nav>{entry.files.filter(file=>'url' in file&&file.url&&file.originalPath?.endsWith('.tsx')).map(file=><a href={'url' in file?file.url:undefined} key={file.localPath} target="_blank" rel="noreferrer">{file.originalPath?.split('/').at(-1)}<ArrowUpRight size={14}/></a>)}</nav></Disclosure>)}
            {websitePresetFor(source.id)?<div className="source-info-provenance"><a href={websitePresetFor(source.id)!.repository+'/tree/'+websitePresetFor(source.id)!.commit} target="_blank" rel="noreferrer">版本 {websitePresetFor(source.id)!.commit.slice(0,10)}<ArrowUpRight size={14}/></a><span>完整项目</span></div>:curatedFor(source.id)&&<div className="source-info-provenance"><a href={source.repository+'/tree/'+curatedFor(source.id)!.commit} target="_blank" rel="noreferrer">版本 {curatedFor(source.id)!.commit.slice(0,10)}<ArrowUpRight size={14}/></a><span>{curatedFor(source.id)!.files.length} 个收录文件{curatedFor(source.id)!.archived?' · 仓库已归档':''}</span></div>}
          </section>)}
          {scope==='presets'&&visualPresets.filter(entry=>visualPresetMatches(entry,query)).map(entry=><section className="source-info-entry source-preset-origin" key={entry.id}><div><h3>{entry.name}</h3><span>{({'upstream-preset':'官方参数预设','upstream-source':'源码移植','adapted-composition':'本地派生组合'} as Record<string,string>)[entry.source.kind]} · {entry.source.license}</span></div><nav><a href={entry.source.repository} target="_blank" rel="noreferrer">仓库<ArrowUpRight size={14}/></a>{entry.source.version&&<span>{entry.source.version.length>16?entry.source.version.slice(0,8):entry.source.version}</span>}</nav>{entry.source.originalName&&<div className="source-preset-capabilities">{entry.source.originalName}</div>}<div className="source-preset-changes">{entry.source.paths.join(' · ')}</div></section>)}
          {scope !== 'references' && scope !== 'presets' && tokenEntries.map(source=><section className="source-info-entry" key={source.name}><div><h3>{source.name} {source.version}</h3><span>{source.license}</span></div><nav><span>采用令牌</span><a href={source.repository.url.replace('git+','').replace(/\.git$/,'')} target="_blank" rel="noreferrer">仓库<ArrowUpRight size={14}/></a></nav></section>)}
          {scope !== 'references' && (scope==='presets'?!artDirections.some(entry=>[entry.name,...entry.keywords].join(' ').toLowerCase().includes(query.toLowerCase()))&&!websitePresets.some(entry=>`${entry.name} ${entry.project}`.toLowerCase().includes(query.toLowerCase()))&&!styleEntries.some(entry=>`${entry.name} ${entry.english} ${presetOriginFor(entry.id).project}`.toLowerCase().includes(query.toLowerCase()))&&!visualPresets.some(entry=>visualPresetMatches(entry,query)):!entries.length&&!tokenEntries.length) && <div className="source-info-empty">{scope === 'selected' && !query ? '尚未加入资源' : '没有匹配的来源'}</div>}
        </div>
      </div>;
}

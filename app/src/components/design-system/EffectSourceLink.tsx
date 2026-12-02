import { ArrowUpRight } from '@phosphor-icons/react';
import { effectSourceName } from '../../data/effect-preview';
import { resourceRoute, studioHash } from '../../data/studio';
import './effect-source-link.css';

export function EffectSourceLink({id, repository, originalName}: {id: string; repository: string; originalName?: string}) {
  const label = effectSourceName(id);
  // Independent preview windows keep their viewer route when opening source material.
  const external = id === 'svg-filter' || new URLSearchParams(window.location.search).has('previewWindow');
  const href = external ? repository : studioHash(resourceRoute('sources', id));
  return <a className="effect-source-link" href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}
    aria-label={'查看来源 ' + label} title={originalName ? `${label} · ${originalName}` : label}>
    {label}<ArrowUpRight size={13} aria-hidden="true"/>
  </a>;
}

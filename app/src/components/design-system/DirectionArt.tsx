import type {CSSProperties} from 'react';
import {Artboard, fitComposition} from './Artboard';

/** The product finish follows the selection in the purchase panel. */
export function DirectionArt({finish = '石墨'}: {finish?: string}) {
  const ink = finish === '月白' ? '#bec3c6' : finish === '沙岩' ? '#a89079' : 'var(--ds-ink)';
  return <Artboard className="ds-direction-object" label={'便携音响，' + finish} style={{'--object-ink': ink} as CSSProperties}>
    {size => <span className="ds-art-composition" style={fitComposition(size, 260, 300)}><span className="ds-object-shadow"/><span className="ds-object-body" data-art-subject="product"><span/></span></span>}
  </Artboard>;
}

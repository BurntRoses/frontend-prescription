import { ArrowRight, Check, Eye } from '@phosphor-icons/react';
import './catalog-status.css';

export function catalogStatusText(included: boolean, previewing: boolean) {
  if (included) return previewing ? '已选用，正在预览' : '已选用';
  return previewing ? '正在预览，尚未选用' : '尚未选用';
}

/** Preview and inclusion are independent. Both marks share a slot reserved at every state. */
export function CatalogStatus({included, previewing, showArrow = true}: {
  included: boolean; previewing: boolean; showArrow?: boolean;
}) {
  const status = included ? 'included' : previewing ? 'previewing' : 'available';
  return <span className="catalog-status-icons" data-status={status} aria-hidden="true">
    {previewing && <Eye data-mark="viewing" size={14}/>}
    {included && <Check data-mark="included" size={14} weight="bold"/>}
    {!included && !previewing && showArrow && <ArrowRight size={14}/>}
  </span>;
}

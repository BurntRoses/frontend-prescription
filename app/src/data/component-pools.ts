import type {AtlasItem} from './atlas';
import {componentDesigns} from './component-designs';
import {componentRole,componentPoolKey} from './component-role';
export {componentRole,componentPoolKey,componentLanguage} from './component-role';
export type ComponentPool={id:string;label:string;items:AtlasItem[]};
export function componentPools(items:readonly AtlasItem[]):ComponentPool[]{
 const pools=new Map<string,ComponentPool>();
 for(const item of items){const id=componentPoolKey(item);let pool=pools.get(id);if(!pool){pool={id,label:componentRole(item),items:[]};pools.set(id,pool);}pool.items.push(item);}
 return [...pools.values()];
}
export function alternativesFor(item:AtlasItem){return componentDesigns.filter(candidate=>componentPoolKey(candidate)===componentPoolKey(item));}

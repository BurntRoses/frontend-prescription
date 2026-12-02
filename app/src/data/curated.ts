import records from './curated-resources.json';
export type CuratedResource = {id:string;name:string;repository:string;website:string;license:string;commit:string;category:string;capabilities:string[];files:{path:string;originalPath:string;url:string}[];integration:'source-archive';notes:string;archived?:boolean;licensePath:string;provenancePath:string};
export const curatedResources=records as CuratedResource[];
export const curatedFor=(id:string)=>curatedResources.find(resource=>resource.id===id);

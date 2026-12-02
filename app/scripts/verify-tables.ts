import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {assetsConfig,releasesConfig,invoicesConfig} from '../src/components/atlas/tables/config';
import {normalizeTableDraft,projectTable,selectTableRows,commitTableRows,tableCsv,resolveTableParameters} from '../src/components/atlas/tables/model';
import {initialRecipe} from '../src/data/catalog';
import {atlasItemFor} from '../src/data/atlas';
import {saveComponent} from '../src/data/component-designs';
import {componentProjectFiles} from '../src/data/component-export';

for(const config of [assetsConfig,releasesConfig,invoicesConfig]){
 for(const row of config.seed)assert(config.isRow(row),config.id+': '+row.id);
 assert.equal(new Set(config.seed.map(row=>row.id)).size,config.seed.length);
}
const draft=normalizeTableDraft(null,assetsConfig),initial=projectTable(draft,assetsConfig);
assert.equal(initial.rows.length,6);assert.equal(initial.pageCount,3);
let selected=selectTableRows([],initial.pageIds,true);
const nextPage=projectTable({...draft,page:1},assetsConfig);
selected=selectTableRows(selected,nextPage.pageIds,true);assert.equal(selected.length,12);
selected=selectTableRows(selected,nextPage.pageIds,false);assert.deepEqual(selected,initial.pageIds);
const narrow=projectTable({...draft,page:50,filters:{kind:['文档']}},assetsConfig);assert.equal(narrow.page,0);assert(narrow.rows.every(row=>row.kind==='文档'));
const noMatch=projectTable({...draft,page:50,query:'不存在的素材'},assetsConfig);assert.equal(noMatch.page,0);assert.equal(noMatch.total,0);
const size=projectTable({...draft,sort:{key:'size',direction:'asc'},pageSize:24},assetsConfig).rows;assert(size.every((row,i)=>i===0||row.size>=size[i-1].size));
const archived=commitTableRows({...draft,selected:initial.pageIds},draft.rows.map(row=>initial.pageIds.includes(row.id)?{...row,status:'已归档'}:row),'归档',assetsConfig);
assert.equal(archived.undo?.rows[0].status,'已入库');assert.equal(archived.rows[0].status,'已归档');assert.deepEqual(archived.undo?.selected,initial.pageIds);
const damaged=normalizeTableDraft({rows:[{id:'bad'}],page:-4,pageSize:7,selected:['ghost'],sort:{key:'bogus',direction:'up'},filters:{kind:['无效','影像']}},assetsConfig);assert.equal(damaged.rows.length,18);assert.equal(damaged.page,0);assert.equal(damaged.pageSize,6);assert.deepEqual(damaged.selected,[]);assert.deepEqual(damaged.filters.kind,['影像']);assert.deepEqual(damaged.sort,assetsConfig.sort);
const invoice=normalizeTableDraft(null,invoicesConfig),paid=invoice.rows.find(row=>row.status==='已收款')!,unpaid=invoice.rows.find(row=>row.status!=='已收款')!;
const received=commitTableRows({...invoice,selected:[unpaid.id]},invoice.rows.map(row=>row.id===unpaid.id?{...row,status:'已收款'}:row),'收款',invoicesConfig);
assert.equal(received.selected.length,0);assert.equal(received.undo?.selected[0],unpaid.id);assert.equal(normalizeTableDraft({...invoice,selected:[paid.id,unpaid.id]},invoicesConfig).selected.length,1);
const amounts=projectTable({...invoice,sort:{key:'amount',direction:'desc'},pageSize:24},invoicesConfig).rows;assert(amounts.every((row,i)=>i===0||row.amount<=amounts[i-1].amount));
assert(!invoicesConfig.isRow({...unpaid,amount:unpaid.amount+1}));
assert.equal(resolveTableParameters({selection:'single'}).selection,'single');assert.equal(resolveTableParameters({selection:'none'}).selection,'none');assert.equal(resolveTableParameters({density:'bad'}).density,'compact');
const csv=tableCsv(['内容'],[['甲,"乙"\n丙'],['=SUM(A1)']]);assert(csv.startsWith('\uFEFF'));assert(csv.includes('"甲,""乙""\n丙"'));assert(csv.includes('"\'=SUM(A1)"'));
const provenance=JSON.parse(await readFile('src/vendor/tables/provenance.json','utf8'));
for(const source of provenance.sources)for(const file of source.files){const bytes=await readFile(file.localPath);assert.equal(createHash('sha256').update(bytes).digest('hex'),file.sha256);if(file.blob)assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),file.blob);}
for(const id of ['mantine','antd','mui']){
 const item=atlasItemFor(id+'/table')!;assert(item);
 const files=componentProjectFiles(saveComponent({...initialRecipe,components:[]},item,'filled','default','original',{density:'comfortable',selection:'single',columns:'extended'}));
 const pkg=JSON.parse(files['package.json']);assert(pkg.dependencies[{'mantine':'@mantine/core','antd':'antd','mui':'@mui/material'}[id]!]);
 for(const [other,pkgName]of [['mantine','@mantine/core'],['antd','antd'],['mui','@mui/material']])if(other!==id)assert(!pkg.dependencies[pkgName]);
 assert(files['src/components/SelectedComponents.tsx'].includes('<TableProject'));
 assert(files['src/components/atlas/tables/useTableModel.ts']);assert(files['src/styles/table-lab.css']);
 const adopted=JSON.parse(files['src/vendor/tables/provenance.json']);assert.equal(adopted.sources.length,1);assert.equal(adopted.sources[0].id,id);
 for(const file of adopted.sources[0].files)assert(files[file.localPath],file.localPath);
 assert.match(files['src/vendor/tables/'+id+'/LICENSE'],/MIT License/i);
 for(const [path,code]of Object.entries(files)){const target='.verify/tables/'+id+'/'+path;await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});await writeFile(target,code);}
}
console.log('PASS: three native table workflows, cross-page selection, filters, numeric sorting, undo, CSV, damaged drafts, exact upstream hashes and isolated editable exports.');

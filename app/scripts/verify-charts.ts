import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chartDefinitions,chartKinds} from '../src/components/atlas/charts/data';
import {normalizeChartDraft,projectChart,commitChartRow,validChartRows,chartCsv} from '../src/components/atlas/charts/model';
import {initialRecipe} from '../src/data/catalog';
import {atlasItemFor} from '../src/data/atlas';
import {saveComponent} from '../src/data/component-designs';
import {componentProjectFiles} from '../src/data/component-export';

assert.deepEqual(chartKinds.map(kind=>chartDefinitions[kind].seed.length),[91,39,20,4]);
for(const kind of chartKinds){
 const draft=normalizeChartDraft(null,kind);assert(validChartRows(draft.rows,kind));
 const bad=normalizeChartDraft({rows:[{id:'missing'}],hidden:chartDefinitions[kind].series.map(series=>series.id),start:-100,end:Infinity,selected:'missing'},kind);
 assert.equal(bad.rows.length,draft.rows.length);assert(projectChart(kind,bad).series.length>0);assert.equal(bad.selected,null);
 const first=draft.rows[0],series=chartDefinitions[kind].series[0];
 const next=commitChartRow(draft,{...first,values:{...first.values,[series.id]:first.values[series.id]+1}},kind);
 assert.equal(next.undo,draft.rows);assert.equal(next.rows[0].values[series.id],first.values[series.id]+1);
 assert.equal(commitChartRow(draft,{...first,values:{...first.values,[series.id]:NaN}},kind),draft);
 assert.equal(commitChartRow(draft,{...first,id:'unknown'},kind),draft);
 assert(!validChartRows(draft.rows.map((row,index)=>index===1?{...row,label:first.label}:row),kind));
 const csv=chartCsv(kind,{...draft,selected:first.id});assert(csv.startsWith('\uFEFF'));assert.equal(csv.split('\r\n').length,2);
}
const area=normalizeChartDraft(null,'area');assert.equal(projectChart('area',{...area,period:7}).rows.length,7);assert.equal(projectChart('area',{...area,period:30}).rows.length,30);
const line=normalizeChartDraft(null,'line');assert.equal(projectChart('line',{...line,start:12,end:4}).rows.length,9);
const bar=normalizeChartDraft(null,'bar');assert(bar.rows.some(row=>row.values.uv<0));assert.equal(projectChart('bar',bar).rows.length,12);
const ranked=projectChart('pie',{...normalizeChartDraft(null,'pie'),order:'value'}).rows;assert(ranked.every((row,index)=>!index||row.values.value<=ranked[index-1].values.value));
const escaped=chartCsv('bar',{...bar,rows:bar.rows.map((row,index)=>index?row:{...row,label:'=SUM(A1)'})});assert(escaped.includes('"\t=SUM(A1)"'));
const provenance=JSON.parse(await readFile('src/vendor/charts/provenance.json','utf8'));
for(const source of provenance.sources)for(const file of source.files){const bytes=await readFile(file.localPath);assert.equal(createHash('sha256').update(bytes).digest('hex'),file.sha256);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),file.blob);}
for(const kind of chartKinds){
 const item=atlasItemFor('recharts/'+chartDefinitions[kind].name.toLowerCase())!;
 const files=componentProjectFiles(saveComponent({...initialRecipe,components:[]},item,'default','default','original',{palette:'ink'}));
 const pkg=JSON.parse(files['package.json']);assert.equal(pkg.dependencies.recharts,'3.10.1');
 for(const dependency of ['@xyflow/react','@tiptap/react','@codemirror/view','@mantine/core','antd','@mui/material'])assert(!pkg.dependencies[dependency],dependency);
 assert(files['src/components/SelectedComponents.tsx'].includes('charts/ChartProject'));assert(files['src/components/SelectedComponents.tsx'].includes('data-system={true}'));
 for(const path of ['ChartDemo.tsx','ChartPlots.tsx','ChartControls.tsx','ChartEditor.tsx','useChartDraft.ts','model.ts','data.ts'])assert(files['src/components/atlas/charts/'+path],path);
 assert(files['src/styles/chart-lab.css']);assert(!files['src/components/atlas/collections/NodeSample.tsx']);
 for(const source of provenance.sources)for(const file of source.files)assert(files[file.localPath]);
 if(kind==='area')for(const [path,code]of Object.entries(files)){const target='.verify/charts/'+path;await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});await writeFile(target,code);}
}
console.log('PASS: four chart data paths, period and range projection, validation, undo, CSV, fixed source hashes and isolated editable chart exports.');

import {Tabs,TabsList,TabsTrigger,TabsContent} from '../../upstream/shadcn/ui/tabs';
import {Accordion,AccordionItem,AccordionTrigger,AccordionContent} from '../../upstream/shadcn/ui/accordion';
import {sections} from '../control-examples/model';
import type {SpecimenProps} from '../types';
import type {RegistrySample} from './model';
export default function Navigation({model,name,parameters}:SpecimenProps&{model:RegistrySample}){
 const {options}=model;
 const thumbnail=!!parameters?.thumbnail,nav=thumbnail?sections.slice(0,2):sections;
 let node;
 switch(name){
 case 'Tabs':node=<Tabs defaultValue="design"><TabsList>{nav.map(o=><TabsTrigger key={o.id} value={o.id}>{thumbnail?o.label.slice(0,2):o.label}</TabsTrigger>)}</TabsList>{!parameters?.thumbnail&&sections.map(o=><TabsContent key={o.id} value={o.id}><h3 className="mt-4 mb-3 font-semibold">{o.title}</h3><ul className="grid gap-2">{o.rows.map(row=><li key={row}>{row}</li>)}</ul></TabsContent>)}</Tabs>;break;
 case 'Accordion':node=<Accordion type="single" collapsible className="w-full">{(thumbnail?options.slice(0,1):options).map(o=><AccordionItem value={o.id} key={o.id}><AccordionTrigger>{o.label}</AccordionTrigger><AccordionContent>设计资产与项目进展</AccordionContent></AccordionItem>)}</Accordion>;break;
 default:node=null;
 }
 return node;
}

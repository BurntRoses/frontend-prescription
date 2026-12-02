import {useId} from 'react';
import {ChoiceGroup} from '../studio/ChoiceGroup';
export function RuleChoices({label,value,options,onChange}:{label:string;value:string;options:readonly {id:string;label:string}[];onChange:(value:string)=>void}){
 return <ChoiceGroup className="rule-choices" label={label} value={value} options={options} onChange={onChange}/>;
}
export function RuleRange({label,ariaLabel,value,onChange,min=0,max=100,step=1}:{label:string;ariaLabel?:string;value:number;onChange:(value:number)=>void;min?:number;max?:number;step?:number}){
 const id=useId();return <div className="rule-range"><label htmlFor={id}>{label}</label><input id={id} aria-label={ariaLabel??label} type="range" min={min} max={max} step={step} value={value} onChange={event=>onChange(Number(event.target.value))}/><output htmlFor={id}>{value}</output></div>;
}

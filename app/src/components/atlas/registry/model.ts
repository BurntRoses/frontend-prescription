import {useId,useState} from 'react';
import {useProgressJob} from '../control-examples/model';
const options=[{id:'overview',label:'概览'},{id:'activity',label:'动态'},{id:'settings',label:'设置'}];
export function useRegistrySample(reduced=false){
 const uid=useId(),[checked,setChecked]=useState(true),[value,setValue]=useState('overview');
 const job=useProgressJob(reduced);
 return {uid,checked,setChecked,value,setValue,job,options};
}
export type RegistrySample=ReturnType<typeof useRegistrySample>;

import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormHelperText from '@mui/material/FormHelperText';
import {styled} from '@mui/material/styles';
import type {ShippingAddress} from '../model';
const FormGrid=styled(Grid)(()=>({display:'flex',flexDirection:'column'}));
const fields:{id:keyof ShippingAddress;label:string;span:number;autoComplete:string;required?:boolean}[]=[
 {id:'firstName',label:'名字',span:6,autoComplete:'given-name',required:true},
 {id:'lastName',label:'姓氏',span:6,autoComplete:'family-name',required:true},
 {id:'address1',label:'收货地址',span:12,autoComplete:'shipping address-line1',required:true},
 {id:'address2',label:'楼栋与房间',span:12,autoComplete:'shipping address-line2'},
 {id:'city',label:'城市',span:6,autoComplete:'address-level2',required:true},
 {id:'state',label:'省份',span:6,autoComplete:'address-level1',required:true},
 {id:'zip',label:'邮政编码',span:6,autoComplete:'shipping postal-code',required:true},
 {id:'country',label:'国家或地区',span:6,autoComplete:'shipping country-name',required:true},
];
export default function AddressForm({value,onChange,errors}:{value:ShippingAddress;onChange:(value:ShippingAddress)=>void;errors:Partial<Record<keyof ShippingAddress,string>>}){
 return <Grid container spacing={3}>{fields.map(field=><FormGrid size={{xs:field.span===12?12:6}} key={field.id}><FormLabel htmlFor={'shipping-'+field.id} required={field.required}>{field.label}</FormLabel><OutlinedInput id={'shipping-'+field.id} name={field.id} value={value[field.id]} onChange={event=>onChange({...value,[field.id]:event.target.value})} autoComplete={field.autoComplete} required={field.required} size="small" error={!!errors[field.id]} aria-describedby={errors[field.id]?'shipping-'+field.id+'-error':undefined}/>{errors[field.id]&&<FormHelperText id={'shipping-'+field.id+'-error'} error>{errors[field.id]}</FormHelperText>}</FormGrid>)}</Grid>;
}

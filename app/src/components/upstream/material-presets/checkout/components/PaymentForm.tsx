import Box from '@mui/material/Box';
import MuiCard from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {styled} from '@mui/material/styles';
import {AccountBalanceRounded, CreditCardRounded, SimCardRounded} from '../../icons';
import type {PaymentDetails} from '../model';
const Card = styled(MuiCard)<{ selected?: boolean }>(({ theme }) => ({
  border: '1px solid',
  borderColor: (theme.vars || theme).palette.divider,
  width: '100%',
  '&:hover': {
    background:
      'linear-gradient(to bottom right, hsla(210, 100%, 97%, 0.5) 25%, hsla(210, 100%, 90%, 0.3) 100%)',
    borderColor: 'primary.light',
    boxShadow: '0px 2px 8px hsla(0, 0%, 0%, 0.1)',
    ...theme.applyStyles('dark', {
      background:
        'linear-gradient(to right bottom, hsla(210, 100%, 12%, 0.2) 25%, hsla(210, 100%, 16%, 0.2) 100%)',
      borderColor: 'primary.dark',
      boxShadow: '0px 1px 8px hsla(210, 100%, 25%, 0.5) ',
    }),
  },
  [theme.breakpoints.up('md')]: {
    flexGrow: 1,
    maxWidth: `calc(50% - ${theme.spacing(1)})`,
  },
  variants: [
    {
      props: ({ selected }) => selected,
      style: {
        borderColor: (theme.vars || theme).palette.primary.light,
        ...theme.applyStyles('dark', {
          borderColor: (theme.vars || theme).palette.primary.dark,
        }),
      },
    },
  ],
}));

const PaymentContainer = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  width: '100%',
  height: 375,
  padding: theme.spacing(3),
  borderRadius: `calc(${theme.shape.borderRadius}px + 4px)`,
  border: '1px solid ',
  borderColor: (theme.vars || theme).palette.divider,
  background:
    'linear-gradient(to bottom right, hsla(220, 35%, 97%, 0.3) 25%, hsla(220, 20%, 88%, 0.3) 100%)',
  boxShadow: '0px 4px 8px hsla(210, 0%, 0%, 0.05)',
  [theme.breakpoints.up('xs')]: {
    height: 300,
  },
  [theme.breakpoints.up('sm')]: {
    height: 350,
  },
  ...theme.applyStyles('dark', {
    background:
      'linear-gradient(to right bottom, hsla(220, 30%, 6%, 0.2) 25%, hsla(220, 20%, 25%, 0.2) 100%)',
    boxShadow: '0px 4px 8px hsl(220, 35%, 0%)',
  }),
}));

const FormGrid = styled('div')(() => ({
  display: 'flex',
  flexDirection: 'column',
}));

export default function PaymentForm({value,onChange,errors}:{value:PaymentDetails;onChange:(value:PaymentDetails)=>void;errors:Partial<Record<keyof PaymentDetails,string>>}){
 const field=(key:keyof PaymentDetails,label:string,placeholder:string)=> <FormControl fullWidth><FormLabel htmlFor={'payment-'+key}>{label}</FormLabel><OutlinedInput id={'payment-'+key} value={value[key]} placeholder={placeholder} size="small" error={!!errors[key]} type={key==='cvv'?'password':'text'} autoComplete={key==='cardNumber'?'cc-number':key==='holder'?'cc-name':key==='expiry'?'cc-exp':'cc-csc'} onChange={event=>{let input=event.target.value;if(key==='cardNumber')input=input.replace(/\D/g,'').slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');if(key==='expiry')input=input.replace(/\D/g,'').slice(0,4).replace(/(\d{2})(?=\d)/,'$1/');if(key==='cvv')input=input.replace(/\D/g,'').slice(0,4);onChange({...value,[key]:input});}} aria-describedby={errors[key]?'payment-'+key+'-error':undefined}/>{errors[key]&&<FormHelperText id={'payment-'+key+'-error'} error>{errors[key]}</FormHelperText>}</FormControl>;
 return <Stack spacing={3}><Stack direction={{xs:'column',sm:'row'}} spacing={2} role="radiogroup" aria-label="付款方式">{([{id:'card',label:'信用卡',Icon:CreditCardRounded},{id:'bank',label:'银行转账',Icon:AccountBalanceRounded}] as const).map(option=><Card key={option.id} selected={value.method===option.id}><CardActionArea role="radio" aria-checked={value.method===option.id} onClick={()=>onChange({...value,method:option.id})}><CardContent sx={{display:'flex',alignItems:'center',gap:1}}><option.Icon color={value.method===option.id?'primary':'disabled'} fontSize="small"/><Typography sx={{fontWeight:500}}>{option.label}</Typography></CardContent></CardActionArea></Card>)}</Stack>{value.method==='card'?<><PaymentContainer><Box sx={{display:'flex',justifyContent:'space-between'}}><Typography variant="subtitle2">信用卡</Typography><CreditCardRounded color="action"/></Box><SimCardRounded sx={{fontSize:48,transform:'rotate(90deg)',color:'text.secondary'}}/><FormGrid>{field('cardNumber','卡号','0000 0000 0000 0000')}</FormGrid><Stack direction="row" spacing={2}>{field('expiry','有效期','MM/YY')}{field('cvv','安全码','CVV')}</Stack></PaymentContainer>{field('holder','持卡人姓名','姓名')}</>:<MuiCard variant="outlined"><CardContent><Typography variant="h6" gutterBottom>银行转账</Typography><Typography>付款状态：待付款</Typography><Typography sx={{mt:1}}>核对订单后提交。</Typography></CardContent></MuiCard>}</Stack>;
}

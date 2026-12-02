import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type {ShippingAddress,PaymentDetails} from '../model';
import {subtotal,shipping,total} from '../model';
export default function Review({address,payment}:{address:ShippingAddress;payment:PaymentDetails}){
 return <Stack spacing={2}><List disablePadding>{[{name:'商品金额',amount:subtotal},{name:'配送费用',amount:shipping},{name:'合计',amount:total}].map(row=><ListItem sx={{py:1,px:0}} key={row.name}><ListItemText primary={row.name}/><Typography sx={{fontWeight:row.name==='合计'?700:400}}>{row.amount}</Typography></ListItem>)}</List><Divider/><Stack direction="column" divider={<Divider flexItem/>} spacing={2} sx={{my:2}}><div><Typography variant="subtitle2" gutterBottom>收货信息</Typography><Typography gutterBottom>{address.lastName}{address.firstName}</Typography><Typography color="text.secondary">{[address.country,address.state,address.city,address.address1,address.address2,address.zip].filter(Boolean).join(' ')}</Typography></div><div><Typography variant="subtitle2" gutterBottom>付款信息</Typography><Typography>{payment.method==='bank'?'银行转账':payment.holder+' · 尾号 '+payment.cardNumber.replace(/\s/g,'').slice(-4)}</Typography></div></Stack></Stack>;
}

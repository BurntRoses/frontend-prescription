import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import {checkoutProducts} from '../model';
export default function Info({totalPrice}:{totalPrice:string}){
 return <><Typography variant="subtitle2" color="text.secondary">订单总额</Typography><Typography variant="h4" gutterBottom sx={{fontVariantNumeric:'tabular-nums'}}>{totalPrice}</Typography><List disablePadding>{checkoutProducts.map(product=><ListItem key={product.name} sx={{py:1,px:0}}><ListItemText sx={{mr:2}} primary={product.name} secondary={product.desc}/><Typography variant="body1" sx={{fontWeight:'medium',whiteSpace:'nowrap'}}>{product.price}</Typography></ListItem>)}</List></>;
}

import {lazy,Suspense,useMemo} from 'react';
import {ThemeProvider,createTheme} from '@mui/material';
import {zhCN} from '@mui/material/locale';
import {useMaterialSample} from './material/model';
import type {SpecimenProps} from './types';
const Table=lazy(()=>import('./tables/MaterialTable'));
const Actions=lazy(()=>import('./material/Actions'));
const Fields=lazy(()=>import('./material/Fields'));
const Selection=lazy(()=>import('./material/Selection'));
const Navigation=lazy(()=>import('./material/Navigation'));
const Display=lazy(()=>import('./material/Display'));
const Overlays=lazy(()=>import('./material/Overlays'));
const Feedback=lazy(()=>import('./material/Feedback'));
const contentByName={
 "Button":Actions,
 "Button Group":Actions,
 "Floating Action Button":Actions,
 "Text Field":Fields,
 "Autocomplete":Fields,
 "Select":Fields,
 "Checkbox":Selection,
 "Radio Group":Selection,
 "Rating":Selection,
 "Slider":Selection,
 "Switch":Selection,
 "Toggle Button":Selection,
 "List":Navigation,
 "Menu":Navigation,
 "Transfer List":Navigation,
 "Table":Table,
 "Accordion":Navigation,
 "App Bar":Navigation,
 "Bottom Navigation":Navigation,
 "Breadcrumbs":Navigation,
 "Link":Navigation,
 "Pagination":Navigation,
 "Speed Dial":Navigation,
 "Stepper":Navigation,
 "Tabs":Navigation,
 "Avatar":Display,
 "Badge":Display,
 "Chip":Display,
 "Typography":Display,
 "Card":Display,
 "Paper":Display,
 "Divider":Display,
 "Tooltip":Overlays,
 "Dialog":Overlays,
 "Drawer":Overlays,
 "Backdrop":Overlays,
 "Alert":Feedback,
 "Progress":Feedback,
 "Skeleton":Feedback,
 "Snackbar":Feedback,
} as const;

/** Keep the original provider and state while loading only the required sample pool. */
export default function MaterialSpecimen(props:SpecimenProps){
 const {name,design}=props;
 const model=useMaterialSample(),{root}=model;
 const theme=useMemo(()=>createTheme({components:{MuiFormHelperText:{styleOverrides:{root:{fontSize:14,lineHeight:1.5}}},MuiPopover:{defaultProps:{container:()=>root.current}},MuiPopper:{defaultProps:{container:()=>root.current}},MuiModal:{defaultProps:{container:()=>root.current}}},palette:{primary:{main:design?.accent??'#1976d2',...(design?{contrastText:design.foreground}:{})}},shape:{borderRadius:design?.radius??4},typography:{fontFamily:design?.font??'-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',button:{textTransform:'none'}}},zhCN),[design?.accent,design?.foreground,design?.radius,design?.font]);
 const Content=contentByName[name as keyof typeof contentByName];
 const node=Content?<Content {...props} variant={props.variant??(name==='Text Field'?'outline':'filled')} model={model}/>:null;
 return <ThemeProvider theme={theme}><div className="native-specimen material-specimen" ref={root}><Suspense fallback={null}>{node}</Suspense></div></ThemeProvider>;
}

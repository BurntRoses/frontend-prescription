import {lazy,Suspense,useMemo} from 'react';
import {ConfigProvider,Form} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {fields,useAntSample} from './ant/model';
import type {SpecimenProps} from './types';
const Table=lazy(()=>import('./tables/AntTable'));
const Actions=lazy(()=>import('./ant/Actions'));
const Fields=lazy(()=>import('./ant/Fields'));
const Selection=lazy(()=>import('./ant/Selection'));
const Navigation=lazy(()=>import('./ant/Navigation'));
const Display=lazy(()=>import('./ant/Display'));
const Overlays=lazy(()=>import('./ant/Overlays'));
const Feedback=lazy(()=>import('./ant/Feedback'));
const contentByName={
 'Button':Actions,
 'FloatButton':Actions,
 'Input':Fields,
 'InputNumber':Fields,
 'Mentions':Fields,
 'AutoComplete':Fields,
 'Select':Fields,
 'Cascader':Fields,
 'TreeSelect':Fields,
 'DatePicker':Fields,
 'TimePicker':Fields,
 'Upload':Fields,
 'ColorPicker':Fields,
 'Checkbox':Selection,
 'Radio':Selection,
 'Segmented':Selection,
 'Switch':Selection,
 'Slider':Selection,
 'Rate':Selection,
 'Transfer':Selection,
 'Table':Table,
 'Tree':Navigation,
 'Tabs':Navigation,
 'Menu':Navigation,
 'Dropdown':Navigation,
 'Pagination':Navigation,
 'Steps':Navigation,
 'Collapse':Navigation,
 'Splitter':Navigation,
 'Typography':Display,
 'Avatar':Display,
 'Badge':Display,
 'Calendar':Display,
 'Card':Display,
 'Descriptions':Display,
 'Empty':Display,
 'QRCode':Display,
 'Statistic':Display,
 'Tag':Display,
 'Timeline':Display,
 'Watermark':Display,
 'Divider':Display,
 'Tooltip':Overlays,
 'Popover':Overlays,
 'Popconfirm':Overlays,
 'Modal':Overlays,
 'Drawer':Overlays,
 'Message':Feedback,
 'Notification':Feedback,
 'Alert':Feedback,
 'Progress':Feedback,
 'Result':Feedback,
 'Skeleton':Feedback,
 'Spin':Feedback,
} as const;

/** The source library loads only the pool used by the current sample. */
export default function AntSpecimen(props:SpecimenProps){
 const {name,design,invalid}=props;
 const model=useAntSample(props),{root,fieldId,context,noticeContext}=model;
 const theme=useMemo(()=>({token:{colorPrimary:design?.accent??'#1677ff',...(design?{borderRadius:design.radius,colorTextLightSolid:design.foreground}:{}),fontFamily:design?.font??'-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'}}),[design?.accent,design?.foreground,design?.radius,design?.font]);
 const Content=contentByName[name as keyof typeof contentByName];
 let node=Content?<Content {...props} variant={props.variant??'filled'} model={model}/>:null;
 const field=fields[name];
 if(field)node=<Form.Item label={field.label} htmlFor={fieldId} layout="vertical" validateStatus={invalid?'error':undefined} help={invalid?<span id={fieldId+'-error'}>{field.error}</span>:undefined} style={{width:'100%',marginBottom:0}}>{node}</Form.Item>;
 return <ConfigProvider locale={zhCN} button={{autoInsertSpace:false}} getPopupContainer={trigger=>trigger?.closest('.native-specimen') as HTMLElement??root.current??document.body} theme={theme}><div className="native-specimen ant-specimen" ref={root}>{context}{noticeContext}<Suspense fallback={null}>{node}</Suspense></div></ConfigProvider>;
}

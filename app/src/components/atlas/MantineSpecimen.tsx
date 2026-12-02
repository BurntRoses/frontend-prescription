import {lazy,Suspense,useId,useMemo} from 'react';
import {MantineProvider,rgba,darken,type MantineThemeOverride} from '@mantine/core';
import '@mantine/core/styles.css';
import {useMantineSample} from './mantine/model';
import type {SpecimenProps} from './types';
const Table=lazy(()=>import('./tables/MantineTable'));
const Actions=lazy(()=>import('./mantine/Actions'));
const Fields=lazy(()=>import('./mantine/Fields'));
const Selection=lazy(()=>import('./mantine/Selection'));
const Navigation=lazy(()=>import('./mantine/Navigation'));
const Display=lazy(()=>import('./mantine/Display'));
const Overlays=lazy(()=>import('./mantine/Overlays'));
const Feedback=lazy(()=>import('./mantine/Feedback'));
const contentByName={
 "Button":Actions,
 "CloseButton":Actions,
 "ActionIcon":Actions,
 "CopyButton":Actions,
 "TextInput":Fields,
 "Input":Fields,
 "Textarea":Fields,
 "JsonInput":Fields,
 "NumberInput":Fields,
 "PasswordInput":Fields,
 "PinInput":Fields,
 "Select":Fields,
 "Autocomplete":Fields,
 "MultiSelect":Fields,
 "TagsInput":Fields,
 "FileInput":Fields,
 "Fieldset":Fields,
 "Checkbox":Selection,
 "Chip":Selection,
 "Radio":Selection,
 "Switch":Selection,
 "Slider":Selection,
 "RangeSlider":Selection,
 "Rating":Selection,
 "ColorPicker":Selection,
 "ColorInput":Selection,
 "SegmentedControl":Selection,
 "ColorSwatch":Selection,
 "ThemeIcon":Selection,
 "Tabs":Navigation,
 "Accordion":Navigation,
 "Table":Table,
 "Breadcrumbs":Navigation,
 "Anchor":Navigation,
 "Pagination":Navigation,
 "Stepper":Navigation,
 "NavLink":Navigation,
 "ScrollArea":Navigation,
 "Badge":Display,
 "Pill":Display,
 "Indicator":Display,
 "Avatar":Display,
 "Card":Display,
 "Paper":Display,
 "EmptyState":Display,
 "Timeline":Display,
 "Blockquote":Display,
 "Code":Display,
 "Kbd":Display,
 "Typography":Display,
 "Text":Display,
 "Title":Display,
 "Highlight":Display,
 "Mark":Display,
 "Spoiler":Display,
 "Divider":Display,
 "List":Display,
 "Tooltip":Overlays,
 "Popover":Overlays,
 "HoverCard":Overlays,
 "Menu":Overlays,
 "Modal":Overlays,
 "Drawer":Overlays,
 "Progress":Feedback,
 "RingProgress":Feedback,
 "SemiCircleProgress":Feedback,
 "Skeleton":Feedback,
 "Loader":Feedback,
 "Alert":Feedback,
 "Notification":Feedback,
} as const;

/** Keep the original provider and state while loading only the required sample pool. */
export default function MantineSpecimen(props:SpecimenProps){
 const {name,design}=props;
 const scope=useId().replace(/:/g,'');
 const model=useMantineSample(props);
 const theme=useMemo<MantineThemeOverride>(()=>({components:{InputWrapper:{styles:{error:{fontSize:14,lineHeight:1.5}}},Popover:{defaultProps:{withinPortal:false}},Menu:{defaultProps:{withinPortal:false}},Tooltip:{defaultProps:{withinPortal:false}},Select:{defaultProps:{comboboxProps:{withinPortal:false}}},MultiSelect:{defaultProps:{comboboxProps:{withinPortal:false}}},Autocomplete:{defaultProps:{comboboxProps:{withinPortal:false}}},TagsInput:{defaultProps:{comboboxProps:{withinPortal:false}}},Modal:{defaultProps:{withinPortal:false}},Drawer:{defaultProps:{withinPortal:false}}},...(design?{autoContrast:true,primaryColor:'prescription',colors:{prescription:[rgba(design.accent,.04),rgba(design.accent,.1),rgba(design.accent,.14),rgba(design.accent,.22),rgba(design.accent,.4),rgba(design.accent,.72),design.accent,darken(design.accent,.1),darken(design.accent,.16),darken(design.accent,.22)]},defaultRadius:design.radius}:{primaryColor:'blue'}),fontFamily:design?.font??'-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'}),[design?.accent,design?.radius,design?.font]);
 const Content=contentByName[name as keyof typeof contentByName];
 const node=Content?<Content {...props} variant={props.variant??'filled'} model={model}/>:null;
 return <MantineProvider cssVariablesSelector={'[data-mantine-scope="'+scope+'"]'} theme={theme} forceColorScheme="light"><div className="native-specimen mantine-specimen" data-mantine-scope={scope} data-mantine-color-scheme="light"><Suspense fallback={null}>{node}</Suspense></div></MantineProvider>;
}

import { useMemo, useState, type ReactNode } from 'react';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import CssBaseline from '@mui/material/CssBaseline';
import type { ThemeOptions } from '@mui/material/styles';
import AppTheme from './shared-theme/AppTheme';
import { usePreset } from '../../presets/PresetPrimitives';
import { resolveFoundation } from '../../../data/foundations';

export default function MaterialFrame({children}:{children:ReactNode}){
 const [root,setRoot]=useState<HTMLDivElement|null>(null);
 const context=usePreset();
 const cache=useMemo(()=>root?createCache({key:'material-preset',container:root.ownerDocument.head,prepend:true}):null,[root]);
 const tokens=context.recipe?resolveFoundation(context.recipe,context.systemMode):null;
 const override=new Set(context.recipe?.overrides??[]);
 const components=useMemo(()=>({
  MuiModal:{defaultProps:{container:()=>root?.ownerDocument.body??null}},
  MuiPopover:{defaultProps:{container:()=>root?.ownerDocument.body??null}},
  MuiPopper:{defaultProps:{container:()=>root?.ownerDocument.body??null}},
  MuiTypography:{styleOverrides:{root:{...(tokens&&override.has('foundations.fontFamily')?{fontFamily:tokens.font}:{})}}},
 }),[root,tokens?.font,context.recipe?.overrides]);
 const themeOverride=useMemo<ThemeOptions>(()=>tokens?{
  typography:{...(override.has('foundations.fontFamily')?{fontFamily:tokens.font}:{}),...(override.has('foundations.typeScale')?{fontSize:tokens.type.body}:{}),...(override.has('foundations.lineHeight')?{body1:{lineHeight:tokens.type.lineHeight},body2:{lineHeight:tokens.type.lineHeight}}:{})},
  ...(['visual.density','foundations.spacingSystem'].some(axis=>override.has(axis))?{spacing:8*tokens.spacing.group/24}:{}),
  ...(override.has('visual.geometry')?{shape:{borderRadius:tokens.shape.radius}}:{}),
  ...(['visual.palette','foundations.colorMode','foundations.contrast'].some(axis=>override.has(axis))?{colorSchemes:{[tokens.mode]:{palette:{primary:{main:tokens.colors.accent,contrastText:tokens.colors.onAccent},background:{default:tokens.colors.background,paper:tokens.colors.surface},text:{primary:tokens.colors.ink,secondary:tokens.colors.muted},divider:tokens.colors.line}}}}:{}),
 }:{},[context.recipe, tokens?.font, tokens?.shape.radius, tokens?.colors.accent, tokens?.colors.onAccent, tokens?.colors.background, tokens?.colors.surface, tokens?.colors.ink, tokens?.colors.muted, tokens?.colors.line]);
 return <div ref={setRoot} className="native-specimen material-preset" style={{minHeight:'100vh',width:'100%'}}>{cache&&<CacheProvider value={cache}><AppTheme themeComponents={components} themeOverride={themeOverride} documentNode={root?.ownerDocument} colorMode={tokens&&override.has('foundations.colorMode')?tokens.mode:undefined}><CssBaseline enableColorScheme/>{children}</AppTheme></CacheProvider>}</div>;
}

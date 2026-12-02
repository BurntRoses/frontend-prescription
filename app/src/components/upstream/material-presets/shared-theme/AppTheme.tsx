import * as React from 'react';
import { ThemeProvider, createTheme, useColorScheme } from '@mui/material/styles';
import type { ThemeOptions } from '@mui/material/styles';
import { inputsCustomizations } from './customizations/inputs';
import { dataDisplayCustomizations } from './customizations/dataDisplay';
import { feedbackCustomizations } from './customizations/feedback';
import { navigationCustomizations } from './customizations/navigation';
import { surfacesCustomizations } from './customizations/surfaces';
import { colorSchemes, typography, shadows, shape } from './themePrimitives';

interface AppThemeProps {
  children: React.ReactNode;
  /**
   * This is for the docs site. You can ignore it or remove it.
   */
  disableCustomTheme?: boolean;
  themeComponents?: ThemeOptions['components'];
  themeOverride?: ThemeOptions;
  documentNode?: Document;
  colorMode?: 'light'|'dark';
}

function AppliedColorMode({mode}:{mode?:'light'|'dark'}){
 const {setMode}=useColorScheme();
 React.useEffect(()=>{setMode(mode??'light');},[mode,setMode]);
 return null;
}

export default function AppTheme(props: AppThemeProps) {
  const { children, disableCustomTheme, themeComponents, themeOverride, documentNode, colorMode } = props;
  const theme = React.useMemo(() => {
    const scheme=(mode:'light'|'dark')=>{
      const override=themeOverride?.colorSchemes?.[mode];
      return typeof override==='object'?{...colorSchemes[mode],...override,palette:{...colorSchemes[mode].palette,...override.palette}}:colorSchemes[mode];
    };
    return disableCustomTheme
      ? {}
      : createTheme({
          // For more details about CSS variables configuration, see https://mui.com/material-ui/customization/css-theme-variables/configuration/
          cssVariables: {
            colorSchemeSelector: 'data-mui-color-scheme',
            cssVarPrefix: 'template',
          },
          shadows,
          ...themeOverride,
          colorSchemes: {light:scheme('light'),dark:scheme('dark')},
          typography: { ...typography, ...themeOverride?.typography },
          shape: { ...shape, ...themeOverride?.shape },
          components: {
            ...inputsCustomizations,
            ...dataDisplayCustomizations,
            ...feedbackCustomizations,
            ...navigationCustomizations,
            ...surfacesCustomizations,
            ...themeComponents,
          },
        });
  }, [disableCustomTheme, themeComponents, themeOverride]);
  if (disableCustomTheme) {
    return <React.Fragment>{children}</React.Fragment>;
  }
  return (
    <ThemeProvider theme={theme} defaultMode="light" documentNode={documentNode} storageWindow={documentNode?.defaultView} modeStorageKey="prescription-material-mode" {...{colorSchemeNode:documentNode?.documentElement}} disableTransitionOnChange>
      <AppliedColorMode mode={colorMode}/>{children}
    </ThemeProvider>
  );
}

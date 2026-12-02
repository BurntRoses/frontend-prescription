/** Runtime entrypoints and export ownership belong to the same preset record. */
export const applicationPresets = {
 'upstream-tasks': {file:'src/components/upstream/shadcn/tasks/page.tsx',name:'TasksPreset',family:'shadcn',vendor:['shadcn-tasks','shadcn-shared']},
 'upstream-dashboard': {file:'src/components/upstream/shadcn/dashboard/page.tsx',name:'DashboardPreset',family:'shadcn',vendor:['shadcn-dashboard','shadcn-shared']},
 'mantine-team': {file:'src/components/upstream/mantine-presets/TeamPreset.tsx',name:'TeamPreset',family:'mantine',vendor:['mantine-presets']},
 'mantine-contact': {file:'src/components/upstream/mantine-presets/ContactPreset.tsx',name:'ContactPreset',family:'mantine',vendor:['mantine-presets']},
 'material-checkout': {file:'src/components/upstream/material-presets/CheckoutPreset.tsx',name:'CheckoutPreset',family:'material',vendor:['material-presets']},
 'material-signin': {file:'src/components/upstream/material-presets/SignInPreset.tsx',name:'SignInPreset',family:'material',vendor:['material-presets']},
 "material-editorial":{"file": "src/components/upstream/expanded-presets/BlogPreset.tsx", "name": "BlogPreset", "family": "material", "vendor": ["expanded-presets", "material-presets"]},
 "material-marketing":{"file": "src/components/upstream/expanded-presets/MarketingPreset.tsx", "name": "MarketingPreset", "family": "material", "vendor": ["expanded-presets", "material-presets"]},
} as const;
export type ApplicationPresetId=keyof typeof applicationPresets;
export const applicationPresetFor=(id:string)=>applicationPresets[id as ApplicationPresetId];

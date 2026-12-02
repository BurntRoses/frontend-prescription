import {lazy} from 'react';
export const presetRenderers = {
 'upstream-tasks':lazy(()=>import('../upstream/shadcn/tasks/page')),
 'upstream-dashboard':lazy(()=>import('../upstream/shadcn/dashboard/page')),
 'mantine-team':lazy(()=>import('../upstream/mantine-presets/TeamPreset')),
 'mantine-contact':lazy(()=>import('../upstream/mantine-presets/ContactPreset')),
 'material-checkout':lazy(()=>import('../upstream/material-presets/CheckoutPreset')),
 'material-signin':lazy(()=>import('../upstream/material-presets/SignInPreset')),
 "material-editorial":lazy(()=>import('../upstream/expanded-presets/BlogPreset')),
 "material-marketing":lazy(()=>import('../upstream/expanded-presets/MarketingPreset')),
};

import { usePreset } from '../../../presets/PresetPrimitives';

/** All source-adapted layers stay inside the same iframe and theme as their trigger. */
export function useUpstreamPortal() { return usePreset().portal ?? undefined; }
export function useUpstreamWindow() { return usePreset().portal?.ownerDocument.defaultView ?? window; }
export function useTheme() { return { theme: 'light' as const }; }

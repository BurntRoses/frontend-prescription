import index from '../component-index.json';
import runtimeIndex from '../component-live.json';
import runtimeNames from '../component-runtime.json';
import sourceManifest from '../resource-source-manifest.json';
import metadata from '../package-metadata.json';
import { createAtlasItems, type AtlasItem } from '../atlas-model';
import { componentRole } from '../component-role';
import { specimenAdapter } from '../specimen-adapters';
import { curatedFor } from '../curated';
import { frameworksById } from './index';
import { classifyCapability, type CapabilityBinding } from './classify';

export type AdoptionStatus = 'runtime-library' | 'runtime-source' | 'source-archive' | 'reference';
export const adoptionLabels: Record<AdoptionStatus, string> = {
  'runtime-library': '运行依赖',
  'runtime-source': '源码接入',
  'source-archive': '源码收录',
  reference: '文档索引',
};
export type FrameworkAsset = {
  id: string;
  name: string;
  source: string;
  family: AtlasItem['family'];
  frameworkIds: string[];
  capabilityKey: string;
  capability: string;
  role: CapabilityBinding['role'];
  parentId?: string;
  status: AdoptionStatus;
  version: string | null;
  license: string;
  url: string;
  files: string[];
  runtime?: string;
};

const liveById = new Map(createAtlasItems(runtimeIndex, runtimeNames).map((item) => [item.id, item]));
const sourcePackages: Record<string, string> = {
  'radix-themes': '@radix-ui/themes',
  daisyui: 'daisyui',
  'react-aria': 'react-aria-components',
  phosphor: '@phosphor-icons/react',
  motion: 'motion',
  fflate: 'fflate',
  mantine: '@mantine/core',
  antd: 'antd',
  mui: '@mui/material',
  fluid: '@fluid-ds/components',
  tanstack: '@tanstack/react-table',
  codemirror: '@codemirror/view',
  tiptap: '@tiptap/react',
  xyflow: '@xyflow/react',
  r3f: '@react-three/fiber',
  drei: '@react-three/drei',
  three: 'three',
  gsap: 'gsap',
  recharts: 'recharts',
  visx: '@visx/shape',
  lenis: 'lenis',
  ogl: 'ogl',
  cobe: 'cobe',
  tabler: '@tabler/icons-react',
  lucide: 'lucide-react',
  remix: '@remixicon/react',
  'paper-shaders': '@paper-design/shaders-react',
};
const runtimePaths: Record<string, string> = {
  upstream: 'atlas/UpstreamSpecimen',
  registry: 'atlas/RegistrySpecimen',
  fluid: 'atlas/FluidSpecimen',
  mantine: 'atlas/MantineSpecimen',
  ant: 'atlas/AntSpecimen',
  material: 'atlas/MaterialSpecimen',
  optical: 'materials/OpticalPlayground',
  glass: 'materials/GlassSpecimen',
  spatial: 'materials/SpatialPlayground',
  collection: 'atlas/CollectionSpecimen',
  scroll: 'atlas/scroll/ScrollPlayground',
  icons: 'atlas/icons/IconPlayground',
  themes: 'atlas/ThemesSpecimen',
  daisy: 'atlas/DaisySpecimen',
};

/** Match the capability, then keep the original implementation as an alternative. */
export function itemFrameworkIds(item: AtlasItem): string[] { return classifyCapability(item).frameworkIds; }

export const frameworkAssets: FrameworkAsset[] = createAtlasItems(index, runtimeNames).map((item) => {
  const live = liveById.get(item.id),
    adapter = live ? specimenAdapter(live) : null;
  const archive = curatedFor(item.source),
    installed = metadata.find((record) => record.name === sourcePackages[item.source]);
  const capability = classifyCapability(item), ids = capability.frameworkIds;
  return {
    id: item.id,
    name: item.name,
    source: item.source,
    family: item.family,
    frameworkIds: ids,
    capabilityKey: ids[0] + (capability.variant ? ':' + capability.variant : ''),
    capability: capability.label ?? frameworksById.get(ids[0])?.label ?? componentRole(item),
    role: capability.role,
    ...(capability.parentId ? { parentId: capability.parentId } : {}),
    status: adapter
      ? adapter.kind === 'upstream-source'
        ? 'runtime-source'
        : 'runtime-library'
      : item.localSource
        ? 'source-archive'
        : 'reference',
    version: adapter && installed ? installed.version : (archive?.commit ?? null),
    license: item.license,
    url: item.url,
    files: [item.localSource ? 'public/' + item.localSource : '', item.sourcePath ?? ''].filter(Boolean),
    ...(adapter ? { runtime: 'src/components/' + runtimePaths[adapter.id] + '.tsx' } : {}),
  };
});

export const assetsByFramework = new Map(
  [...frameworksById.keys()].map((id) => [
    id,
    frameworkAssets.filter((asset) => asset.frameworkIds.includes(id)),
  ]),
);
export const assetsById = new Map(frameworkAssets.map((asset) => [asset.id, asset]));

export const archivedFrameworkSources = sourceManifest;
export const alternativeGroups = [...new Set(frameworkAssets.filter(asset => asset.role !== 'support').map((asset) => asset.capabilityKey))].map(
  (key) => {
    const entries = frameworkAssets.filter((asset) => asset.capabilityKey === key && asset.role !== 'support');
    return {
      id: key,
      label: entries[0].capability,
      frameworks: [...new Set(entries.flatMap(asset => asset.frameworkIds))],
      alternatives: entries.map((asset) => asset.id),
    };
  },
);

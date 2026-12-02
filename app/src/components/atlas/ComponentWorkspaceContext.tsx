import { createContext, useContext, useMemo, type ReactNode } from 'react';
export type ComponentSelection={token:number;id:string;variant:string;parameters:Record<string,string|number|boolean>};

type ComponentWorkspace = {
  activeId: string | null;
  variant?: string;
  selection?:ComponentSelection;
  inspect: (id: string, reveal?: boolean, variant?: string,parameters?:Record<string,string|number|boolean>) => void;
  noteVariant: (variant:string) => void;
  exit: () => void;
  showPreviewPane?: (trigger: HTMLButtonElement) => void;
};
const ComponentWorkspaceContext = createContext<ComponentWorkspace | null>(null);
const ComponentDirectoryContext = createContext<Pick<ComponentWorkspace,'activeId'|'inspect'> | null>(null);
const ComponentInspectorContext = createContext<ComponentWorkspace['inspect'] | null>(null);

/** The catalogue observes the active item; only the preview observes its variant and parameters. */
export function ComponentWorkspaceProvider({value,children}:{value:ComponentWorkspace;children:ReactNode}) {
  const directory = useMemo(() => ({activeId:value.activeId,inspect:value.inspect}), [value.activeId,value.inspect]);
  return <ComponentWorkspaceContext.Provider value={value}>
    <ComponentDirectoryContext.Provider value={directory}>
      <ComponentInspectorContext.Provider value={value.inspect}>{children}</ComponentInspectorContext.Provider>
    </ComponentDirectoryContext.Provider>
  </ComponentWorkspaceContext.Provider>;
}

export function useComponentDirectory() {
  const directory = useContext(ComponentDirectoryContext);
  if (!directory) throw new Error('ComponentWorkspaceProvider is required');
  return directory;
}

export function useComponentInspector() {
  const inspect = useContext(ComponentInspectorContext);
  if (!inspect) throw new Error('ComponentWorkspaceProvider is required');
  return inspect;
}

export function useComponentWorkspace() {
  const workspace = useContext(ComponentWorkspaceContext);
  if (!workspace) throw new Error('ComponentWorkspaceContext is required');
  return workspace;
}

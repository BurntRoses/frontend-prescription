import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSessionDraft } from '../../hooks/useSessionDraft';
import { foundationTopics, type FoundationScene, type FoundationTopic } from '../../data/foundations';
export const initialFoundationDraft={topic:'environment' as FoundationTopic|'',scene:'process' as FoundationScene,follow:false,guides:false,revision:0};
export type FoundationDraft=typeof initialFoundationDraft;
export const FoundationWorkspaceContext=createContext({draft:initialFoundationDraft,selectTopic:(_topic:FoundationTopic|'')=>{},selectScene:(_scene:FoundationScene)=>{},toggleFollow:()=>{},toggleGuides:()=>{}});
const FoundationNavigationContext=createContext({topic:initialFoundationDraft.topic,selectTopic:(_topic:FoundationTopic|'')=>{}});
export function FoundationWorkspaceProvider({children}:{children:ReactNode}){
 const [draft,setDraft]=useSessionDraft('prescription-foundations-workspace-v4',initialFoundationDraft);
 const actions=useMemo(()=>({
  selectTopic:(topic:FoundationTopic|'')=>setDraft(d=>({...d,topic,revision:d.revision+1,scene:topic&&d.follow?foundationTopics.find(t=>t.id===topic)!.scene:d.scene})),
  selectScene:(scene:FoundationScene)=>setDraft(d=>({...d,scene,follow:false})),
  toggleFollow:()=>setDraft(d=>({...d,follow:!d.follow,scene:!d.follow&&d.topic?foundationTopics.find(t=>t.id===d.topic)!.scene:d.scene})),
  toggleGuides:()=>setDraft(d=>({...d,guides:!d.guides})),
 }),[setDraft]);
 const value=useMemo(()=>({draft,...actions}),[draft,actions]);
 const navigation=useMemo(()=>({topic:draft.topic,selectTopic:actions.selectTopic}),[draft.topic,actions]);
 return <FoundationWorkspaceContext.Provider value={value}><FoundationNavigationContext.Provider value={navigation}>{children}</FoundationNavigationContext.Provider></FoundationWorkspaceContext.Provider>;
}
export const useFoundationWorkspace=()=>useContext(FoundationWorkspaceContext);
export const useFoundationNavigation=()=>useContext(FoundationNavigationContext);

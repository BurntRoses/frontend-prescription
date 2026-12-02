import {directoryDestination, resourceRoute, type StudioRoute} from '../../data/studio';
import {SegmentedControl} from './SegmentedControl';
import type {Navigate} from './StudioNavigation';

const catalogViews = [
  {id: 'types', label: '按类型', route: resourceRoute('types', 'action')},
  {id: 'libraries', label: '按组件库', route: resourceRoute('libraries')},
  {id: 'icons', label: '图标', route: resourceRoute('icons')},
];
export function WorkspaceViews({route, navigate}: {route: StudioRoute; navigate: Navigate}) {
  const destination = directoryDestination(route);
  if (destination !== 'catalog') return null;
  return <SegmentedControl className="workspace-views workspace-views-catalog" label="组件浏览方式" options={catalogViews} value={route.section==='assets'?'types':route.section}
    onChange={id=>{const view=catalogViews.find(item=>item.id===id);if(view)navigate(view.route);}}/>;
}

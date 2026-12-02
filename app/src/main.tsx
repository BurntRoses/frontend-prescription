import React, {lazy, Suspense} from "react";
import ReactDOM from "react-dom/client";
import './data/focus-policy';
import "./styles/delivery-ux.css";
// Preserve the shell's original cascade while its three entry points load independently.
import "./styles/website-presets.css";
import "./styles/visual-presets.css";
import "./styles/preset-library.css";
import "./styles/index.css";
const DesignSystemStandalone=lazy(()=>import('./components/design-system/DesignSystemStandalone'));
const systemOnly=(window as Window & {__FRONTEND_DESIGN_SYSTEM_ONLY__?:boolean}).__FRONTEND_DESIGN_SYSTEM_ONLY__;
const App=lazy(()=>import('./App').then(module=>({default:module.App})));
const PreviewWindowApp=lazy(()=>import('./components/preview/PreviewWindowApp').then(module=>({default:module.PreviewWindowApp})));
const TemplateApp=lazy(()=>import('./components/preview/TemplateApp'));
const previewToken=new URLSearchParams(location.search).get('previewWindow');
const templateOnly=(window as Window & {__FRONTEND_TEMPLATE_ONLY__?:boolean}).__FRONTEND_TEMPLATE_ONLY__;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      {systemOnly?<DesignSystemStandalone/>:previewToken?<PreviewWindowApp token={previewToken}/>:templateOnly?<TemplateApp/>:<App/>}
    </Suspense>
  </React.StrictMode>,
);

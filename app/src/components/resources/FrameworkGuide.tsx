import { ArrowRight } from '@phosphor-icons/react';
import type { ResourceFramework } from '../../data/resource-framework';

/** Reference guidance is read-only; design choices belong to the construction workflow. */
export function FrameworkDecisions({ framework }: { framework: ResourceFramework }) {
  return <section className="framework-guide-decisions">
    <h3>决策条件</h3>
    <dl>{framework.decisions.map(decision => <div key={decision.id}>
      <dt>{decision.label}</dt>
      <dd>{decision.options.map(option => <p key={option.id}><strong>{option.label}</strong><span>{option.when}；{option.consequence}</span></p>)}</dd>
    </div>)}</dl>
  </section>;
}

export function FrameworkProcess({ framework }: { framework: ResourceFramework }) {
  return <section className="framework-process">
    <h3>搭建顺序</h3>
    <ol>{framework.process.map(step => <li key={step.id}><strong>{step.action}</strong><span>{step.result}</span></li>)}</ol>
    <dl>{[
      { label: '输入', values: framework.inputs }, { label: '结果', values: framework.outputs }, { label: '可调整', values: framework.variable },
    ].map(({ label, values }) => <div key={label}><dt>{label}</dt><dd>{values.join('、')}</dd></div>)}</dl>
    {framework.compose && <div className="framework-layers" aria-label="效果构成">{framework.compose.layers.map((layer, index) => <span key={layer}>{index > 0 && <ArrowRight aria-hidden="true" />}{layer}</span>)}</div>}
  </section>;
}

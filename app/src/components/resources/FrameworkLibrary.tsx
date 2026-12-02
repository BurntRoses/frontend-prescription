import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { Check, Plus, X, Copy, DownloadSimple } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import {
  resourceFrameworks,
  frameworkGroups,
  contractsById,
  type ResourceFramework,
} from '../../data/resource-framework';
import {
  assetsByFramework,
  archivedFrameworkSources,
  adoptionLabels,
  type AdoptionStatus,
} from '../../data/resource-framework/bindings';
import implementations from '../../data/framework-runtime-adoptions.json';
import { planFrameworkIds, togglePlanFramework } from '../../data/resource-plan-state';
import { FrameworkDecisions, FrameworkProcess } from './FrameworkGuide';
import { resolveResourcePlan, resourcePlanDocument } from '../../data/resource-framework/resolve';
import { downloadFile } from '../../data/downloads';
import { StudioSearch } from '../studio/StudioSearch';
import { ActionButton, SelectControl } from '../StudioControls';
import '../../styles/resource-framework.css';

type PlanEditorProps = { recipe: RecipeV2; setRecipe: Dispatch<SetStateAction<RecipeV2>> };

function FrameworkDetail({
  framework,
  recipe,
  setRecipe,
}: PlanEditorProps & { framework: ResourceFramework }) {
  const selected = planFrameworkIds(recipe.resourcePlan).includes(framework.id);
  const [status, setStatus] = useState('all');
  const candidates = (assetsByFramework.get(framework.id) ?? []).filter(asset => asset.role !== 'support');
  const filtered = candidates.filter((asset) => status === 'all' || asset.status === status);
  const tasks = [...new Set(filtered.map((asset) => asset.capabilityKey))].map((key) => ({
    key,
    items: filtered.filter((asset) => asset.capabilityKey === key),
  }));
  const sources = archivedFrameworkSources.filter((source) => source.frameworks.includes(framework.id));
  return (
    <div className="framework-library-detail">
      <header>
        <h2>{framework.label}</h2>
        <div className="framework-detail-actions"><ActionButton quiet onAction={() => navigator.clipboard.writeText(resourcePlanDocument(recipe, { frameworkIds: [framework.id] }))} success="已复制"><Copy size={16} />复制框架</ActionButton><ActionButton
          onAction={() => setRecipe((current) => togglePlanFramework(current, framework.id))}
          success={selected ? '已移除' : '已加入'}
        >
          {selected ? <Check size={16} /> : <Plus size={16} />} {selected ? '已加入参考' : '加入参考'}
        </ActionButton>
        </div>
      </header>
      <p>{framework.goal}</p>
      <FrameworkDecisions framework={framework} />
      <FrameworkProcess framework={framework} />
      <section>
        <h3>状态关系</h3>
        <dl className="framework-state-list">
          {framework.states.map((state) => (
            <div key={state.id}><dt>{state.label}</dt><dd>{state.expression}</dd></div>
          ))}
        </dl>
      </section>
      <details className="framework-checks">
        <summary>职责与验收</summary>
        <ul className="framework-library-rules">
          {framework.responsibilities.map((part) => (
            <li key={part.part}>
              <Check size={15} />
              <span>
                {part.part}：{part.role}
              </span>
            </li>
          ))}
          {framework.checks.map((check) => (
            <li key={check.id}>
              <Check size={15} />
              <span>
                {check.procedure}
                {check.expected}
              </span>
            </li>
          ))}
        </ul>
      </details>
      <details className="framework-checks">
        <summary>共用约束</summary>
        <ul className="framework-library-rules">
          {framework.contracts
            .map((id) => contractsById.get(id))
            .filter(Boolean)
            .map((contract) => (
              <li key={contract!.id}>
                <Check size={15} />
                <span>
                  {contract!.label}：{contract!.rule}
                </span>
              </li>
            ))}
        </ul>
      </details>
      {implementations.some((implementation) => implementation.frameworks.includes(framework.id)) && (
        <section>
          <h3>已接入实现</h3>
          {implementations
            .filter((implementation) => implementation.frameworks.includes(framework.id))
            .map((implementation) => (
              <div className="framework-candidate-row" key={implementation.id}>
                <span>{implementation.package}</span>
                <span>{implementation.version}</span>
              </div>
            ))}
        </section>
      )}
      {candidates.length > 0 && (
        <section>
          <div className="framework-candidate-heading">
            <h3>实现候选</h3>
            <SelectControl
              label="采用方式"
              value={status}
              onChange={setStatus}
              options={[
                { id: 'all', label: '全部方式' },
                ...Object.entries(adoptionLabels).map(([id, label]) => ({ id, label })),
              ]}
            />
          </div>
          <div className="framework-candidates">
            {tasks.map((task) => (
              <details key={task.key}>
                <summary>
                  {task.items[0].capability}
                  <span>{task.items.length}</span>
                </summary>
                {task.items.map((asset) => (
                  <div className="framework-candidate-row" key={asset.id}>
                    <span title={asset.id}>
                      {asset.source} · {asset.name}
                    </span>
                    <span>{adoptionLabels[asset.status as AdoptionStatus]}</span>
                  </div>
                ))}
              </details>
            ))}
          </div>
        </section>
      )}
      {sources.length > 0 && (
        <section>
          <h3>参考源码</h3>
          <div className="framework-candidates">
            {sources.map((source) => (
              <div className="framework-candidate-row" key={source.id}>
                <span>{source.name}</span>
                <span>源码收录</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FrameworkLibrary({ recipe, setRecipe }: PlanEditorProps) {
  const [query, setQuery] = useState(''),
    [active, setActive] = useState<string | null>(null);
  const selected = useMemo(() => planFrameworkIds(recipe.resourcePlan), [recipe.resourcePlan]);
  const search = query.trim().toLocaleLowerCase();
  const matches = resourceFrameworks.filter(
    (framework) =>
      !search ||
      [
        framework.label,
        framework.goal,
        ...framework.inputs,
        ...framework.variable,
        ...(assetsByFramework.get(framework.id) ?? []).flatMap((asset) => [asset.source, asset.name]),
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(search),
  );
  return (
    <div className="framework-library">
      <div className="framework-library-filter">
        <StudioSearch label="搜索任务、效果或开源项目" value={query} onChange={setQuery} />
        <span className="framework-match-count">{matches.length} 项</span>
      </div>
      {selected.length > 0 && <section className="framework-reference-plan" aria-label="参考清单">
        <header><h2>参考清单</h2><div><ActionButton quiet onAction={() => navigator.clipboard.writeText(resourcePlanDocument(recipe, { includeEffects: false }))} success="已复制"><Copy size={15} />复制方案</ActionButton><ActionButton quiet onAction={() => downloadFile('实现参考方案.json', JSON.stringify(resolveResourcePlan(recipe, { includeEffects: false }), null, 2))} success="已导出"><DownloadSimple size={15} />导出</ActionButton></div></header>
        <div className="framework-current-selected" aria-label="已选参考框架">
          {resourceFrameworks
            .filter((framework) => selected.includes(framework.id))
            .map((framework) => (
              <button
                type="button"
                key={framework.id}
                aria-label={'移除' + framework.label}
                onClick={() => setRecipe((current) => togglePlanFramework(current, framework.id))}
              >
                {framework.label}
                <X size={13} />
              </button>
            ))}
        </div>
      </section>}
      {frameworkGroups.map((group) => {
        const frameworks = matches.filter((framework) => framework.group === group.id),
          current = frameworks.find((framework) => framework.id === active);
        if (!frameworks.length) return null;
        return (
          <section className="framework-library-group" key={group.id}>
            <h2>{group.label}</h2>
            <div className="framework-library-list">
              {frameworks.map((framework) => (
                <div
                  className="framework-library-entry"
                  key={framework.id}
                  data-current={active === framework.id}
                >
                  <button
                    type="button"
                    aria-expanded={active === framework.id}
                    onClick={() => setActive(active === framework.id ? null : framework.id)}
                  >
                    <span>{framework.label}</span>
                    <span>{(assetsByFramework.get(framework.id) ?? []).filter(asset => asset.role !== 'support').length || '—'}</span>
                    {selected.includes(framework.id) && <Check size={14} />}
                  </button>
                </div>
              ))}
            </div>
            {current && (
              <FrameworkDetail key={current.id} framework={current} recipe={recipe} setRecipe={setRecipe} />
            )}
          </section>
        );
      })}
      {!matches.length && <div className="framework-empty">没有匹配的资源</div>}
    </div>
  );
}

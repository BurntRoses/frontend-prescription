import type { RecipeV2 } from '../catalog';
import { normalizeResourcePlan, planFrameworkIds, effectFrameworkIds } from '../resource-plan-state';
import { frameworksById, contractsById } from './index';
import { patternsById } from './patterns';
import sources from '../resource-source-manifest.json';
import implementations from '../framework-runtime-adoptions.json';
import { alternativeGroups, assetsById, adoptionLabels } from './bindings';

type PlanScope = { frameworkIds?: readonly string[]; includeEffects?: boolean };

export function resolveResourcePlan(recipe: RecipeV2, scope: PlanScope = {}) {
  const selection = normalizeResourcePlan(recipe.resourcePlan),
    pattern = scope.frameworkIds ? undefined : patternsById.get(selection.patternId ?? '');
  const ids = [...new Set(scope.frameworkIds ?? [...planFrameworkIds(selection), ...(scope.includeEffects === false ? [] : effectFrameworkIds(recipe))])];
  const frameworks = ids.flatMap((id) => {
    const framework = frameworksById.get(id);
    if (!framework) return [];
    return [
      {
        ...framework,
        decisions: framework.decisions.map((decision) => ({
          ...decision,
          selected: selection.decisions[id + '/' + decision.id],
        })),
      },
    ];
  });
  const contracts = [...new Set(frameworks.flatMap((framework) => framework.contracts))].flatMap((id) =>
    contractsById.has(id) ? [contractsById.get(id)!] : [],
  );
  return {
    schema: 'frontend-resource-plan/v1' as const,
    ...(pattern
      ? {
          structure: {
            id: pattern.id,
            label: pattern.label,
            goal: pattern.goal,
            process: pattern.process.map((step) => ({
              ...step,
              frameworks: step.frameworks.filter((id) => ids.includes(id)),
            })),
            branches: pattern.branches.filter((branch) => selection.branches.includes(branch.id)),
            relations: pattern.relations,
            checks: pattern.checks,
          },
        }
      : {}),
    frameworks,
    contracts,
    alternatives: alternativeGroups.filter(group => group.frameworks.some(id => ids.includes(id))).map(group => ({
      ...group,
      alternatives: group.alternatives.map(id => assetsById.get(id)!).filter(asset => asset.frameworkIds.some(id => ids.includes(id))),
    })),
    implementations: implementations.filter((implementation) =>
      implementation.frameworks.some((id) => ids.includes(id)),
    ),
    sources: sources
      .filter((source) => source.frameworks.some((id) => ids.includes(id)))
      .map(({ id, name, repository, commit, license, status, adoption, files }) => ({
        id,
        name,
        repository,
        commit,
        license,
        status,
        adoption,
        files,
      })),
    policy: {
      content: '目标项目提供业务对象、数据、文案、组件清单与页面排列。',
      decisions: '已选项表达当前意图；未选项由目标任务和数据条件决定。',
      adoption: '按实际能力和许可选择实现，源码收录与运行接入分别记录。',
    },
  };
}

export function resourcePlanDocument(recipe: RecipeV2, scope: PlanScope = {}) {
  const plan = resolveResourcePlan(recipe, scope);
  if (!plan.frameworks.length && !plan.structure) return '';
  const checks = [...new Map([
    ...(plan.structure?.checks ?? []),
    ...plan.frameworks.flatMap(framework => framework.checks),
    ...plan.contracts.flatMap(contract => contract.checks),
  ].map(check => [check.id, check])).values()];
  const references = [...new Map(plan.frameworks.flatMap(framework => framework.references).map(reference => [reference.url, reference])).values()];
  const sentence = (value: string) => value.replace(/[。；]+$/, '') + '。';
  return [
    '# 实现参考方案',
    '',
    ...(plan.structure
      ? [
          `### ${plan.structure.label}`,
          '',
          plan.structure.goal,
          '',
          ...plan.structure.process.map((step, index) => `${index + 1}. ${step.action}：${step.result}。`),
          '',
          ...plan.structure.relations.map((rule) => '- ' + rule),
          '',
        ]
      : []),
    ...plan.frameworks.flatMap((framework) => [
      `### ${framework.label}`,
      '',
      framework.goal,
      '',
      `- 输入：${framework.inputs.join('；')}。`,
      `- 输出：${framework.outputs.join('；')}。`,
      '',
      '#### 职责',
      '',
      ...framework.responsibilities.map((part) => sentence(`- ${part.part}：${part.role}`)),
      '',
      '#### 决策条件',
      '',
      ...framework.decisions.map((decision) => {
        const selected = decision.options.find((option) => option.id === decision.selected);
        return selected
          ? sentence(`- ${decision.label}：${selected.label}；${selected.consequence}`)
          : sentence(`- ${decision.label}：${decision.options.map((option) => `${option.when}时采用${option.label}（${option.consequence}）`).join('；')}`);
      }),
      '',
      '#### 搭建过程',
      '',
      ...framework.process.map((step, index) => sentence(`${index + 1}. ${step.action}：${step.result}`)),
      '',
      '#### 状态与转换',
      '',
      ...framework.states.map(state => sentence(`- ${state.label}：${state.expression}`)),
      ...framework.transitions.map(transition => sentence(`- ${framework.states.find(state => state.id === transition.from)?.label ?? transition.from} → ${framework.states.find(state => state.id === transition.to)?.label ?? transition.to}：${transition.event}${transition.guard ? `；条件：${transition.guard}` : ''}`)),
      '',
      `- 可调整：${framework.variable.join('、')}。`,
      ...framework.relations.map((rule) => sentence('- ' + rule)),
      ...(framework.compose
        ? [
            `- 效果层：${framework.compose.layers.join(' → ')}。`,
            `- 实现前提：${framework.compose.dependsOn.join('；')}。`,
            `- 组合约束：${framework.compose.excludes.join('；')}。`,
          ]
        : []),
      '',
    ]),
    ...(plan.contracts.length
      ? [
          '## 共用约束',
          '',
          ...plan.contracts
            .map((contract) => '- ' + contract.label + '：' + contract.rule),
        ]
      : []),
    '',
    '## 验收',
    '',
    ...checks.map(
      (check) => `- ${check.trigger}：${check.procedure}${check.expected}`,
    ),
    '',
    '## 实现候选',
    '',
    ...plan.alternatives.flatMap(group => [
      `### ${group.label}`, '',
      ...group.alternatives.map(asset => `- ${asset.source} · ${asset.name}；${adoptionLabels[asset.status]}；${asset.version ?? '版本见来源'}；${asset.license}${asset.runtime ? '；运行入口：' + asset.runtime : ''}${asset.files.length ? '；原稿：' + asset.files.join('、') : ''}。`), '',
    ]),
    '## 来源',
    '',
    ...references.map(reference => `- ${reference.topic}：${reference.url}`),
    ...plan.sources.map(source => `- ${source.name} · ${source.commit} · ${source.license}；${source.adoption}；${source.repository}`),
    ...plan.implementations.map(source => `- ${source.package}@${source.version} · ${source.license}；${source.adoption}；${source.runtime}`),
    '',
  ].join('\n');
}

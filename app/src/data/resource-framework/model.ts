import type { Family } from '../atlas-model';

export type FrameworkGroup =
  | 'structure'
  | 'input'
  | 'action'
  | 'collection'
  | 'feedback'
  | 'content'
  | 'effect'
  | 'system';
export type DesignDecision = {
  id: string;
  label: string;
  options: { id: string; label: string; when: string; consequence: string }[];
};
export type DesignCheck = { id: string; trigger: string; procedure: string; expected: string };
export type FrameworkProcess = { id: string; action: string; result: string };
export type FrameworkState = { id: string; label: string; expression: string };
export type FrameworkTransition = { from: string; event: string; to: string; guard?: string };
export type FrameworkReference = { id: string; url: string; topic: string };

/** A framework preserves relationships; target projects supply content and components. */
export type ResourceFramework = {
  id: string;
  family: Family;
  label: string;
  group: FrameworkGroup;
  goal: string;
  inputs: string[];
  outputs: string[];
  responsibilities: { part: string; role: string }[];
  decisions: DesignDecision[];
  process: FrameworkProcess[];
  states: FrameworkState[];
  transitions: FrameworkTransition[];
  contracts: string[];
  checks: DesignCheck[];
  variable: string[];
  relations: string[];
  references: FrameworkReference[];
  compose?: { layers: string[]; dependsOn: string[]; excludes: string[] };
};

export type SharedContract = {
  id: string;
  label: string;
  rule: string;
  checks: DesignCheck[];
};

export const frameworkGroups: { id: FrameworkGroup; label: string }[] = [
  { id: 'structure', label: '页面与布局' },
  { id: 'input', label: '输入与选择' },
  { id: 'action', label: '操作与导航' },
  { id: 'collection', label: '数据与编辑' },
  { id: 'feedback', label: '反馈与浮层' },
  { id: 'content', label: '内容与标记' },
  { id: 'effect', label: '材质与动态' },
  { id: 'system', label: '工程与状态' },
];

export const decision = (id: string, label: string, options: DesignDecision['options']): DesignDecision => ({
  id,
  label,
  options,
});
export const option = (id: string, label: string, when: string, consequence: string) => ({
  id,
  label,
  when,
  consequence,
});
export const process = (...steps: [string, string][]): FrameworkProcess[] =>
  steps.map(([action, result], index) => ({ id: `step-${index + 1}`, action, result }));
export const state = (id: string, label: string, expression: string): FrameworkState => ({
  id,
  label,
  expression,
});
export const transition = (from: string, event: string, to: string, guard?: string): FrameworkTransition => ({
  from,
  event,
  to,
  ...(guard ? { guard } : {}),
});
export const check = (id: string, trigger: string, procedure: string, expected: string): DesignCheck => ({
  id,
  trigger,
  procedure,
  expected,
});
export const apg = (pattern: string, topic: string): FrameworkReference => ({
  id: 'wai-apg',
  url: `https://www.w3.org/WAI/ARIA/apg/patterns/${pattern}/`,
  topic,
});
export const reference = (id: string, url: string, topic: string): FrameworkReference => ({ id, url, topic });

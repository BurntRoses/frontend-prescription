import { resourceFrameworks } from '../src/data/resource-framework';
import { compositionPatterns } from '../src/data/resource-framework/patterns';

export default {
  frameworks: resourceFrameworks.map(({ id, label, group, decisions }) => ({
    id,
    label,
    group,
    decisions: decisions.map(({ id, options }) => ({ id, options: options.map((option) => option.id) })),
  })),
  patterns: compositionPatterns.map(({ id, label, core, branches }) => ({
    id,
    label,
    core,
    branches: branches.map(({ id, frameworks }) => ({ id, frameworks })),
  })),
};

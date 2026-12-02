import designContract from './design-contract.json';

export function generalPrescription() {
  return [
    '# 前端处方 · 通用规范',
    `规则版本 ${designContract[0].version}`,
    '',
    '在目标仓库实现随附的业务需求。先浏览现有页面、组件与令牌，再确定要实施的范围。优先沿用项目约定，按下列适用条件执行。',
    '',
    ...designContract.flatMap(rule => [
      `## ${rule.id} ${rule.title}`, '',
      `适用条件　${rule.when}`, '',
      rule.rule, '',
      `验收　${rule.acceptance}`, '',
    ]),
    '## 实现与交付', '',
    '优先采用目标项目中已有的按钮、表单、浮层和数据逻辑。需要引入资产时，先核对原始代码、版本与许可，再将规则适配到目标页面。', '',
    '交付时按规则编号记录改动文件、实际操作、结果和适用性。用真实内容检验桌面、窄屏、触屏、键盘和减少动态，覆盖正常路径与相关失败状态。', '',
  ].join('\n');
}

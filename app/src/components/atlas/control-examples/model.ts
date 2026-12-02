import { useEffect, useRef, useState } from 'react';

export const sections = [
  { id: 'design', label: '设计系统', title: '基础组件', rows: ['操作按钮', '文本输入', '搜索选择'] },
  { id: 'motion', label: '动态语言', title: '状态转场', rows: ['按下回弹', '布局过渡', '进度反馈'] },
  { id: 'type', label: '字体排版', title: '文字样式', rows: ['页面标题', '正文段落', '数据标签'] },
];

/** The same local job drives each library's native progress component. */
export function useProgressJob(reduced = false) {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const next = Math.min(100, progressRef.current + (reduced ? 25 : 8));
      progressRef.current = next;
      setProgress(next);
      if (next === 100) setRunning(false);
    }, reduced ? 180 : 120);
    return () => window.clearInterval(timer);
  }, [running, reduced]);
  const toggle = () => {
    if (running) { setRunning(false); return; }
    if (progress === 100) { progressRef.current = 0; setProgress(0); }
    setRunning(true);
  };
  return { progress, running, toggle, label: running ? '暂停' : progress === 100 ? '重新整理' : progress > 0 ? '继续整理' : '整理资源' };
}

export function useCopyFeedback() {
  const [copiedUntil, setCopiedUntil] = useState(0), [error, setError] = useState(false);
  useEffect(() => {
    if (!copiedUntil) return;
    const timer = window.setTimeout(() => setCopiedUntil(0), Math.max(0, copiedUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [copiedUntil]);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUntil(Date.now() + 1800); setError(false);
    } catch { setError(true); }
  };
  return { copied: copiedUntil > Date.now(), error, copy };
}

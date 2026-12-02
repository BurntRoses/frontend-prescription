// Adapted from Animata ScrollReveal (MIT). Original and license: src/vendor/scroll/.
import {useMemo} from 'react';
import {motion, useTransform, type MotionValue} from 'motion/react';

export function readingSegments(text: string) {
  return Array.from(new Intl.Segmenter('zh-CN', {granularity: 'word'}).segment(text), entry => entry.segment);
}

function Word({text, index, count, progress, reduced}: {
  text: string; index: number; count: number; progress: MotionValue<number>; reduced: boolean;
}) {
  const opacity = useTransform(progress, [index / count * .85, (index + 1) / count * .85], [.22, 1]);
  return <motion.span data-reading-word="" style={{opacity: reduced ? 1 : opacity}}>{text}</motion.span>;
}

export function ReadingReveal({text, progress, reduced}: {text: string; progress: MotionValue<number>; reduced: boolean}) {
  const words = useMemo(() => readingSegments(text), [text]);
  return <p className="scroll-reading-text" aria-label={text}><span aria-hidden="true">{words.map((word, index) =>
    <Word key={index} text={word} index={index} count={words.length} progress={progress} reduced={reduced}/>)}</span></p>;
}

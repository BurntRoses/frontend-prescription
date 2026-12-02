import {useRef, type CSSProperties, type RefObject} from 'react';
import {motion, useScroll, useTransform, type MotionValue} from 'motion/react';
import {ArrowDown, ArrowUp} from 'lucide-react';
import {scrollChapters, resolveScrollParameters, type ScrollVariant, type ScrollParameters} from '../../../data/scroll-presets';
import media from './media.json';
import {InView} from './upstream/InView';
import {ScrollProgress} from './upstream/ScrollProgress';
import {ReadingReveal} from './upstream/ReadingReveal';
import {ScrollVelocity} from './upstream/ScrollVelocity';
import {useScrollChapters} from './useScrollChapters';

type Chapter = typeof scrollChapters[number];
type StageProps = {variant: ScrollVariant; parameters: ScrollParameters; reduced: boolean; positions: Map<string, number>};

function ParallaxImage({chapter, container, reduced, intensity}: {
  chapter: Chapter; container: RefObject<HTMLDivElement | null>; reduced: boolean; intensity: number;
}) {
  const target = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({container, target, offset: ['start end', 'end start']});
  const y = useTransform(scrollYProgress, [0, 1], [`${-8 * intensity}%`, `${8 * intensity}%`]);
  const scale = useTransform(scrollYProgress, [0, .5, 1], [1 + .06 * intensity, 1, 1 + .06 * intensity]);
  return <div className="scroll-parallax-image" ref={target}><motion.img src={media[chapter.image]} alt={chapter.alt}
    draggable={false} data-parallax-image="" style={{y: reduced ? 0 : y, scale: reduced ? 1 : scale}}/></div>;
}

function ReadingChapter({container, text, reduced, length}: {
  container: RefObject<HTMLDivElement | null>; text: string; reduced: boolean; length: number;
}) {
  const target = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({container, target, offset: ['start start', 'end end']});
  return <section ref={target} className="scroll-reading-chapter" data-scroll-chapter="light" style={{'--reading-length': `${240 * length}cqh`} as CSSProperties}>
    <div className="scroll-reading-pin"><div className="scroll-reading-copy"><span className="scroll-caption">02 / 行走</span>
      <ReadingReveal text={text} progress={scrollYProgress} reduced={reduced}/></div>
      <figure><img src={media.stairs} alt={scrollChapters[0].alt} draggable={false}/></figure>
    </div>
  </section>;
}

function VelocityChapter({container, scrollY, running, reduced, speed, length}: {
  container: RefObject<HTMLDivElement | null>; scrollY: MotionValue<number>; running: boolean; reduced: boolean; speed: number; length: number;
}) {
  return <section className="scroll-velocity-chapter" data-scroll-chapter="light" style={{'--reading-length': `${200 * length}cqh`} as CSSProperties}>
    <div className="scroll-velocity-pin"><span className="scroll-caption">02 / 连续的形态</span><div className="scroll-velocity-lines">
      {['形体与秩序', '空间与行走', '光线与尺度'].map((text, index) => <ScrollVelocity key={text} text={text} scrollY={scrollY}
        container={container} speed={speed * (index === 1 ? 1.2 : 1)} direction={index === 1 ? -1 : 1}
        running={running} reduced={reduced} outline={index === 1}/>)}
    </div><span className="scroll-velocity-credit">构筑之间 · 建筑影像展</span></div>
  </section>;
}

export function ScrollStage({variant, parameters, reduced, positions}: StageProps) {
  const container = useRef<HTMLDivElement>(null);
  const settings = resolveScrollParameters(parameters);
  const {progress, scrollY, active, jump} = useScrollChapters(container, positions, variant);
  const labels = variant === 'reading' ? ['路径', '行走', '空间'] : variant === 'velocity' ? ['形体', '连续', '秩序'] : scrollChapters.map(chapter => chapter.label);
  const next = (index: number) => <button type="button" className="scroll-next" aria-label={index === 2 ? '回到首章' : '下一章'} onClick={() => jump(index === 2 ? 0 : index + 1, reduced)}>
    {index === 2 ? <ArrowUp size={20}/> : <ArrowDown size={20}/>}</button>;
  return <>
    <header className="scroll-lab-header"><strong>构筑之间</strong><nav aria-label="展页章节">{labels.map((label, index) => <button type="button" key={label}
      aria-label={`第${index + 1}章：${label}`} aria-current={active === index ? 'step' : undefined} onClick={() => jump(index, reduced)}>{label}</button>)}</nav></header>
    <ScrollProgress progress={progress} reduced={reduced}/>
    <div className="scroll-lab-viewport" ref={container} tabIndex={0} role="region" aria-label="滚动叙事预览"
      data-reduced={reduced} data-active-chapter={active + 1} style={{'--chapter-length': `${100 * settings.length}cqh`} as CSSProperties}>
      {(variant === 'reveal' || variant === 'parallax') && scrollChapters.map((chapter, index) => <section className={`scroll-spread scroll-spread-${variant}`} key={chapter.id} data-scroll-chapter={chapter.id}>
        {variant === 'parallax' ? <ParallaxImage chapter={chapter} container={container} reduced={reduced} intensity={settings.intensity}/> :
          <InView className="scroll-reveal-image" root={container} reduced={reduced} distance={36 * settings.intensity}><img src={media[chapter.image]} alt={chapter.alt} draggable={false}/></InView>}
        <InView root={container} reduced={reduced} className="scroll-spread-copy" distance={26 * settings.intensity}>
          <span className="scroll-caption">0{index + 1} / {chapter.label}</span><h2>{chapter.title}</h2><p>{chapter.line}</p>
        </InView>{next(index)}
      </section>)}
      {(variant === 'reading' || variant === 'velocity') && <>
        <section className="scroll-opening" data-scroll-chapter="structure"><div><span className="scroll-caption">01 / {variant === 'reading' ? '路径' : '形体'}</span>
          <h2>{variant === 'reading' ? <>楼梯<br/>与展廊</> : <>形体<br/>与秩序</>}</h2></div>
          <InView className="scroll-opening-image" root={container} reduced={reduced}><img src={variant === 'reading' ? media.gallery : media.sculpture} alt={variant === 'reading' ? scrollChapters[1].alt : scrollChapters[2].alt} draggable={false}/></InView>{next(0)}
        </section>
        {variant === 'reading' ? <ReadingChapter container={container} text={settings.text} reduced={reduced} length={settings.length}/> :
          <VelocityChapter container={container} scrollY={scrollY} running={settings.running} speed={settings.speed} reduced={reduced} length={settings.length}/>}
        <section className="scroll-closing" data-scroll-chapter="form"><div className="scroll-closing-images">{scrollChapters.map(chapter => <figure key={chapter.id}>
          <img src={media[chapter.image]} alt={chapter.alt} draggable={false}/></figure>)}</div><span className="scroll-caption">03 / {labels[2]}</span><h2>建筑影像选集</h2>{next(2)}</section>
      </>}
    </div>
  </>;
}

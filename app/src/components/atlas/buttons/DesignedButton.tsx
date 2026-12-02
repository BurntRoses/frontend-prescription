import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {Check,Copy,BookmarkSimple,Trash,FloppyDisk,ArrowRight,ArrowCounterClockwise,CircleNotch,WarningCircle,type Icon} from '@phosphor-icons/react';
import {Button} from '../../upstream/shadcn/ui/button';
import {buttonDimensions,type ButtonConfig} from './model';
import './button-system.css';

export type ButtonState='default'|'hover'|'focus'|'pressed'|'loading'|'success'|'disabled'|'error';
const colors={neutral:'#28332e',green:'#28724f',amber:'#946214',red:'#b63b37'};
type ButtonAction = {label: string; done: string; icon: Icon};
const roles: Record<ButtonConfig['role'], ButtonAction> = {action:{label:'应用',done:'已应用',icon:ArrowRight},save:{label:'保存',done:'已保存',icon:FloppyDisk},copy:{label:'复制',done:'已复制',icon:Copy},toggle:{label:'收藏',done:'已收藏',icon:BookmarkSimple},danger:{label:'移除',done:'撤销',icon:Trash}};

function surfaceAttributes(config:ButtonConfig,reduced:boolean,mini=false){
 const color=config.color==='accent'?config.accent:colors[config.color];
 const [r,g,b]=[1,3,5].map(index=>parseInt(color.slice(index,index+2),16)/255)
  .map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
 const luminance=r*.2126+g*.7152+b*.0722;
 const {height,radius}=buttonDimensions(config);
 return {
  'data-mini':mini||undefined,'data-motion':config.motion,'data-feedback':config.feedback,
  'data-reduced':reduced,'data-content':config.content,'data-shape':config.shape,
  'data-emphasis':config.emphasis,'data-surface':config.surface,'data-input':config.inputMode??'pointer',
  'data-border':config.border,'data-shadow':config.shadow,'data-light':config.light,
  style:{
   '--btn-color':config.color==='neutral'?'var(--ink, #28332e)':color,
   '--btn-ink':config.color==='neutral'?'var(--ink, #28332e)':'color-mix(in srgb, var(--btn-color) 38%, var(--ink, #28332e))',
   '--btn-border-ink':config.borderColor==='accent'?config.accent:config.borderColor==='neutral'?'var(--btn-muted-ink, #606d63)':'var(--btn-ink)',
   '--btn-solid-ink':config.color==='neutral'?'var(--surface, #fff)':luminance>.179?'#000':'#fff',
   '--btn-height':`${mini?height*.7:height}px`,
   '--btn-radius':`${mini&&radius!==999?radius*.7:radius}px`,
   '--btn-padding':`${mini?9:config.size==='compact'?12:18}px`,
  } as CSSProperties,
 };
}

function ButtonFace({config, state, selected=false, action=roles[config.role]}: {config: ButtonConfig; state: ButtonState; selected?: boolean; action?: ButtonAction}) {
 const {role, content, feedback} = config;
 let FaceIcon = action.icon;
 let label = action.label;
 if (state === 'loading') {
  FaceIcon = CircleNotch;
  label = '处理中';
 } else if (state === 'error') {
  FaceIcon = WarningCircle;
  label = '重试';
 } else if (role === 'danger') {
  if (selected) { FaceIcon = ArrowCounterClockwise; label = '撤销'; }
 } else if (state === 'success') {
  if (role !== 'toggle' && (feedback === 'icon' || feedback === 'progress' || content === 'icon')) FaceIcon = Check;
  if (feedback === 'label' || feedback === 'progress') label = role === 'toggle' && !selected ? '已取消' : action.done;
 }
 const showIcon = content !== 'text' || state === 'loading' && feedback === 'progress' || state === 'success' && feedback === 'icon';
 return <>
  {showIcon && <FaceIcon aria-hidden="true" className={state==='loading'?'designed-button-spin':undefined} size={16} weight={selected && role === 'toggle'?'fill':'regular'}/>}
  {content !== 'icon' && <span>{label}</span>}
 </>;
}

function positionLight(layer: HTMLElement, clientX: number, clientY: number) {
 const box = layer.getBoundingClientRect();
 if (!box.width || !box.height) return;
 const percent = (fraction: number) => `${Math.max(0, Math.min(100, fraction * 100))}%`;
 layer.style.setProperty('--btn-x', percent((clientX - box.left) / box.width));
 layer.style.setProperty('--btn-y', percent((clientY - box.top) / box.height));
}

type SwatchDemo = 'motion' | 'feedback' | 'light';
type SwatchPlayback = {id: number; state: ButtonState};

export function ButtonSwatch({config, demo, reduced=false}: {config: ButtonConfig; demo?: SwatchDemo; reduced?: boolean}) {
 const surface = useRef<HTMLSpanElement>(null);
 const playbackId = useRef(0);
 const [playback, setPlayback] = useState<SwatchPlayback | null>(null);
 const effect = demo && config[demo];

 useEffect(() => {
  const layer = surface.current;
  const option = layer?.closest<HTMLElement>('[role="radio"]');
  if (!layer || !option || !demo || (demo === 'light' && effect !== 'pointer' && effect !== 'sweep')) return;
  const timers: number[] = [];
  const clearTimers = () => { timers.splice(0).forEach(id => window.clearTimeout(id)); };
  const rest = () => {
   clearTimers();
   setPlayback(null);
   layer.style.removeProperty('--btn-x');
   layer.style.removeProperty('--btn-y');
  };
  rest();
  const play = (touch=false) => {
   clearTimers();
   const id = ++playbackId.current;
   const show = (state: ButtonState) => setPlayback({id, state});
   const after = (ms: number, state: ButtonState) => timers.push(window.setTimeout(() => show(state), ms));
   if (demo === 'feedback') {
    show('pressed');
    if (effect === 'progress') { after(140, 'loading'); after(900, 'success'); }
    else after(200, effect === 'instant' ? 'default' : 'success');
   } else if (demo === 'motion') {
    show('pressed');
    after(150, effect === 'lift' ? 'hover' : 'default');
   } else show('default');
   if (touch) timers.push(window.setTimeout(rest, 2000));
  };
  const move = (event: PointerEvent) => {
   if (reduced || (effect !== 'pointer' && effect !== 'ripple')) return;
   positionLight(layer, event.clientX, event.clientY);
  };
  const enter = (event: PointerEvent) => { if (event.pointerType !== 'touch') { move(event); play(); } };
  const press = (event: PointerEvent) => { if (event.isPrimary && event.button === 0) { move(event); play(event.pointerType === 'touch'); } };
  const leave = (event: PointerEvent) => { if (event.pointerType !== 'touch' && !option.matches(':focus-visible')) rest(); };
  const focus = () => { if (option.matches(':focus-visible')) play(); };
  const key = (event: KeyboardEvent) => { if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) play(); };
  // The radio owns the hit target and focus; its specimen remains presentation-only.
  const listeners = new AbortController();
  const listen = {signal: listeners.signal};
  option.addEventListener('pointerenter', enter, listen);
  option.addEventListener('pointerdown', press, listen);
  if (effect === 'pointer') option.addEventListener('pointermove', move, listen);
  option.addEventListener('pointerleave', leave, listen);
  option.addEventListener('pointercancel', rest, listen);
  option.addEventListener('focus', focus, listen);
  option.addEventListener('blur', rest, listen);
  option.addEventListener('keydown', key, listen);
  return () => { listeners.abort(); clearTimers(); };
 }, [demo, effect, reduced]);

 let representative: ButtonState = 'default';
 if (demo === 'feedback' && effect !== 'instant') representative = effect === 'progress' ? 'loading' : 'success';
 if (demo === 'motion' && effect === 'spring') representative = 'pressed';
 if (demo === 'motion' && effect === 'lift') representative = 'hover';
 const state = playback?.state ?? representative;
 return <span ref={surface} className="designed-button-surface" {...surfaceAttributes(config,reduced,true)}
  data-demo={demo} data-state={state} data-playing={playback ? true : undefined}>
  {demo === 'light' && effect === 'sweep' && <i key={playback?.id ?? 0} className="button-swatch-sweep"/>}
  {demo === 'motion' && effect === 'ripple' && <i key={playback?.id ?? 0} className="designed-button-ripple button-swatch-ripple"/>}
  <ButtonContents config={config} state={state}/>
 </span>;
}

function ButtonContents({config, state, selected=false, announce=false, action=roles[config.role]}: {config: ButtonConfig; state: ButtonState; selected?: boolean; announce?: boolean; action?: ButtonAction}) {
 const result = config.role === 'toggle' && !selected ? `已取消${action.label}` : config.role === 'danger' ? selected ? `已${action.label}` : '已恢复' : action.done;
 const iconMessage = config.content === 'icon' || config.feedback === 'icon' && config.role !== 'danger';
 const status = state === 'success' && iconMessage ? result :
  config.content === 'icon' && state === 'loading' ? '处理中' :
  config.content === 'icon' && state === 'error' ? '操作失败，可以重试' : undefined;
 return <>
  {/* The visible faces share a grid cell with their measurements. Labels supplied by the target project keep the same footprint in every state. */}
  {config.content !== 'icon' && (['default','loading','success'] as const).map(phase =>
   <span className="designed-button-content designed-button-measure" aria-hidden="true" key={phase}>
    <ButtonFace config={config} state={phase} selected={phase==='success'} action={action}/>
   </span>)}
  <span className="designed-button-content" aria-live={announce?'polite':undefined}>
   <ButtonFace config={config} state={state} selected={selected} action={action}/>
   {announce && status && <span className="designed-button-status">{status}</span>}
  </span>
 </>;
}

export function ButtonStateSample({config, state, selected=false, reduced=false}: {config: ButtonConfig; state: ButtonState; selected?: boolean; reduced?: boolean}) {
 return <span className="designed-button-surface" {...surfaceAttributes(config,reduced)} data-state={state} data-selected={selected || undefined}>
  {state === 'pressed' && config.motion === 'ripple' && !reduced && <i aria-hidden="true" className="designed-button-ripple button-state-ripple"/>}
  <ButtonContents config={config} state={state} selected={selected}/>
 </span>;
}

type Props = {
 config: ButtonConfig;
 label?: string;
 doneLabel?: string;
 icon?: Icon;
 disabled?: boolean;
 reduced?: boolean;
 pressed?: boolean;
 removed?: boolean;
 expanded?: boolean;
 controls?: string;
 onAction?: () => void | Promise<void>;
 onUndo?: () => void | Promise<void>;
};
export function DesignedButton({config, label, doneLabel, icon, disabled=false, reduced=false, pressed, removed, expanded, controls, onAction, onUndo}: Props) {
 const defaults = roles[config.role];
 const action = {label:label ?? defaults.label, done:doneLabel ?? (label ? '已完成' : defaults.done), icon:icon ?? defaults.icon};
 const systemReduced=useReducedMotion();
 const quiet = reduced || !!systemReduced;
 const [state,setState]=useState<ButtonState>('default');
 const [selected,setSelected]=useState(false);
 const [ripple,setRipple]=useState<{x:number;y:number;id:number}|null>(null);
 const surface=useRef<HTMLSpanElement>(null);
 const sweepLayer = useRef<HTMLElement>(null);
 const running=useRef(false), mounted=useRef(true), timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined), rippleId=useRef(0);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;clearTimeout(timer.current);};},[]);
 const busy = state === 'loading';
 const isToggle = config.role === 'toggle';
 const active = isToggle && (pressed ?? selected);
 const undo = config.role === 'danger' && (removed ?? selected);
 const actionName = undo ? `撤销${action.label}` : isToggle && active ? `取消${action.label}` : action.label;
 const iconLabel = busy ? `${actionName}，处理中` : state === 'error' ? `重试${actionName}` : actionName;
 // The pressed value conveys the toggle state. Its accessible name stays stable across feedback and both values.
 const accessibleLabel = isToggle || expanded!==undefined ? action.label : config.content === 'icon' ? iconLabel : state === 'error' ? `重试${actionName}` :
  undo && !busy ? actionName : state === 'success' && config.feedback === 'icon' ? action.label : undefined;

 const act = async () => {
  if (running.current || disabled) return;
  running.current = true;
  clearTimeout(timer.current);
  // A slow real callback still needs a pending indicator when its chosen result is a label or icon.
  if (config.feedback === 'progress') setState('loading');
  else timer.current = setTimeout(() => setState('loading'), 200);
  try {
   await (undo ? onUndo?.() : onAction?.());
   if (!mounted.current) return;
   clearTimeout(timer.current);
   if (isToggle && pressed === undefined || config.role === 'danger' && removed === undefined) setSelected(value => !value);
   if (undo || expanded!==undefined || config.feedback === 'instant') setState('default');
   else {
    setState('success');
    timer.current = setTimeout(() => setState('default'), 1400);
   }
  } catch {
   clearTimeout(timer.current);
   if (mounted.current) setState('error');
  } finally {
   running.current = false;
  }
 };
 const startRipple = (clientX?: number, clientY?: number) => {
  if (quiet || config.motion !== 'ripple' || running.current || disabled || !surface.current) return;
  const box = surface.current.getBoundingClientRect();
  const x = clientX === undefined ? box.width / 2 : Math.max(0, Math.min(box.width, clientX - box.left));
  const y = clientY === undefined ? box.height / 2 : Math.max(0, Math.min(box.height, clientY - box.top));
  setRipple({x,y,id:++rippleId.current});
 };

 const contactOnly = (event: ReactPointerEvent<HTMLButtonElement>) =>
  event.pointerType === 'touch' || config.inputMode === 'touch';
 const followPointer = (event: ReactPointerEvent<HTMLButtonElement>) => {
  const layer = surface.current;
  if (!layer || config.light !== 'pointer' || quiet || disabled || running.current || !event.isPrimary) return;
  if (contactOnly(event) && !event.buttons) return;
  positionLight(layer, event.clientX, event.clientY);
  layer.dataset.pointerLit = 'true';
 };
 const endLight = () => { surface.current?.removeAttribute('data-pointer-lit'); };
 const playSweep = () => {
  if (quiet || disabled || running.current) return;
  // Restart the same single-pass reflection on hover, contact or keyboard activation.
  const animation = sweepLayer.current?.getAnimations()[0];
  if (animation) { animation.currentTime = 0; animation.play(); }
 };

 return <Button className="designed-button-hit" type="button" disabled={disabled}
  aria-label={accessibleLabel}
  title={config.content === 'icon' ? busy || state === 'error' ? iconLabel : actionName : undefined}
  aria-busy={busy} aria-disabled={busy || undefined} aria-pressed={isToggle ? active : undefined} aria-expanded={expanded} aria-controls={controls}
  onClick={event => { if (event.detail === 0) { startRipple(); playSweep(); } void act(); }}
  onPointerEnter={event => { if (event.isPrimary && !contactOnly(event)) { followPointer(event); playSweep(); } }}
  onPointerMove={followPointer}
  onPointerDown={event => {
   if (!event.isPrimary || event.button !== 0) return;
   if (contactOnly(event)) playSweep();
   followPointer(event);
   startRipple(event.clientX, event.clientY);
  }}
  onPointerUp={event => { if (event.isPrimary && contactOnly(event)) endLight(); }}
  onPointerLeave={event => { if (event.isPrimary) endLight(); }}
  onPointerCancel={event => { if (event.isPrimary) endLight(); }} onBlur={endLight}>
  <span className="designed-button-surface" {...surfaceAttributes(config,quiet)}
   ref={surface} data-state={state} data-selected={active||undefined}>
   {config.light === 'sweep' && !quiet && <i ref={sweepLayer} aria-hidden="true" className="designed-button-sweep"/>}
   {ripple&&!quiet&&config.motion==='ripple'&&<motion.i key={ripple.id} aria-hidden="true" className="designed-button-ripple" style={{left:ripple.x,top:ripple.y}}
    initial={{scale:0,opacity:.26}} animate={{scale:16,opacity:0}} transition={{duration:.65,ease:[.16,1,.3,1]}}
    onAnimationComplete={()=>setRipple(current=>current?.id===ripple.id?null:current)}/>}
   <ButtonContents config={config} state={state} selected={undo||active} action={action} announce/>
  </span>
 </Button>;
}

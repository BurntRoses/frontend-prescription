import {Desktop, DeviceMobile, DeviceTablet, FrameCorners} from '@phosphor-icons/react';
import type {ReactNode} from 'react';
import {IconButton} from '../studio/ControlPrimitives';
import {SegmentedControl} from '../studio/SegmentedControl';

const desktop = {id: 'desktop', label: '桌面预览', title: '桌面预览', content: <Desktop size={19}/>} as const;
const phone = {id: 'phone', label: '手机预览', title: '手机预览', content: <DeviceMobile size={19}/>} as const;
const tablet = {id: 'tablet', label: '平板预览', title: '平板预览', content: <DeviceTablet size={19}/>} as const;
export const desktopAndPhone = [desktop, phone];
export const desktopTabletAndPhone = [desktop, tablet, phone];

type Props<T extends string> = {
  device: T;
  devices: readonly {id: T; label: string; title: string; content: ReactNode}[];
  onDeviceChange: (device: T) => void;
  framed: boolean;
  onToggleFrame: () => void;
};

export function PreviewDeviceControls<T extends string>({device, devices, onDeviceChange, framed, onToggleFrame}: Props<T>) {
  return <>
    <SegmentedControl className="preview-device-controls" label="预览设备" value={device} options={devices} onChange={onDeviceChange}/>
    <IconButton className="preview-frame-toggle" label="设备外框" title={framed ? '隐藏设备外框' : '显示设备外框'} aria-pressed={framed} onClick={onToggleFrame}>
      <FrameCorners size={19}/>
    </IconButton>
  </>;
}

import type { ReactNode } from 'react';
import { say } from '../../lib/i18n';
import { Button } from './button';
import { Icon } from './icon';
import { Modal, type ModalProps } from './modal';

export type DrawerSide = 'right' | 'left' | 'bottom';

export interface DrawerProps extends Pick<ModalProps, 'open' | 'onClose' | 'title' | 'initialFocus' | 'children'> {
  /** The edge it slides in from. */
  side?: DrawerSide;
  /** Its actions, in sight at the bottom while the body scrolls. */
  foot?: ReactNode;
}

/** A panel that slides in from an edge over the page: the modal's dialog, held to a side. */
export function Drawer({ side = 'right', foot, children, ...modal }: DrawerProps) {
  return (
    <Modal {...modal} className={`fui-drawer fui-drawer--${side}`}>
      <div className="fui-drawer__body">{children}</div>
      {foot && <div className="fui-drawer__foot">{foot}</div>}
    </Modal>
  );
}

export interface DrawerPanelProps {
  title: string;
  side?: DrawerSide;
  foot?: ReactNode;
  children?: ReactNode;
}

/** The panel as it looks open, held in a page. */
export function DrawerPanel({ title, side = 'right', foot, children }: DrawerPanelProps) {
  return (
    <div className={`fui-drawer fui-drawer--held fui-drawer--${side}`} role="group" aria-label={title}>
      <div className="fui-drawer__head">
        <h2 className="fui-drawer__title">{title}</h2>
        <Button variant="icon" aria-label={say('drawer.close', 'Close')}><Icon name="x" /></Button>
      </div>
      <div className="fui-drawer__body">{children}</div>
      {foot && <div className="fui-drawer__foot">{foot}</div>}
    </div>
  );
}

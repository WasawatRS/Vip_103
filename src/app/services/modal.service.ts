import { Injectable, signal } from '@angular/core';

export type ModalType = 'warn' | 'error' | 'info' | 'success';

@Injectable({ providedIn: 'root' })
export class ModalService {
  visible = signal(false);
  title = signal('');
  message = signal('');
  type = signal<ModalType>('warn');
  icon = signal('');
  isConfirm = signal(false);
  confirmResult: ((ok: boolean) => void) | null = null;

  private icons: Record<ModalType, string> = {
    warn: 'fa-triangle-exclamation',
    error: 'fa-circle-xmark',
    info: 'fa-circle-info',
    success: 'fa-circle-check'
  };

  show(message: string, type: ModalType = 'warn', title: string = '') {
    this.isConfirm.set(false);
    this.confirmResult = null;
    this.message.set(message);
    this.type.set(type);
    this.icon.set(this.icons[type]);
    this.title.set(title || this.defaultTitle(type));
    this.visible.set(true);
  }

  showConfirm(message: string, type: ModalType = 'warn', title: string = '') {
    this.isConfirm.set(true);
    this.message.set(message);
    this.type.set(type);
    this.icon.set(this.icons[type]);
    this.title.set(title || this.defaultTitle(type));
    this.visible.set(true);
  }

  ok() {
    const cb = this.confirmResult;
    this.close();
    if (cb) cb(true);
  }

  cancel() {
    const cb = this.confirmResult;
    this.close();
    if (cb) cb(false);
  }

  close() {
    this.visible.set(false);
    this.isConfirm.set(false);
    this.confirmResult = null;
  }

  private defaultTitle(type: ModalType): string {
    return { warn: 'แจ้งเตือน', error: 'ผิดพลาด', info: 'แจ้งทราบ', success: 'สำเร็จ' }[type];
  }
}

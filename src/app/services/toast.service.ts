import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  message = signal('');
  isError = signal(false);
  visible = signal(false);

  show(msg: string, error = false) {
    this.message.set(msg);
    this.isError.set(error);
    this.visible.set(true);
    setTimeout(() => this.visible.set(false), 3200);
  }
}
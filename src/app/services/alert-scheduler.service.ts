import { Injectable, inject, signal, OnDestroy } from '@angular/core';
import { LotteryService } from './lottery.service';
import { ModalService } from './modal.service';

@Injectable({ providedIn: 'root' })
export class AlertSchedulerService implements OnDestroy {
  private lot = inject(LotteryService);
  private modal = inject(ModalService);

  private timer: any;
  private notifiedKeep = false;
  private notifiedSend = false;
  alertActive = signal(false);

  constructor() {
    this.timer = setInterval(() => this.check(), 1000);
  }

  private check() {
    if (this.modal.visible()) return;

    const cut = this.lot.cutSettings();
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();

    const keepParts = cut.cutKeepTime.split(':');
    const sendParts = cut.cutSendTime.split(':');
    const keepMin = (+keepParts[0]) * 60 + (+keepParts[1]);
    const sendMin = (+sendParts[0]) * 60 + (+sendParts[1]);
    const notifyBefore = cut.notifyMinutes;

    const keepAlertMin = keepMin - notifyBefore;
    const sendAlertMin = sendMin - notifyBefore;

    if (!this.notifiedKeep && currentMin === keepAlertMin) {
      this.notifiedKeep = true;
      this.showAlert(`เหลือเวลาตัดเก็บอีก ${notifyBefore} นาที (${cut.cutKeepTime} น.)`, 'warn');
    }
    if (!this.notifiedSend && currentMin === sendAlertMin) {
      this.notifiedSend = true;
      this.showAlert(`เหลือเวลาตัดส่งอีก ${notifyBefore} นาที (${cut.cutSendTime} น.)`, 'warn');
    }

    if (currentMin === 0) {
      this.notifiedKeep = false;
      this.notifiedSend = false;
    }
  }

  private showAlert(msg: string, type: 'warn' | 'info' = 'warn') {
    this.alertActive.set(true);
    this.modal.show(msg, type, 'แจ้งเตือนเวลา');
    this.modal.confirmResult = () => {
      this.alertActive.set(false);
    };
  }

  resetAlerts() {
    this.notifiedKeep = false;
    this.notifiedSend = false;
  }

  testAlert(time: string, minutes: number) {
    const parts = time.split(':');
    const h = +parts[0];
    const m = +parts[1] - minutes;
    const alertTime = `${String((h + Math.floor(m / 60) + 24) % 24).padStart(2, '0')}:${String((m % 60 + 60) % 60).padStart(2, '0')}`;
    this.showAlert(`เหลือเวลาตัดเก็บอีก ${minutes} นาที (${time} น.) — ตัวอย่างการแจ้งเตือน`, 'warn');
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}

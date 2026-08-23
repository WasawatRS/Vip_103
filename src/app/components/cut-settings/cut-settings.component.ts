import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LotteryService, CutSettings } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';
import { AlertSchedulerService } from '../../services/alert-scheduler.service';

@Component({
  selector: 'app-cut-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card" style="border-top:4px solid var(--danger)">
      <header style="background:linear-gradient(135deg,#9f1239 0%,#e11d48 40%,#fb7185 100%)">
        <i class="fa-solid fa-clock" style="margin-right:.5rem"></i>
        ตั้งค่าตัดเก็บ/ตัดส่ง
      </header>
      <div class="body">
        <form (submit)="save($event)" style="max-width:32rem;display:flex;flex-direction:column;gap:1rem">

          <div class="alert-danger" style="display:flex;align-items:center;gap:.35rem;font-size:.9rem">
            <i class="fa-solid fa-bell"></i>
            ระบบจะแจ้งเตือนก่อนถึงเวลาตัดเก็บ/ตัดส่ง ตามจำนวนนาทีที่ตั้งไว้
          </div>

          <label style="display:block">
            <span class="label" style="display:block;margin-bottom:.3rem">
              <i class="fa-solid fa-shield" style="color:var(--danger);margin-right:.25rem"></i>เพดานตัดเก็บ (บาท/ตัว)
            </span>
            <input [(ngModel)]="cut.cutKeepLimit" name="cutKeepLimit" type="number" min="0" style="font-size:1.1rem">
          </label>

          <label style="display:block">
            <span class="label" style="display:block;margin-bottom:.3rem">
              <i class="fa-solid fa-clock" style="color:var(--danger);margin-right:.25rem"></i>เวลาตัดเก็บ
            </span>
            <input [(ngModel)]="cut.cutKeepTime" name="cutKeepTime" type="time" style="font-size:1.1rem">
          </label>

          <label style="display:block">
            <span class="label" style="display:block;margin-bottom:.3rem">
              <i class="fa-solid fa-paper-plane" style="color:var(--danger);margin-right:.25rem"></i>เวลาตัดส่ง
            </span>
            <input [(ngModel)]="cut.cutSendTime" name="cutSendTime" type="time" style="font-size:1.1rem">
          </label>

          <label style="display:block">
            <span class="label" style="display:block;margin-bottom:.3rem">
              <i class="fa-solid fa-bell" style="color:var(--accent);margin-right:.25rem"></i>แจ้งเตือนก่อน (นาที)
            </span>
            <input [(ngModel)]="cut.notifyMinutes" name="notifyMinutes" type="number" min="1" max="60" style="font-size:1.1rem">
            <span class="hint" style="font-size:.85rem;margin-top:.25rem;display:block">
              เช่น ตั้ง 5 นาที ถ้าเวลาตัดเก็บ 18:00 จะแจ้งเตือน 17:55
            </span>
          </label>

          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <button class="btn btn-primary" type="submit" style="padding:.65rem 1.8rem">
              <i class="fa-solid fa-floppy-disk" style="margin-right:.35rem"></i>บันทึก
            </button>
            <button class="btn btn-ghost" type="button" (click)="testAlert()" style="padding:.65rem 1.8rem">
              <i class="fa-solid fa-vial" style="margin-right:.35rem"></i>ทดสอบการแจ้งเตือน
            </button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class CutSettingsComponent {
  private lot = inject(LotteryService);
  private toast = inject(ToastService);
  private alertScheduler = inject(AlertSchedulerService);
  cut: CutSettings = { ...this.lot.cutSettings() };

  save(event: Event) {
    event.preventDefault();
    this.lot.setCutSettings({ ...this.cut });
    this.alertScheduler.resetAlerts();
    this.toast.show('บันทึกการตั้งค่าแล้ว');
  }

  testAlert() {
    this.alertScheduler.testAlert(this.cut.cutKeepTime, this.cut.notifyMinutes);
  }
}

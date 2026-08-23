import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LotteryService, Limits } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-limits',
  standalone: true,
  imports: [NgFor, FormsModule],
  template: `
    <section class="card sec-settings">
      <header>
        <i class="fa-solid fa-shield-halved" style="margin-right:.5rem"></i>
        ตั้งค่ายอดรับ/อั้นรายตัว
      </header>
      <div class="body">
        <div style="display:grid;gap:2rem">

          <!-- Limits Section -->
          <div>
            <div class="alert-info" style="display:flex;align-items:center;gap:.35rem;margin-bottom:1rem">
              <i class="fa-solid fa-circle-info"></i>
              กำหนดยอดรวมสูงสุดของแต่ละประเภท หากเกินยอด ระบบจะแจ้งเตือน
            </div>
            <form (submit)="save($event)" style="display:flex;flex-direction:column;gap:.65rem">
              <label *ngFor="let f of fields"
                style="display:flex;justify-content:space-between;align-items:center;gap:.75rem;background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:.6rem 1rem">
                <span class="label">{{ f.label }}</span>
                <input [ngModel]="getLimit(f.id)" (ngModelChange)="setLimit(f.id, $event)" [name]="f.id" type="number" min="0"
                  style="width:10rem;text-align:right;border-width:1px">
              </label>
              <div style="display:flex;gap:.5rem;padding-top:.35rem">
                <button class="btn btn-primary" type="submit" style="padding:.65rem 1.5rem">
                  <i class="fa-solid fa-check" style="margin-right:.35rem"></i>ตกลง
                </button>
                <button class="btn btn-ghost" type="button" (click)="reset()" style="padding:.65rem 1.5rem">
                  <i class="fa-solid fa-xmark" style="margin-right:.35rem"></i>ยกเลิก
                </button>
              </div>
            </form>
          </div>

          <!-- Blocked Numbers Section -->
          <div>
            <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:1rem;padding:.75rem 1rem;background:var(--danger-soft);border:2px solid #fecdd3;border-radius:12px">
              <i class="fa-solid fa-ban" style="color:var(--danger);font-size:1.1rem"></i>
              <h3 style="margin:0;font-size:1.05rem;font-weight:700;color:var(--danger)">ตั้งค่าเลขอั้น/ไม่รับ</h3>
            </div>
            <form style="display:flex;flex-direction:column;gap:.65rem">
              <label *ngFor="let b of blockedTypes"
                style="display:flex;align-items:center;gap:.75rem;background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:.6rem 1rem">
                <span style="width:7rem" class="label">{{ b }}</span>
                <input type="text" style="width:8rem;border-width:1px" placeholder="เลขที่อั้น">
                <label style="display:flex;align-items:center;gap:.4rem;font-size:.9rem;color:var(--ink-2)">
                  <input type="checkbox" style="min-height:auto;width:20px;accent-color:var(--primary)"> กลับเลข
                </label>
              </label>
              <button class="btn btn-primary" type="button" style="padding:.65rem 1.5rem;align-self:flex-start">
                <i class="fa-solid fa-check" style="margin-right:.35rem"></i>ตกลง
              </button>
            </form>
            <p style="margin-top:.75rem;color:var(--danger);font-weight:500;font-size:.9rem;display:flex;align-items:center;gap:.3rem">
              <i class="fa-solid fa-exclamation-circle"></i>
              เลขที่ระบุจะไม่สามารถคีย์เข้าระบบได้
            </p>
          </div>

        </div>
      </div>
    </section>
  `
})
export class LimitsComponent {
  private lot = inject(LotteryService);
  private toast = inject(ToastService);

  fields = [
    { id: 'three', label: 'สามตัวบน' }, { id: 'twoTop', label: 'สองตัวบน' },
    { id: 'threeTod', label: 'สามตัวโต๊ด' }, { id: 'runThree', label: 'สามตัววิ่ง' },
    { id: 'twoBottom', label: 'สองตัวล่าง' }, { id: 'runTwoTop', label: 'วิ่งสองตัวบน' },
    { id: 'runTwoBottom', label: 'วิ่งสองตัวล่าง' }
  ];
  blockedTypes = ['สามตัวบน','สามตัวโต๊ด','สองตัวบน','สองตัวล่าง'];

  limits: Limits = { ...this.lot.limits() };

  getLimit(id: string): number {
    return (this.limits as any)[id] || 0;
  }

  setLimit(id: string, value: string) {
    (this.limits as any)[id] = Number(value);
  }

  save(event: Event) {
    event.preventDefault();
    this.lot.setLimits({ ...this.limits });
    this.toast.show('บันทึกค่ารับ/อั้นแล้ว');
  }

  reset() {
    this.limits = { ...this.lot.limits() };
  }
}
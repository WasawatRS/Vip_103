import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LotteryService, Payout, Discount } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-payout-settings',
  standalone: true,
  imports: [NgFor, FormsModule],
  templateUrl: './payout-settings.component.html'
})
export class PayoutSettingsComponent {
  private lot = inject(LotteryService);
  private toast = inject(ToastService);

  payout: Payout = { ...this.lot.payout() };
  discount: Discount = { ...this.lot.discount() };

  payoutFields = [
    { id: 'three', label: 'สามตัวบน (บาทละ)' },
    { id: 'threeTod', label: 'สามตัวโต๊ด (บาทละ)' },
    { id: 'twoTop', label: 'สองตัวบน (บาทละ)' },
    { id: 'twoBottom', label: 'สองตัวล่าง (บาทละ)' },
    { id: 'runThree', label: 'วิ่ง 3 ตัว (บาทละ)' },
    { id: 'runTwoTop', label: 'วิ่ง 2 ตัวบน (บาทละ)' },
    { id: 'runTwoBottom', label: 'วิ่ง 2 ตัวล่าง (บาทละ)' }
  ];

  discountFields = [
    { id: 'three', label: 'สามตัวบน (%)' },
    { id: 'threeTod', label: 'สามตัวโต๊ด (%)' },
    { id: 'twoTop', label: 'สองตัวบน (%)' },
    { id: 'twoBottom', label: 'สองตัวล่าง (%)' },
    { id: 'runThree', label: 'วิ่ง 3 ตัว (%)' },
    { id: 'runTwoTop', label: 'วิ่ง 2 ตัวบน (%)' },
    { id: 'runTwoBottom', label: 'วิ่ง 2 ตัวล่าง (%)' }
  ];

  getVal(obj: Payout | Discount, id: string): number {
    return (obj as any)[id] || 0;
  }

  setVal(obj: Payout | Discount, id: string, value: string) {
    (obj as any)[id] = Number(value);
  }

  save(event?: Event) {
    event?.preventDefault();
    this.lot.setPayout({ ...this.payout });
    this.lot.setDiscount({ ...this.discount });
    this.toast.show('บันทึกอัตราจ่ายและส่วนลดแล้ว');
  }

  reset() {
    this.payout = { ...this.lot.payout() };
    this.discount = { ...this.lot.discount() };
  }
}

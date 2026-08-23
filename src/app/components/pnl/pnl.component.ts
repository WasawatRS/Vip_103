import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LotteryService, LotteryResult } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-pnl',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  templateUrl: './pnl.component.html'
})
export class PnlComponent {
  lot = inject(LotteryService);
  private toast = inject(ToastService);

  threeTop = '';
  twoTop = '';
  twoBottom = '';
  runThree = '';
  runTwo = '';

  get result() { return this.lot.result(); }
  get pnL() { return this.lot.checkResult(); }
  get hasResult() { return this.lot.result() !== null; }

  checkResult(event: Event) {
    event.preventDefault();
    if (!this.threeTop || !this.twoTop || !this.twoBottom) {
      this.toast.show('กรุณากรอกผลรางวัล 3 ตัวบน, 2 ตัวบน และ 2 ตัวล่าง', true);
      return;
    }
    const r: LotteryResult = {
      threeTop: this.threeTop,
      twoTop: this.twoTop,
      twoBottom: this.twoBottom,
      runThree: this.runThree.split(/[\s,]+/).filter(Boolean),
      runTwo: this.runTwo.split(/[\s,]+/).filter(Boolean)
    };
    this.lot.setResult(r);
    this.toast.show('ตรวจผลเรียบร้อยแล้ว');
  }

  clearResult() {
    this.lot.setResult(null);
    this.threeTop = ''; this.twoTop = ''; this.twoBottom = '';
    this.runThree = ''; this.runTwo = '';
    this.toast.show('ล้างผลรางวัลแล้ว');
  }
}

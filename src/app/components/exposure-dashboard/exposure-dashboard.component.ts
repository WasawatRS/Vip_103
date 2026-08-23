import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { LotteryService } from '../../services/lottery.service';

@Component({
  selector: 'app-exposure-dashboard',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './exposure-dashboard.component.html'
})
export class ExposureDashboardComponent {
  lot = inject(LotteryService);

  get exposure() { return this.lot.maxExposure(); }
  get totalExposure() { return this.lot.totalMaxExposure(); }
  get totalReceive() { return this.lot.totalNet(); }
  get safeProfit() { return this.totalReceive - this.totalExposure; }
  get riskLevel(): 'safe' | 'warn' | 'danger' {
    if (this.totalReceive === 0) return 'safe';
    const ratio = this.totalExposure / this.totalReceive;
    if (ratio < 0.5) return 'safe';
    if (ratio < 0.8) return 'warn';
    return 'danger';
  }
}

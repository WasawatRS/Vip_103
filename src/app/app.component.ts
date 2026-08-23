import { Component, inject, signal, computed } from '@angular/core';
import { ToastService } from './services/toast.service';
import { AlertSchedulerService } from './services/alert-scheduler.service';
import { AuthService } from './services/auth.service';
import { LoginComponent } from './components/login/login.component';
import { SummaryComponent } from './components/summary/summary.component';
import { EntryComponent } from './components/entry/entry.component';
import { LimitsComponent } from './components/limits/limits.component';
import { CutSettingsComponent } from './components/cut-settings/cut-settings.component';
import { PayoutSettingsComponent } from './components/payout-settings/payout-settings.component';
import { ExposureDashboardComponent } from './components/exposure-dashboard/exposure-dashboard.component';
import { PnlComponent } from './components/pnl/pnl.component';
import { ModalComponent } from './components/modal/modal.component';

interface ViewTheme {
  c1: string; c2: string; c3: string;
  soft: string;
  label: string;
  gradient: string;
  shadow: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    LoginComponent,
    SummaryComponent, EntryComponent, LimitsComponent,
    CutSettingsComponent,
    PayoutSettingsComponent, ExposureDashboardComponent, PnlComponent,
    ModalComponent
  ],
  template: `
    @if (!auth.isLoggedIn()) {
      <app-login />
    } @else {
    <!-- Top Navigation — สีดำ ปุ่มแต่ละตัวสีต่างกัน -->
    <nav style="position:sticky;top:0;z-index:100;background:#111827;box-shadow:0 2px 12px rgba(0,0,0,.3)">
      <div style="max-width:1600px;margin:0 auto;display:flex;align-items:center;gap:.5rem;padding:.6rem .75rem"
           class="nav-scroll">
        <div style="display:flex;flex-shrink:0;align-items:center;gap:.5rem;padding-right:1rem;margin-right:.25rem;border-right:1px solid rgba(255,255,255,.15)">
          <div style="width:40px;height:40px;background:rgba(255,255,255,.1);border-radius:10px;display:flex;align-items:center;justify-content:center">
            <i class="fa-solid fa-ticket" style="font-size:1.2rem;color:#fff"></i>
          </div>
          <div style="display:flex;flex-direction:column;line-height:1.2">
            <span style="font-size:1.2rem;font-weight:700;color:#fff">ระบบหวย</span>
            <span style="font-size:.7rem;color:rgba(255,255,255,.5);font-weight:500">{{ theme().label }}</span>
          </div>
        </div>
        <div style="display:flex;min-width:max-content;gap:.25rem;align-items:center">
          @for (item of navItems; track item.id) {
            <button (click)="setView(item.id)"
              class="nav-btn"
              [style.background]="view() === item.id ? item.color : 'transparent'"
              [style.color]="view() === item.id ? contrastColor(item.color) : item.color"
              [style.border]="view() === item.id ? '2px solid ' + item.color : '2px solid transparent'"
              style="border-radius:10px;padding:.6rem .9rem;font-weight:600;min-height:46px;transition:all .2s ease;font-size:.95rem">
              <i [class]="'fa-solid ' + item.icon" style="font-size:1rem"></i>{{ item.label }}
            </button>
          }

          <!-- Tools Dropdown -->
          <div style="position:relative">
            <button (click)="toolsOpen.set(!toolsOpen())"
              [style.background]="isToolView() ? '#64748b' : 'transparent'"
              [style.color]="'#fff'"
              style="border:2px solid transparent;border-radius:10px;padding:.6rem .9rem;font-weight:600;min-height:46px;cursor:pointer;display:flex;align-items:center;gap:.35rem;font-size:.95rem;transition:all .2s ease">
              <i class="fa-solid fa-toolbox" style="font-size:1rem"></i>เครื่องมือ
              <i [class]="toolsOpen() ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'" style="font-size:.75rem"></i>
            </button>
            @if (toolsOpen()) {
              <div (click)="$event.stopPropagation()" style="position:absolute;top:calc(100% + 6px);right:0;background:#1e293b;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.4);min-width:240px;overflow:hidden;z-index:200;border:1px solid rgba(255,255,255,.1);padding:.25rem">
                @for (tool of toolItems; track tool.id) {
                  <button (click)="setView(tool.id)"
                    [style.background]="view() === tool.id ? tool.color : 'transparent'"
                    [style.color]="view() === tool.id ? contrastColor(tool.color) : '#cbd5e1'"
                    style="display:flex;align-items:center;gap:.6rem;width:100%;padding:.7rem 1rem;border:none;text-align:left;cursor:pointer;font-weight:500;min-height:44px;border-radius:8px;transition:all .15s ease">
                    <i [class]="'fa-solid ' + tool.icon" style="font-size:1rem;width:20px;text-align:center"></i>
                    {{ tool.label }}
                  </button>
                }
              </div>
            }
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:.5rem;padding-left:.75rem;margin-left:auto;border-left:1px solid rgba(255,255,255,.15)">
          <button (click)="logout()" title="ออกจากระบบ"
            style="background:rgba(225,29,72,.2);color:#fb7185;border:1px solid rgba(225,29,72,.3);padding:.45rem .8rem;border-radius:8px;font-size:.9rem;min-height:auto;cursor:pointer;font-weight:600;transition:all .2s ease">
            <i class="fa-solid fa-right-from-bracket" style="margin-right:.25rem"></i>ออก
          </button>
        </div>
      </div>
    </nav>

    <main style="margin:0 auto;padding:1rem" (click)="toolsOpen.set(false)">
      @if (toast.visible()) {
        <div style="border-radius:12px;padding:.85rem 1.25rem;font-weight:500;display:flex;align-items:center;gap:.5rem;animation:fadeIn .2s ease"
          [style.background]="toast.isError() ? '#fef2f2' : '#ecfdf5'"
          [style.color]="toast.isError() ? '#b91c1c' : '#047857'"
          [style.border]="toast.isError() ? '2px solid #fecaca' : '2px solid #a7f3d0'"
          [style.box-shadow]="toast.isError() ? '0 4px 12px rgba(185,28,28,.1)' : '0 4px 12px rgba(5,150,105,.1)'">
          <i [class]="toast.isError() ? 'fa-solid fa-circle-xmark' : 'fa-solid fa-circle-check'" style="font-size:1.15rem"></i>
          {{ toast.message() }}
        </div>
      }

      <!-- Views -->
      @switch (view()) {
        @case ('summary') { <app-summary /> }
        @case ('entry') { <app-entry /> }
        @case ('exposure') { <app-exposure-dashboard /> }
        @case ('pnl') { <app-pnl /> }
        @case ('payout') { <app-payout-settings /> }
        @case ('limits') { <app-limits /> }
        @case ('cut') { <app-cut-settings /> }
      }
      <app-modal />
    </main>

    <!-- Floating Font Controls -->
    <div style="position:fixed;bottom:1.5rem;right:1.5rem;z-index:90;display:flex;flex-direction:column;align-items:center;gap:.5rem">
      <button (click)="fontUp()" title="เพิ่มขนาดอักษร"
        style="width:48px;height:48px;background:var(--primary);color:#fff;border:none;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(79,70,229,.35);transition:all .2s ease">
        <i class="fa-solid fa-plus" style="font-size:1.2rem"></i>
      </button>
      <div style="background:#1e293b;color:#fff;border-radius:10px;padding:.25rem .6rem;font-size:.8rem;font-weight:600;min-width:48px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.2)">
        {{ fontPercent() }}%
      </div>
      <button (click)="fontDown()" title="ลดขนาดอักษร"
        style="width:48px;height:48px;background:#64748b;color:#fff;border:none;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(100,116,139,.35);transition:all .2s ease">
        <i class="fa-solid fa-minus" style="font-size:1.2rem"></i>
      </button>
    </div>
    }
  `,
  styles: [`
    .nav-scroll::-webkit-scrollbar { height: 6px; }
    .nav-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,.3); border-radius: 9px; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class AppComponent {
  toast = inject(ToastService);
  auth = inject(AuthService);
  private alertScheduler = inject(AlertSchedulerService);
  toolsOpen = signal(false);

  view = signal('summary');

  private themes: Record<string, ViewTheme> = {
    summary:   { c1: '#4338ca', c2: '#4f46e5', c3: '#6366f1', soft: '#eef2ff', label: 'สรุปยอด', gradient: 'linear-gradient(135deg,#4338ca 0%,#4f46e5 40%,#6366f1 100%)', shadow: '0 4px 20px rgba(79,70,229,.25)' },
    entry:     { c1: '#075985', c2: '#0284c7', c3: '#0ea5e9', soft: '#e0f2fe', label: 'คีย์ข้อมูล', gradient: 'linear-gradient(135deg,#075985 0%,#0284c7 40%,#0ea5e9 100%)', shadow: '0 4px 20px rgba(2,132,199,.25)' },
    exposure:  { c1: '#92400e', c2: '#b45309', c3: '#d97706', soft: '#fffbeb', label: 'ประเมินความเสี่ยง', gradient: 'linear-gradient(135deg,#92400e 0%,#b45309 40%,#d97706 100%)', shadow: '0 4px 20px rgba(180,83,9,.25)' },
    pnl:       { c1: '#047857', c2: '#059669', c3: '#10b981', soft: '#ecfdf5', label: 'ตรวจผล/กำไร', gradient: 'linear-gradient(135deg,#047857 0%,#059669 40%,#10b981 100%)', shadow: '0 4px 20px rgba(5,150,105,.25)' },
    payout:    { c1: '#334155', c2: '#475569', c3: '#64748b', soft: '#f1f5f9', label: 'อัตราจ่าย/ส่วนลด', gradient: 'linear-gradient(135deg,#334155 0%,#475569 40%,#64748b 100%)', shadow: '0 4px 20px rgba(71,85,105,.25)' },
    limits:    { c1: '#92400e', c2: '#b45309', c3: '#d97706', soft: '#fffbeb', label: 'ยอดรับ/อั้น', gradient: 'linear-gradient(135deg,#92400e 0%,#b45309 40%,#d97706 100%)', shadow: '0 4px 20px rgba(180,83,9,.25)' },
    cut:       { c1: '#9f1239', c2: '#e11d48', c3: '#fb7185', soft: '#fff1f2', label: 'ตัดเก็บ/ตัดส่ง', gradient: 'linear-gradient(135deg,#9f1239 0%,#e11d48 40%,#fb7185 100%)', shadow: '0 4px 20px rgba(225,29,72,.25)' },
  };

  theme = computed<ViewTheme>(() => this.themes[this.view()] || this.themes['summary']);

  navItems = [
    { id: 'summary', icon: 'fa-house', label: 'สรุปยอด', color: '#4f46e5' },
    { id: 'entry', icon: 'fa-star', label: 'คีย์ข้อมูล', color: '#0284c7' },
    { id: 'cut', icon: 'fa-clock', label: 'ตัดเก็บ/ตัดส่ง', color: '#e11d48' },
    { id: 'limits', icon: 'fa-shield-halved', label: 'ยอดรับ/อั้น', color: '#d97706' },
  ];

  toolItems = [
    { id: 'exposure', icon: 'fa-chart-line', label: 'ประเมินความเสี่ยง', color: '#b45309' },
    { id: 'pnl', icon: 'fa-trophy', label: 'ตรวจผล/กำไร', color: '#059669' },
    { id: 'payout', icon: 'fa-coins', label: 'อัตราจ่าย/ส่วนลด', color: '#475569' },
  ];

  toolIds = this.toolItems.map(t => t.id);

  fontScale = Number(localStorage.getItem('fontScale') || 1);

  fontPercent(): number {
    return Math.round(this.fontScale * 100);
  }

  setView(id: string) {
    this.view.set(id);
    this.toolsOpen.set(false);
  }

  isToolView(): boolean {
    return this.toolIds.includes(this.view());
  }

  contrastColor(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55 ? '#1e293b' : '#ffffff';
  }

  logout() {
    this.auth.logout();
    this.view.set('summary');
  }

  constructor() {
    this.setFontSize();
  }

  setFontSize() {
    document.documentElement.style.fontSize = `${18 * this.fontScale}px`;
  }

  fontDown() {
    this.fontScale = Math.max(.9, this.fontScale - .1);
    localStorage.setItem('fontScale', String(this.fontScale));
    this.setFontSize();
  }

  fontUp() {
    this.fontScale = Math.min(1.4, this.fontScale + .1);
    localStorage.setItem('fontScale', String(this.fontScale));
    this.setFontSize();
  }
}

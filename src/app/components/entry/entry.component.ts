import { Component, inject, computed, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LotteryService, Entry } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';
import { ModalService } from '../../services/modal.service';
import { doorNumbers, doorLabel } from '../../services/door.util';
import { parseFastModeText } from '../../services/fast-mode.util';

@Component({
  selector: 'app-entry',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  templateUrl: './entry.component.html'
})
export class EntryComponent {
  lot = inject(LotteryService);
  private toast = inject(ToastService);
  private modal = inject(ModalService);

  isPastCutTime = computed(() => {
    const cut = this.lot.cutSettings();
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const parts = cut.cutKeepTime.split(':');
    const cutMin = (+parts[0]) * 60 + (+parts[1]);
    return currentMin >= cutMin;
  });

  modes = [
    { id: 'normal', icon: 'fa-pen', label: 'โหมดธรรมดา' },
    { id: 'special', icon: 'fa-wand-magic-sparkles', label: 'โหมดเลขพิเศษ' },
    { id: 'fast', icon: 'fa-bolt', label: 'โหมดแทงเร็ว' }
  ];

  entryMode = 'normal';

  showPopup = signal(false);
  selected = signal<Set<number>>(new Set());

  number = '';
  amountStr = '';
  quickText = '';

  amounts: Record<string, string> = { top: '', tod: '', run3top: '', run3bottom: '', run2top: '', run2bottom: '' };
  amountFields = [
    { id: 'top', label: 'บน' }, { id: 'tod', label: 'โต๊ด' },
    { id: 'run3top', label: 'วิ่ง 3 ตัวบน' }, { id: 'run3bottom', label: 'วิ่ง 3 ตัวล่าง' },
    { id: 'run2top', label: 'วิ่ง 2 ตัวบน' }, { id: 'run2bottom', label: 'วิ่ง 2 ตัวล่าง' }
  ];

  setMode(id: string) {
    this.entryMode = id;
  }

  openPopup() {
    this.selected.set(new Set());
    this.showPopup.set(true);
  }

  closePopup() {
    this.showPopup.set(false);
    this.selected.set(new Set());
  }

  toggleSelect(i: number) {
    const s = new Set(this.selected());
    if (s.has(i)) s.delete(i); else s.add(i);
    this.selected.set(s);
  }

  selectAll() {
    const s = new Set<number>();
    for (let i = 0; i < this.lot.entries().length; i++) s.add(i);
    this.selected.set(s);
  }

  unselectAll() {
    this.selected.set(new Set());
  }

  allSelected(): boolean {
    return this.lot.entries().length > 0 && this.selected().size === this.lot.entries().length;
  }

  isSelected(i: number): boolean {
    return this.selected().has(i);
  }

  deleteSelected() {
    const count = this.selected().size;
    if (count === 0) return;
    this.modal.showConfirm(`ต้องการลบ ${count} รายการที่เลือกใช่หรือไม่?`, 'warn');
    this.modal.confirmResult = (ok: boolean) => {
      if (ok) {
        const indices = [...this.selected()].sort((a, b) => b - a);
        indices.forEach(i => this.lot.removeEntry(i));
        this.selected.set(new Set());
        this.showPopup.set(false);
        this.toast.show(`ลบ ${count} รายการแล้ว`);
      }
    };
  }

  onQuickKeydown(event: KeyboardEvent) {
    if (event.key === '.') { event.preventDefault(); return; }
    if (event.key === 'Enter') {
      event.stopPropagation();
      if (event.ctrlKey) { event.preventDefault(); this.submit(event); }
    }
  }

  cancel() {
    this.number = ''; this.amountStr = ''; this.quickText = '';
    this.amounts = { top: '', tod: '', run3top: '', run3bottom: '', run2top: '', run2bottom: '' };
    this.toast.show('ล้างข้อมูลในฟอร์มแล้ว');
  }

  removeEntry(i: number) {
    this.lot.removeEntry(i);
    this.toast.show('ลบรายการแล้ว');
  }

  clearAllEntries() {
    this.modal.showConfirm('ต้องการล้างรายการทั้งหมดใช่หรือไม่?', 'warn');
    this.modal.confirmResult = (ok: boolean) => {
      if (ok) {
        this.lot.clearEntries();
        this.modal.show('ล้างข้อมูลทั้งหมดแล้ว', 'success');
      }
    };
  }

  submit(event: Event) {
    if (event) event.preventDefault();
    if (this.isPastCutTime()) {
      this.modal.showConfirm('ขณะนี้เลยเวลาตัดเก็บแล้ว ต้องการบันทึกต่อใช่หรือไม่?', 'warn');
      this.modal.confirmResult = (ok: boolean) => {
        if (ok) this.doSubmit();
      };
      return;
    }
    this.doSubmit();
  }

  private doSubmit() {

    const buyer = 'ไม่ได้ระบุ';
    const now = new Date();
    const time = now.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit' }) + ' ' +
      now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    let items: Entry[] = [];

    if (this.entryMode === 'fast') {
      const raw = this.quickText.trim();
      if (!raw) { this.toast.show('กรุณากรอกข้อมูล', true); return; }
      const parsed = parseFastModeText(raw);
      if (!parsed.length) { this.toast.show('ไม่สามารถอ่านข้อมูลได้ ตรวจสอบรูปแบบอีกครั้ง', true); return; }
      items = parsed.map(p => ({ ...p, user: 'User', buyer, time }));
    } else {
      const n = this.number.trim();
      if (!n) { this.toast.show('กรุณากรอกตัวเลข', true); return; }
      if (this.entryMode === 'special' && !/^\d{3,4}$/.test(n)) { this.modal.show('ประตู Auto ต้องกรอกเลข 3 หรือ 4 หลัก เช่น 323, 1234, 1123', 'error'); return; }

      let amountPairs: [string, number][];
      let numbers: string[];
      let type: string;

      if (this.entryMode === 'special') {
        const amt = +(this.amountStr || 0);
        amountPairs = [['บน', amt]];
        numbers = doorNumbers(n);
        type = doorLabel(n);
      } else {
        const isThree = n.length === 3;
        const toNum = (v: string) => +(v || 0);
        amountPairs = isThree ? [
          ['สามตัวบน', toNum(this.amounts['top'])], ['สามตัวโต๊ด', toNum(this.amounts['tod'])],
          ['วิ่งสามตัวบน', toNum(this.amounts['run3top'])], ['วิ่งสามตัวล่าง', toNum(this.amounts['run3bottom'])],
          ['วิ่งสองตัวบน', toNum(this.amounts['run2top'])], ['วิ่งสองตัวล่าง', toNum(this.amounts['run2bottom'])]
        ] : [
          ['สองตัวบน', toNum(this.amounts['top'])], ['สองตัวล่าง', toNum(this.amounts['tod'])],
          ['วิ่งสามตัวบน', toNum(this.amounts['run3top'])], ['วิ่งสามตัวล่าง', toNum(this.amounts['run3bottom'])],
          ['วิ่งสองตัวบน', toNum(this.amounts['run2top'])], ['วิ่งสองตัวล่าง', toNum(this.amounts['run2bottom'])]
        ];
        numbers = [n];
        type = '';
      }
      items = amountPairs.filter(x => x[1] > 0)
        .flatMap(x => numbers.map(num => ({
          number: num, amount: x[1], type: type || x[0], user: 'User', buyer, time
        })));
    }

    if (!items.length) { this.modal.show('กรุณากรอกจำนวนเงินอย่างน้อย 1 ช่อง', 'warn'); return; }

    const limitMsg = this.checkLimits(items);
    if (limitMsg) {
      this.modal.showConfirm(limitMsg, 'warn');
      this.modal.confirmResult = (ok: boolean) => {
        if (ok) {
          this.lot.addEntries(items);
          this.modal.show(`บันทึก ${items.length} รายการแล้ว`, 'success');
          this.resetForm();
        }
      };
      return;
    }

    this.lot.addEntries(items);
    this.modal.show(`บันทึก ${items.length} รายการแล้ว`, 'success');
    this.resetForm();
  }

  resetForm() {
    this.number = '';
    this.amountStr = '';
    this.quickText = '';
    this.amounts = { top: '', tod: '', run3top: '', run3bottom: '', run2top: '', run2bottom: '' };
  }

  checkLimits(items: Entry[]): string | null {
    const limits = this.lot.limits();
    const typeLimitMap: Record<string, { limit: number; label: string }> = {
      'สามตัวบน': { limit: limits.three, label: 'สามตัวบน' },
      'สามตัวล่าง': { limit: limits.three, label: 'สามตัวล่าง' },
      'สามตัวโต๊ด': { limit: limits.threeTod, label: 'สามตัวโต๊ด' },
      'วิ่งสามตัว': { limit: limits.runThree, label: 'วิ่งสามตัว' },
      'วิ่งสามตัวบน': { limit: limits.runThree, label: 'วิ่งสามตัวบน' },
      'วิ่งสามตัวล่าง': { limit: limits.runThree, label: 'วิ่งสามตัวล่าง' },
      'สองตัวบน': { limit: limits.twoTop, label: 'สองตัวบน' },
      'สองตัวล่าง': { limit: limits.twoBottom, label: 'สองตัวล่าง' },
      'วิ่งสองตัวบน': { limit: limits.runTwoTop, label: 'วิ่งสองตัวบน' },
      'วิ่งสองตัวล่าง': { limit: limits.runTwoBottom, label: 'วิ่งสองตัวล่าง' },
      '3 ประตู': { limit: limits.three, label: 'ประตู 3 หลัก' },
      '6 ประตู': { limit: limits.three, label: 'ประตู 3 หลัก' },
      '12 ประตู': { limit: limits.three, label: 'ประตู 4 หลัก' },
      '24 ประตู': { limit: limits.three, label: 'ประตู 4 หลัก' },
    };
    const existing = new Map<string, number>();
    this.lot.entries().forEach(e => {
      const key = e.number + '|' + e.type;
      existing.set(key, (existing.get(key) || 0) + e.amount);
    });
    const newAmounts = new Map<string, number>();
    for (const item of items) {
      const key = item.number + '|' + item.type;
      newAmounts.set(key, (newAmounts.get(key) || 0) + item.amount);
    }
    for (const [key, newAmt] of newAmounts) {
      const [num, type] = key.split('|');
      const cfg = typeLimitMap[type];
      if (!cfg) continue;
      const oldAmt = existing.get(key) || 0;
      const total = oldAmt + newAmt;
      if (total > cfg.limit) {
        return `ตัวเลข ${num} (${cfg.label}) ยอด ${total.toLocaleString()} เกินยอดรับ ${cfg.limit.toLocaleString()} บาท`;
      }
    }
    return null;
  }
}

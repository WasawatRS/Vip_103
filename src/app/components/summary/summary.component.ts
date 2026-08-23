import { Component, inject, signal, computed } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { LotteryService, Entry } from '../../services/lottery.service';
import { ToastService } from '../../services/toast.service';
import { ModalService } from '../../services/modal.service';

interface FilterGroup {
  id: string;
  label: string;
  icon: string;
  types: string[];
}

interface TableData {
  type: string;
  total: number;
  entries: Entry[];
}

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './summary.component.html'
})
export class SummaryComponent {
  private lot = inject(LotteryService);
  private toast = inject(ToastService);
  private modal = inject(ModalService);

  activeFilter = signal('all');
  filterOpen = signal(false);

  filterGroups: FilterGroup[] = [
    { id: 'all', label: 'ทั้งหมด', icon: 'fa-list', types: [] },
    { id: 'two', label: 'สองตัว', icon: 'fa-hashtag', types: ['สองตัวบน', 'สองตัวล่าง'] },
    { id: 'three', label: 'สามตัว', icon: 'fa-hashtag', types: ['สามตัวบน', 'สามตัวล่าง', 'สามตัวโต๊ด'] },
    { id: 'run2', label: 'วิ่งสองตัว', icon: 'fa-person-running', types: ['วิ่งสองตัวบน', 'วิ่งสองตัวล่าง'] },
    { id: 'run3', label: 'วิ่งสามตัว', icon: 'fa-person-running', types: ['วิ่งสามตัวบน', 'วิ่งสามตัวล่าง'] },
  ];

  currentGroup = computed(() => this.filterGroups.find(g => g.id === this.activeFilter()) || this.filterGroups[0]);

  allEntries = computed(() => this.lot.entries());

  tables = computed<TableData[]>(() => {
    const group = this.currentGroup();
    const all = this.allEntries();
    if (group.types.length === 0) {
      const summary = this.lot.summaryValues();
      return summary.cats.map((cat, i) => ({
        type: cat,
        total: summary.values[i],
        entries: all.filter(e => e.type === cat)
      }));
    }
    return group.types.map(type => ({
      type,
      total: all.filter(e => e.type === type).reduce((s, e) => s + Number(e.amount || 0), 0),
      entries: all.filter(e => e.type === type)
    }));
  });

  grandTotal = computed(() => this.tables().reduce((s, t) => s + t.total, 0));
  totalEntries = computed(() => {
    const group = this.currentGroup();
    if (group.types.length === 0) return this.allEntries().length;
    return this.allEntries().filter(e => group.types.includes(e.type)).length;
  });

  cutLimit = computed(() => this.lot.cutSettings().cutKeepLimit);

  cutKeepList = computed<{ number: string; type: string; totalAmount: number; keepAmount: number; sendAmount: number }[]>(() => {
    const limit = this.cutLimit();
    const group = this.currentGroup();
    const entries = group.types.length === 0 ? this.allEntries() : this.allEntries().filter(e => group.types.includes(e.type));
    const grouped = new Map<string, { type: string; totalAmount: number }>();
    entries.forEach(e => {
      const key = e.number + '|' + e.type;
      const ex = grouped.get(key);
      if (ex) ex.totalAmount += e.amount;
      else grouped.set(key, { type: e.type, totalAmount: e.amount });
    });
    return [...grouped.entries()]
      .map(([key, v]) => {
        const num = key.split('|')[0];
        const keep = Math.min(v.totalAmount, limit);
        return { number: num, type: v.type, totalAmount: v.totalAmount, keepAmount: keep, sendAmount: v.totalAmount - keep };
      })
      .sort((a, b) => b.totalAmount - a.totalAmount);
  });

  cutSendList = computed(() => this.cutKeepList().filter(item => item.sendAmount > 0));
  cutKeepTotal = computed(() => this.cutKeepList().reduce((s, i) => s + i.keepAmount, 0));
  cutSendTotal = computed(() => this.cutSendList().reduce((s, i) => s + i.sendAmount, 0));

  setFilter(id: string) { this.activeFilter.set(id); this.filterOpen.set(false); }
  toggleFilter() { this.filterOpen.update(v => !v); }
  closeFilter() { this.filterOpen.set(false); }

  removeEntry(entry: Entry) {
    const idx = this.allEntries().findIndex(e => e === entry);
    if (idx >= 0) {
      this.lot.removeEntry(idx);
      this.toast.show('ลบรายการแล้ว');
    }
  }

  clearData() {
    this.modal.showConfirm('ต้องการล้างรายการทั้งหมดใช่หรือไม่?', 'warn');
    this.modal.confirmResult = (ok: boolean) => {
      if (ok) {
        this.lot.clearEntries();
        this.modal.show('ล้างข้อมูลแล้ว', 'success');
      }
    };
  }

  exportExcel() {
    const rows = [['ประเภทหวย','ตัวเลข','จำนวนเงิน','วัน/เวลา'],
      ...this.tables().flatMap(t => t.entries.map(e => [e.type, e.number, e.amount, e.time]))];
    const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `สรุปยอดหวย-${new Date().toISOString().slice(0,10)}.csv`;
    link.click(); URL.revokeObjectURL(link.href);
    this.toast.show('ส่งออกไฟล์ Excel แล้ว');
  }

  exportPdf() {
    const html2pdf = (window as any).html2pdf;
    if (!html2pdf) { this.toast.show('ไม่พบตัวช่วยสร้าง PDF กรุณาเชื่อมต่ออินเทอร์เน็ต', true); return; }
    const tables = this.tables();
    const total = this.grandTotal();
    const today = new Date().toLocaleDateString('th-TH');
    const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, (c: string) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'} as Record<string,string>)[c]);
    const tableHtml = tables.map(t => `
      <h2 style="font-size:18px;margin:18px 0 6px">${esc(t.type)} — ${t.total.toLocaleString()} บาท (${t.entries.length} รายการ)</h2>
      <table><thead><tr><th>#</th><th>เลข</th><th>ยอด</th><th>เวลา</th></tr></thead>
      <tbody>${t.entries.slice(0,30).map((e, i) => `<tr><td>${i+1}</td><td>${esc(e.number)}</td><td>${Number(e.amount).toLocaleString()}</td><td>${esc(e.time)}</td></tr>`).join('') || '<tr><td colspan="4">ไม่มีรายการ</td></tr>'}</tbody></table>
    `).join('');
    const html = `<!doctype html><html><head><meta charset="UTF-8"><style>
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:Sarabun,sans-serif;font-size:16px;color:#000;background:#fff}
      h1{text-align:center;font-size:22px;margin-bottom:8px}
      .date{text-align:center;font-size:14px;margin-bottom:18px;color:#333}
      table{width:100%;border-collapse:collapse;margin-bottom:8px}
      th,td{border:1.5px solid #000;padding:6px;text-align:center;font-size:14px}
      th{background:#000;color:#fff}
      .grand{text-align:center;font-size:20px;font-weight:bold;margin-top:18px}
    </style></head><body>
      <h1>สรุปยอดหวย ออนไลน์</h1>
      <div class="date">วันที่ ${today} — ตัวกรอง: ${esc(this.currentGroup().label)}</div>
      ${tableHtml}
      <div class="grand">ยอดรวมทั้งหมด ${total.toLocaleString()} บาท</div>
    </body></html>`;
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    html2pdf().set({
      margin: 10, filename: `สรุปยอดหวย-${new Date().toISOString().slice(0,10)}.pdf`,
      image: { type: 'jpeg', quality: .98 }, html2canvas: { scale: 2, backgroundColor: '#fff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    }).from(container).save().then(() => { container.remove(); this.toast.show('ส่งออกไฟล์ PDF แล้ว'); });
  }

  goToLimits() {}

  exportKeepExcel() {
    const list = this.cutKeepList();
    if (!list.length) { this.toast.show('ไม่มีรายการนำเก็บ', true); return; }
    const rows = [['ตัวเลข','ประเภท','ยอดรวม','นำเก็บ'],
      ...list.map(i => [i.number, i.type, i.totalAmount, i.keepAmount])];
    rows.push(['', '', 'รวม', this.cutKeepTotal()]);
    const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `นำเก็บ-${new Date().toISOString().slice(0,10)}.csv`;
    link.click(); URL.revokeObjectURL(link.href);
    this.toast.show('ส่งออกรายการนำเก็บแล้ว');
  }

  exportSendExcel() {
    const list = this.cutSendList();
    if (!list.length) { this.toast.show('ไม่มีรายการนำส่ง', true); return; }
    const rows = [['ตัวเลข','ประเภท','นำส่ง'],
      ...list.map(i => [i.number, i.type, i.sendAmount])];
    rows.push(['', 'รวมทั้งหมด', this.cutSendTotal()]);
    const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `นำส่ง-${new Date().toISOString().slice(0,10)}.csv`;
    link.click(); URL.revokeObjectURL(link.href);
    this.toast.show('ส่งออกรายการนำส่งแล้ว');
  }
}

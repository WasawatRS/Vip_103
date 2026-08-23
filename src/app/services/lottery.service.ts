import { Injectable, signal } from '@angular/core';

export interface Entry {
  number: string;
  amount: number;
  type: string;
  user: string;
  buyer: string;
  time: string;
}

export interface Limits {
  three: number; twoTop: number; twoBottom: number;
  runTwoTop: number; runTwoBottom: number; threeTod: number; runThree: number;
}

export interface Payout {
  twoTop: number; twoBottom: number; three: number; threeTod: number;
  runThree: number; runTwoTop: number; runTwoBottom: number;
}

export interface Discount {
  twoTop: number; twoBottom: number; three: number; threeTod: number;
  runThree: number; runTwoTop: number; runTwoBottom: number;
}

export interface CutSettings {
  cutKeepLimit: number; cutKeepTime: string; cutSendTime: string;
  notifyMinutes: number;
}

export interface LotteryResult {
  threeTop: string; twoTop: string; twoBottom: string;
  runThree: string[]; runTwo: string[];
}

interface State {
  entries: Entry[];
  limits: Limits;
  payout: Payout;
  discount: Discount;
  cutSettings: CutSettings;
  result: LotteryResult | null;
}

const STORE_KEY = 'vipLotteryData';

const DEFAULT_PAYOUT: Payout = {
  twoTop: 70, twoBottom: 70, three: 550, threeTod: 100, runThree: 3, runTwoTop: 10, runTwoBottom: 10
};
const DEFAULT_DISCOUNT: Discount = {
  twoTop: 0, twoBottom: 0, three: 0, threeTod: 0, runThree: 0, runTwoTop: 0, runTwoBottom: 0
};
const DEFAULT_CUT: CutSettings = { cutKeepLimit: 100, cutKeepTime: '18:00', cutSendTime: '20:00', notifyMinutes: 5 };

@Injectable({ providedIn: 'root' })
export class LotteryService {
  private state: State = this.load();
  entries = signal<Entry[]>([]);
  limits = signal<Limits>(this.state.limits);
  payout = signal<Payout>(this.state.payout);
  discount = signal<Discount>(this.state.discount);
  cutSettings = signal<CutSettings>(this.state.cutSettings);
  result = signal<LotteryResult | null>(this.state.result);

  constructor() {
    this.entries.set(this.state.entries);
  }

  private load(): State {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const s = JSON.parse(saved);
      if (!s.entries) s.entries = [];
      s.entries.forEach((e: Entry) => {
        e.user = 'User';
        if (!e.buyer || e.buyer === 'User') e.buyer = 'ไม่ได้ระบุ';
      });
      return {
        entries: s.entries,
        limits: s.limits || { three: 3000, twoTop: 10000, twoBottom: 10000, runTwoTop: 15000, runTwoBottom: 15000, threeTod: 2000, runThree: 5000 },
        payout: s.payout || { ...DEFAULT_PAYOUT },
        discount: s.discount || { ...DEFAULT_DISCOUNT },
        cutSettings: s.cutSettings || { ...DEFAULT_CUT },
        result: s.result || null
      };
    }
    return {
      entries: [],
      limits: { three: 3000, twoTop: 10000, twoBottom: 10000, runTwoTop: 15000, runTwoBottom: 15000, threeTod: 2000, runThree: 5000 },
      payout: { ...DEFAULT_PAYOUT },
      discount: { ...DEFAULT_DISCOUNT },
      cutSettings: { ...DEFAULT_CUT },
      result: null
    };
  }

  save() {
    const s: State = {
      entries: this.entries(), limits: this.limits(),
      payout: this.payout(), discount: this.discount(),
      cutSettings: this.cutSettings(), result: this.result()
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  }

  addEntries(items: Entry[]) {
    this.entries.update(list => [...items, ...list]);
    this.save();
  }

  removeEntry(index: number) {
    const list = [...this.entries()];
    list.splice(index, 1);
    this.entries.set(list);
    this.save();
  }

  clearEntries() {
    this.entries.set([]);
    this.save();
  }

  setLimits(limits: Limits) {
    this.limits.set(limits);
    this.save();
  }

  setPayout(p: Payout) { this.payout.set(p); this.save(); }
  setDiscount(d: Discount) { this.discount.set(d); this.save(); }
  setCutSettings(c: CutSettings) { this.cutSettings.set(c); this.save(); }
  setResult(r: LotteryResult | null) { this.result.set(r); this.save(); }

  private payoutMap(): Record<string, number> {
    const p = this.payout();
    return {
      'สองตัวบน': p.twoTop, 'สองตัวล่าง': p.twoBottom, 'สามตัวบน': p.three,
      'สามตัวโต๊ด': p.threeTod, 'วิ่งสามตัว': p.runThree,
      'วิ่งสามตัวบน': p.runThree, 'วิ่งสามตัวล่าง': p.runThree,
      'วิ่งสองตัวบน': p.runTwoTop, 'วิ่งสองตัวล่าง': p.runTwoBottom
    };
  }

  private discountMap(): Record<string, number> {
    const d = this.discount();
    return {
      'สองตัวบน': d.twoTop, 'สองตัวล่าง': d.twoBottom, 'สามตัวบน': d.three,
      'สามตัวโต๊ด': d.threeTod, 'วิ่งสามตัว': d.runThree,
      'วิ่งสามตัวบน': d.runThree, 'วิ่งสามตัวล่าง': d.runThree,
      'วิ่งสองตัวบน': d.runTwoTop, 'วิ่งสองตัวล่าง': d.runTwoBottom
    };
  }

  discountAmount(entry: Entry): number {
    const pct = this.discountMap()[entry.type] || 0;
    return Math.round(entry.amount * pct / 100);
  }

  netAmount(entry: Entry): number {
    return entry.amount - this.discountAmount(entry);
  }

  totalNet(): number {
    return this.entries().reduce((s, e) => s + this.netAmount(e), 0);
  }

  totalDiscount(): number {
    return this.entries().reduce((s, e) => s + this.discountAmount(e), 0);
  }

  maxExposure(): { number: string; type: string; totalAmount: number; payout: number; maxPay: number }[] {
    const pm = this.payoutMap();
    const limit = this.cutSettings().cutKeepLimit;
    const grouped = new Map<string, { type: string; totalAmount: number }>();
    this.entries().forEach(e => {
      const key = e.number + '|' + e.type;
      const existing = grouped.get(key);
      if (existing) existing.totalAmount += e.amount;
      else grouped.set(key, { type: e.type, totalAmount: e.amount });
    });
    return [...grouped.entries()].map(([key, val]) => {
      const num = key.split('|')[0];
      const payout = pm[val.type] || 0;
      const kept = Math.min(val.totalAmount, limit);
      const maxPay = kept * payout;
      return { number: num, type: val.type, totalAmount: val.totalAmount, payout, maxPay };
    }).sort((a, b) => b.maxPay - a.maxPay);
  }

  totalMaxExposure(): number {
    return this.maxExposure().reduce((s, e) => s + e.maxPay, 0);
  }

  checkResult(): {
    winners: { number: string; type: string; amount: number; payout: number; pay: number; buyer: string }[];
    totalReceive: number; totalPay: number; netProfit: number;
  } {
    const r = this.result();
    if (!r) return { winners: [], totalReceive: 0, totalPay: 0, netProfit: 0 };
    const pm = this.payoutMap();
    const limit = this.cutSettings().cutKeepLimit;
    const winners: { number: string; type: string; amount: number; payout: number; pay: number; buyer: string }[] = [];
    const isWin = (e: Entry): boolean => {
      const num = e.number;
      switch (e.type) {
        case 'สามตัวบน': return num === r.threeTop;
        case 'สองตัวบน': return num === r.twoTop;
        case 'สองตัวล่าง': return num === r.twoBottom;
        case 'วิ่งสามตัว': return r.runThree.includes(num);
        case 'วิ่งสามตัวบน': return r.runThree.includes(num);
        case 'วิ่งสามตัวล่าง': return r.runThree.includes(num);
        case 'วิ่งสองตัวบน': return r.runTwo.includes(num);
        case 'วิ่งสองตัวล่าง': return r.runTwo.includes(num);
        case 'สามตัวโต๊ด':
          return num.split('').every(d => r.threeTop.includes(d)) && num !== r.threeTop;
        default: return false;
      }
    };
    this.entries().forEach(e => {
      if (isWin(e)) {
        const payout = pm[e.type] || 0;
        const kept = Math.min(e.amount, limit);
        const pay = kept * payout;
        winners.push({ number: e.number, type: e.type, amount: e.amount, payout, pay, buyer: e.buyer });
      }
    });
    const totalReceive = this.totalNet();
    const totalPay = winners.reduce((s, w) => s + w.pay, 0);
    return { winners, totalReceive, totalPay, netProfit: totalReceive - totalPay };
  }

  summaryValues(): { cats: string[]; values: number[]; total: number } {
    const cats = ['สองตัวบน','สองตัวล่าง','วิ่งสองตัวบน','วิ่งสองตัวล่าง','สามตัวบน','สามตัวล่าง','สามตัวโต๊ด','วิ่งสามตัวบน','วิ่งสามตัวล่าง'];
    const values = cats.map(type =>
      this.entries().filter(e => e.type === type).reduce((s, e) => s + Number(e.amount || 0), 0)
    );
    const total = values.reduce((a, b) => a + b, 0);
    return { cats, values, total };
  }
}
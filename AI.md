# AI.md — ระบบเจ้ามือหวยรายย่อย VIP

## ภาพรวมโครงการ

เว็บแอปพลิเคชันสำหรับเจ้ามือหวยรายย่อย ใช้บันทึกและสรุปยอดแทงหวย มี UI ขนาดใหญ่เหมาะสำหรับผู้สูงอายุ ใช้ Angular 17 (Standalone Components) ไม่มี backend ข้อมูลเก็บใน `localStorage`

**ที่อยู่โปรเจกต์:** `C:\Users\Admin\Downloads\web\web101\`

---

## เทคโนโลยีที่ใช้

| เทคโนโลยี | เวอร์ชัน | หมายเหตุ |
|-----------|---------|---------|
| Angular | ^19.0.0 | Standalone Components ทั้งหมด |
| TypeScript | ~5.8.0 | strict mode |
| Zone.js | ~0.15.0 | |
| Font Awesome | 6.5.2 | CDN โหลดจาก index.html |
| Sarabun Font | Google Fonts | ฟอนต์ไทยสำหรับ UI |
| html2pdf.js | 0.10.1 | CDN สำหรับ export PDF |

---

## โครงสร้างไฟล์

```
web101/
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
└── src/
    ├── index.html              ← entry HTML, โหลด Font Awesome + html2pdf.js + Sarabun
    ├── main.ts                 ← bootstrapApplication(AppComponent)
    ├── styles.css              ← Design system (CSS variables, classes หลัก)
    └── app/
        ├── app.component.ts    ← Root component: nav, view switching, font scaling, toast
        ├── services/
        │   ├── lottery.service.ts   ← State management ด้วย signal + localStorage
        │   ├── toast.service.ts     ← Toast notification (auto-hide 3.2s)
        │   ├── modal.service.ts     ← Popup modal (warn/error/info/success)
        │   └── door.util.ts         ← คำนวณประตูเลข (permutations, combinations)
        └── components/
            ├── entry/entry.component.ts           ← Logic (3 โหมด + ตารางล่าสุด)
            ├── entry/entry.component.html         ← Template HTML (แยกไฟล์)
            ├── summary/summary.component.ts       ← สรุปยอด + Export PDF/Excel
            ├── limits/limits.component.ts         ← ตั้งค่ายอดรับ/อั้น + เลขอั้น
            ├── buyers/buyers.component.ts         ← แสดงข้อมูลผู้ใช้ (read-only)
            ├── close-settings/close-settings.component.ts  ← เปิด/ปิดรับแทง
            ├── cut-settings/cut-settings.component.ts      ← ตั้งเวลาตัดเก็บ/ตัดส่ง
            └── modal/modal.component.ts           ← Modal popup UI
```

---

## Design System (styles.css)

### CSS Variables

```css
--primary: #0d9488;        /* teal-600 สีหลัก */
--primary-dark: #0f766e;
--primary-light: #ccfbf1;
--primary-soft: #f0fdfa;
--accent: #f59e0b;         /* amber-500 เน้น */
--danger: #e11d48;         /* rose-600 ลบ/ปิด */
--danger-soft: #fff1f2;
--info: #0284c7;           /* sky-600 ข้อมูล */
--info-soft: #e0f2fe;
--success: #059669;        /* เปิดรับ */
--success-soft: #ecfdf5;
--ink: #0f172a;            /* ข้อความหลัก */
--ink-2: #334155;          /* ข้อความรอง */
--muted: #64748b;          /* ข้อความจาง */
--line: #e2e8f0;           /* เส้น border */
--bg: #f6f8f7;             /* พื้นหลัง */
--card: #ffffff;
--radius: 16px;
--shadow: 0 8px 24px rgba(15, 23, 42, .08);
```

### CSS Classes ที่ใช้บ่อย

| Class | ใช้ทำอะไร |
|-------|----------|
| `.card` | Container หลักของทุก view |
| `.btn` | Base button |
| `.btn-primary` | ปุ่มสีเขียว (ตกลง/บันทึก) |
| `.btn-danger` | ปุ่มสีแดง (ลบ/ปิด) |
| `.btn-warn` | ปุ่มสีเหลือง (ล้างข้อมูล) |
| `.btn-info` | ปุ่มสีฟ้า (ข้อมูล) |
| `.btn-ghost` | ปุ่มโปร่ง (ยกเลิก) |
| `.door-btn` | ปุ่มประตูเลข Auto |
| `.alert-warn` | กล่องเตือนสีเหลือง |
| `.alert-info` | กล่องข้อมูลสีฟ้า |
| `.alert-danger` | กล่องเตือนสีแดง |
| `.badge` / `.badge-blue` | Label ประเภทหวย |
| `.table-head` / `.table-row` | ตาราง |
| `.label` / `.hint` | ข้อความ label |

---

## Services

### LotteryService (`lottery.service.ts`)

State management หลักของแอป ใช้ Angular Signal

```typescript
interface Entry {
  number: string;    // เลขหวย เช่น "123", "45"
  amount: number;    // จำนวนเงิน
  type: string;      // ประเภท เช่น "บน", "ล่าง", "โต๊ด", "ประตู Auto (6 ประตู)"
  user: string;      // กำหนดเป็น "User" ตลอด
  buyer: string;     // ชื่อผู้ซื้อ (ไม่บังคับ, ถ้าว่าง = "ไม่ได้ระบุ")
  time: string;      // วันเวลาที่บันทึก
}

interface Limits {
  three: number;      // สามตัวบน (default: 3000)
  twoTop: number;     // สองตัวบน (default: 10000)
  twoBottom: number;  // สองตัวล่าง (default: 10000)
  runTwoTop: number;  // วิ่งสองตัวบน (default: 15000)
  runTwoBottom: number; // วิ่งสองตัวล่าง (default: 15000)
  threeTod: number;   // สามตัวโต๊ด (default: 2000)
  runThree: number;   // สามตัววิ่ง (default: 5000)
}
```

**Methods:**
- `addEntries(items)` — เพิ่มรายการ (insert ใหม่ไว้บนสุด)
- `removeEntry(index)` — ลบรายการตาม index
- `clearEntries()` — ล้างทั้งหมด
- `setLimits(limits)` — บันทึกค่ารับ/อั้น
- `toggleClosed()` — สลับสถานะเปิด/ปิดรับ
- `summaryValues()` — คำนวณยอดรวมตาม 8 ประเภท
- `save()` — เขียนลง `localStorage` key: `vipLotteryData`

### ToastService (`toast.service.ts`)

```typescript
show(msg: string, error = false)  // แสดง toast 3.2 วินาที แล้วหาย
```

### ModalService (`modal.service.ts`)

```typescript
show(message: string, type: ModalType = 'warn', title?: string)
// type: 'warn' | 'error' | 'info' | 'success'
close()
```

### door.util.ts — คำนวณประตูเลข

```typescript
uniquePermutations("123")  // → ["123","132","213","231","312","321"] (6 ชุด)
uniquePermutations("122")  // → ["122","212","221"] (3 ชุด, ตัวซ้ำลด)

combinations(["1","2","3","4"], 3)
// → [["1","2","3"],["1","2","4"],["1","3","4"],["2","3","4"]] (4 ชุด)

doorNumbers("123")  // → uniquePermutations("123") = 6 ประตู
doorNumbers("1234") // → combos of 3 from 4 × permutations = 24 ประตู
doorLabel("123")    // → "6 ประตู"
doorLabel("1234")   // → "24 ประตู"
```

---

## Components

### AppComponent (Root)

**หน้าที่:**
- Nav bar แบบ sticky (gradient สีเขียว)
- สลับ view 6 หน้า: สรุปยอด, คีย์ข้อมูล, ตั้งค่าปิดรับ, ตั้งค่าตัดเก็บ/ตัดส่ง, ตั้งค่ายอดรับ/อั้น, ผู้ใช้/สิทธิ์
- Font scaling (A−/A+) บันทึกใน `localStorage` key: `fontScale` (0.9–1.4)
- Toast notification bar

### EntryComponent — คีย์ข้อมูล

**3 โหมด:**

1. **โหมดธรรมดา** — กรอกตัวเลข + เลือกประเภทแทง (บน/ล่าง/โต๊ด/วิ่ง)
2. **โหมดเลขพิเศษ** — ประตูเลข Auto (ต้องกดปุ่มประตูก่อน)
3. **โหมดแทงเร็ว** — กรอกข้อความหลายบรรทัด, Ctrl+Enter เพื่อส่ง

**Enter Key Navigation (โหมดธรรมดา):**
`ผู้ซื้อ` → `ตัวเลข` → `บน` → `ล่าง` → `โต๊ด` → `วิ่ง 3 ตัว` → `วิ่ง 2 ตัวบน` → `วิ่ง 2 ตัวล่าง` → **Submit**

**Enter Key Navigation (โหมดเลขพิเศษ):**
`ผู้ซื้อ` → `ตัวเลข` → `จำนวนเงิน` → **Submit**

**Validation:**
- ต้องกรอกตัวเลขก่อนส่ง
- โหมดเลขพิเศษ: ต้องกดปุ่มประตูก่อน + กรอกเลข 3-4 หลัก
- ต้องกรอกจำนวนเงินอย่างน้อย 1 ช่อง
- ถ้าปิดรับแทงแล้ว จะแจ้งเตือนและไม่รับคีย์

**ตารางรายการล่าสุด:**
- แสดงสูงสุด 50 รายการ (ใหม่สุดอยู่บน)
- มีปุ่มลบรายตัว + ปุ่มลบทั้งหมด (มี confirm)
- แสดง badge ประเภทหวย, เลข, จำนวนเงิน, เวลา, ผู้ซื้อ

### SummaryComponent — สรุปยอด

- Tab 5 ประเภท: ซื้อ, วิ่ง, เลขสองตัว, เลขสามตัว, ทั้งหมด
- ตาราง summary แสดง 8 คอลัมน์ (สองตัวบน/ล่าง, วิ่งสองตัวบน/ล่าง, สามตัวบน/ล่าง/โต๊ด, วิ่งสามตัว)
- ปุ่ม: ล้างข้อมูล, Export PDF (黑白), Export Excel (CSV), ตั้งค่ายอดรับ/อั้น

### LimitsComponent — ตั้งค่ายอดรับ/อั้น

- ฟอร์มกรอกค่า limits 7 ช่อง
- ส่วนตั้งค่าเลขอั้น/ไม่รับ (UI ยังไม่เชื่อม backend)

### CloseSettingsComponent — ตั้งค่าปิดรับ

- แสดงสถานะด้วย banner สี (เขียว=เปิด, แดง=ปิด)
- ปุ่มสลับสถานะ

### CutSettingsComponent — ตั้งค่าตัดเก็บ/ตัดส่ง

- ฟอร์มตั้งเวลา 2 ช่อง (ตัดเก็บ 18:00, ตัดส่ง 20:00)
- ยังไม่เชื่อม backend

### BuyersComponent — ผู้ใช้/สิทธิ์

- แสดงตาราง read-only: User มีสิทธิ์คีย์ข้อมูล/ดูรายงาน

### ModalComponent — Popup Modal

- แสดง Modal 4 ประเภท (warn/error/info/success)
- มี icon, หัวข้อ, ข้อความ, ปุ่มตกลง
- ปิดได้โดยคลิกพื้นหลัง

---

## การสร้างและรัน

```bash
cd web101

# รัน dev server
npm start          # หรือ ng serve

# Build production
npm run build      # หรือ ng build
# Output อยู่ที่ dist/web101/
```

---

## สิ่งที่ต้องระวัง

1. **ไม่มี backend** — ข้อมูลทั้งหมดอยู่ใน `localStorage` จะหายถ้าล้างข้อมูลเบราว์เซอร์
2. **DaisyUI** เคยอยู่ใน package.json แต่ถูกลบออกแล้ว (ไม่ได้ใช้งาน ใช้ custom CSS แทน)
3. **Angular strict mode** เปิดอยู่ — template ทุกตัวต้อง type ถูกต้อง
4. **`$any()`** ใช้ใน template เพื่อ bypass strict type checking เมื่อเรียก `$event.target.closest()`
5. **pdf export** ใช้ html2pdf.js จาก CDN ต้องเชื่อมต่ออินเทอร์เน็ต
6. **Font scaling** บันทึกใน `localStorage` key `fontScale` ค่า 0.9–1.4

---

## แผนงานที่ยังไม่เสร็จ

- [ ] ส่วนตั้งค่าเลขอั้น/ไม่รับ (LimitsComponent) — UI ทำแล้วยังไม่เชื่อม backend
- [ ] ส่วนตั้งค่าตัดเก็บ/ตัดส่ง (CutSettingsComponent) — บันทึกค่าแต่ไม่เก็บ state
- [ ] ฟังก์ชัน `summaryValues()` ยังไม่ตรงกับ type จริงของ entry (เช่น "วิ่งสองตัวบน" ไม่ตรงกับ type ที่บันทึกจริงคือ "วิ่งสองตัวบน")
- [ ] Summary tabs ยังไม่ filter ตาม tab ที่เลือก (showAll ตลอด)
- [x] อัปเกรดเป็น Angular 19 — **เสร็จแล้ว** (package.json อัปเดต, build ผ่าน)

# แผนการพัฒนาระบบเจ้ามือหวยรายย่อย VIP (ส่วนต่อขยาย)

เอกสารนี้อธิบายรายละเอียดการทำงานและตัวอย่างการใช้งานของระบบใหม่ที่จะพัฒนาเพิ่ม เพื่อนำไปต่อท้ายไฟล์ `AI.md`

## 1. ระบบตั้งค่าอัตราจ่ายและส่วนลด (Dynamic Payout Settings) ✓
ระบบนี้ช่วยให้ผู้ใช้งานสามารถยืดหยุ่นในการตั้งค่าผลตอบแทนและส่วนลดสำหรับลูกค้าแต่ละราย เพื่อบริหารส่วนต่างกำไรล่วงหน้า
*   **สถานะ:** เสร็จแล้ว — `PayoutSettingsComponent` + `Payout`/`Discount` interfaces ใน LotteryService
*   **การทำงาน:** ตั้งค่าอัตราจ่าย 7 ประเภท (2บน/2ล่าง/3บน/3โต๊ด/วิ่ง3/วิ่ง2บน/วิ่ง2ล่าง) และส่วนลด % แยกตามประเภท เก็บใน localStorage
*   **การใช้งาน:** ตั้งส่วนลด 10% → แทง 1,000 → ส่งสุทธิ 900 → กำไร 100

## 2. แดชบอร์ดประเมินความเสี่ยงและจุดคุ้มทุน (Exposure Dashboard) ✓
ระบบนี้คือหัวใจของการบริหารความเสี่ยง โดยนำคณิตศาสตร์มาช่วยคำนวณยอดเงินที่ต้องจ่ายสูงสุด (Max Exposure) เพื่อป้องกันการขาดทุน
*   **สถานะ:** เสร็จแล้ว — `ExposureDashboardComponent` + `maxExposure()` ใน LotteryService
*   **การทำงาน:** คำนวณ Max Exposure ต่อตัวเลข = min(ยอดรวม, เพดานตัดเก็บ) × อัตราจ่าย แสดงสถานะ ปลอดภัย/ควรระวัง/เสี่ยงสูง
*   **การใช้งาน:** เพดาน 100 × อัตราจ่าย 70 = จ่ายสูงสุด 7,000 ถ้ายอดรับ 10,000 → กำไรปลอดภัย 3,000

## 3. อัปเกรดระบบตรวจผลและคำนวณกำไรสุทธิ (Profit & Loss Summary) ✓
ต่อยอดระบบการตรวจหวยแบบเดิมให้กลายเป็นระบบบัญชีสรุปยอดได้-เสียแบบอัตโนมัติ
*   **สถานะ:** เสร็จแล้ว — `PnlComponent` + `checkResult()` ใน LotteryService
*   **การทำงาน:** กรอกผลหวย (3บน/2บน/2ล่าง/วิ่ง3/วิ่ง2) ระบบตรวจผู้ถูกรางวัล แยกตัดเก็บ/ตัดส่ง คำนวณกำไรสุทธิ = ยอดรับสุทธิ - ยอดจ่าย
*   **การใช้งาน:** กรอกผล → แสดงตารางผู้ถูกรางวัล + ยอดรับ/ยอดจ่าย/กำไรสุทธิ → export PDF/Excel

## 4. การอัปเกรดเป็น Angular 19 ✓
ยกระดับเทคโนโลยีของโปรเจกต์ให้ทันสมัย เพื่อประสิทธิภาพการทำงานสูงสุดบนเบราว์เซอร์
*   **สถานะ:** เสร็จแล้ว — อัปเกรดจาก Angular 17 เป็น Angular 19 (^19.0.0), TypeScript ~5.8.0, zone.js ~0.15.0
*   **การเปลี่ยนแปลง:** app.component.ts ใช้ `@if`/`@for`/`@switch` control flow syntax, modal/close-settings ลบ NgIf import ที่ไม่ใช้, entry.component แยก template เป็นไฟล์ .html ต่างหาก (entry.component.html), ลบ daisyui ออกจาก dependencies
*   **ผลลัพธ์:** Build ผ่าน ไม่มี error ไม่มี warning, bundle size 261 KB
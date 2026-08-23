import { Component } from '@angular/core';

@Component({
  selector: 'app-buyers',
  standalone: true,
  template: `
    <section class="card">
      <header>
        <i class="fa-solid fa-user-shield" style="margin-right:.5rem"></i>
        จัดการสิทธิ์ผู้ใช้งาน
      </header>
      <div class="body">
        <div class="alert-info" style="max-width:42rem;display:flex;align-items:center;gap:.5rem;margin-bottom:1.25rem">
          <i class="fa-solid fa-circle-info"></i>
          ระบบกำหนดผู้ใช้งานเป็น <b>User</b> อัตโนมัติ ไม่ต้องเพิ่มหรือเลือกชื่อผู้ซื้อ
        </div>
        <div style="max-width:42rem;border:2px solid var(--line);border-radius:12px;overflow:hidden">
          <table>
            <thead>
              <tr style="background:linear-gradient(135deg,#f0fdfa,#e0f2fe)">
                <th style="padding:.85rem;text-align:left;font-weight:700;color:var(--ink)">ผู้ใช้งาน</th>
                <th style="padding:.85rem;font-weight:700;color:var(--ink)">สิทธิ์</th>
                <th style="padding:.85rem;font-weight:700;color:var(--ink)">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-top:2px solid var(--line)">
                <td style="padding:.85rem;font-weight:700;color:var(--ink)">
                  <div style="display:flex;align-items:center;gap:.5rem">
                    <div style="width:32px;height:32px;background:var(--primary);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:.85rem;font-weight:700">
                      U
                    </div>
                    User
                  </div>
                </td>
                <td style="padding:.85rem;text-align:center">คีย์ข้อมูล / ดูรายงาน</td>
                <td style="padding:.85rem;text-align:center">
                  <span style="display:inline-flex;align-items:center;gap:.3rem;background:var(--success-soft);color:var(--success);padding:.2rem .7rem;border-radius:9999px;font-weight:600;font-size:.9rem">
                    <i class="fa-solid fa-circle-check"></i>ใช้งาน
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `
})
export class BuyersComponent {}
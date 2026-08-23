import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#111827 0%,#1e293b 50%,#0f172a 100%);padding:1rem;font-family:system-ui,sans-serif">
      <div style="background:#fff;border-radius:20px;padding:2.5rem;max-width:400px;width:100%;box-shadow:0 24px 70px rgba(0,0,0,.4)">

        <div style="text-align:center;margin-bottom:2rem">
          <div style="width:64px;height:64px;background:linear-gradient(135deg,#4f46e5 0%,#6366f1 100%);border-radius:16px;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;box-shadow:0 4px 16px rgba(79,70,229,.3)">
            <i class="fa-solid fa-ticket" style="font-size:1.8rem;color:#fff"></i>
          </div>
          <h1 style="font-size:1.5rem;font-weight:700;color:#111827;margin:0">ระบบAI กรองตัวเลข</h1>
          <p style="color:#6b7280;font-size:.9rem;margin:.25rem 0 0">สำหรับผู้ดูแลระบบเท่านั้น</p>
        </div>

        <form (submit)="onSubmit()" style="display:flex;flex-direction:column;gap:1rem">
          <label style="display:block">
            <span style="display:block;margin-bottom:.3rem;font-weight:600;color:#374151;font-size:.95rem">รหัสผ่าน</span>
            <input [(ngModel)]="password" name="password" type="password"
              placeholder="กรอกรหัสผ่าน..."
              autofocus
              style="width:100%;padding:.75rem 1rem;font-size:1.1rem;border:2px solid #d1d5db;border-radius:10px;outline:none;transition:border .2s ease;box-sizing:border-box">
          </label>

          @if (errorMsg()) {
            <div style="background:#fef2f2;border:2px solid #fecaca;border-radius:10px;padding:.7rem 1rem;display:flex;align-items:center;gap:.5rem;color:#b91c1c;font-size:.9rem">
              <i class="fa-solid fa-circle-xmark" style="font-size:1.1rem"></i>
              {{ errorMsg() }}
            </div>
          }

          <button type="submit"
            style="width:100%;padding:.8rem;font-size:1.1rem;font-weight:600;color:#fff;background:linear-gradient(135deg,#4f46e5 0%,#6366f1 100%);border:none;border-radius:10px;cursor:pointer;transition:all .2s ease;box-shadow:0 4px 16px rgba(79,70,229,.3);min-height:50px">
            <i class="fa-solid fa-right-to-bracket" style="margin-right:.4rem"></i>เข้าสู่ระบบ
          </button>
        </form>

        <div style="margin-top:1.5rem;padding-top:1.5rem;border-top:1px solid #e5e7eb;text-align:center">
          <p style="color:#9ca3af;font-size:.8rem;margin:0">
            <i class="fa-solid fa-lock" style="margin-right:.25rem"></i>
            รหัสผ่านเก็บในเครื่องนี้เท่านั้น (SHA-256)
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  password = '';
  errorMsg = signal('');

  private auth = inject(AuthService);

  async onSubmit() {
    this.errorMsg.set('');
    if (!this.password) {
      this.errorMsg.set('กรุณาระบุรหัสผ่าน');
      return;
    }
    const ok = await this.auth.login(this.password);
    if (!ok) {
      this.errorMsg.set('รหัสผ่านไม่ถูกต้อง');
      this.password = '';
    }
  }
}

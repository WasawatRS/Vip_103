// auth.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // ค่า Hash ของคำว่า "VIP888" (เปลี่ยนเป็นค่า Hash รหัสของคุณเองได้)
  private readonly TARGET_HASH = '25cdadde895165fa366b20595da21a60823613e3620b8d09235761c5a630a538';
  
  // ใช้ Signal เพื่อให้ UI อัปเดตทันที
  isLoggedIn = signal<boolean>(localStorage.getItem('isAuth') === 'true');

  async login(password: string): Promise<boolean> {
    const hash = await this.hashPassword(password);
    if (hash === this.TARGET_HASH) {
      localStorage.setItem('isAuth', 'true');
      this.isLoggedIn.set(true);
      return true;
    }
    return false;
  }

  logout() {
    localStorage.removeItem('isAuth');
    this.isLoggedIn.set(false);
  }

  // ฟังก์ชันแปลงข้อความธรรมดาเป็น SHA-256
  private async hashPassword(password: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}
// auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true; // ผ่านได้
  }
  
  // ถ้ายังไม่ล็อกอิน ให้เตะกลับไปหน้า login
  return router.parseUrl('/login');
};
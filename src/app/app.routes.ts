// app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { LoginComponent } from './login/login.component';
import { EntryComponent } from './entry/entry.component';
import { SummaryComponent } from './summary/summary.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: '', 
    canActivate: [authGuard], // <--- ใส่ Guard ตรงนี้
    children: [
      { path: 'entry', component: EntryComponent },
      { path: 'summary', component: SummaryComponent },
      { path: '', redirectTo: 'entry', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
import { Component, inject, effect, ElementRef, viewChild } from '@angular/core';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (modal.visible()) {
      <div #backdrop class="modal-backdrop" (click)="modal.cancel()" (keydown.enter)="onEnter()" tabindex="0">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-icon" [class]="modal.type()">
            <i [class]="'fa-solid ' + modal.icon()"></i>
          </div>
          <h2 style="font-size:1.35rem;font-weight:700;margin-bottom:.6rem;color:var(--ink)">{{ modal.title() }}</h2>
          <p style="font-size:1.1rem;color:var(--ink-2);margin-bottom:1.5rem;line-height:1.6">{{ modal.message() }}</p>
          @if (modal.isConfirm()) {
            <div style="display:flex;gap:.6rem;justify-content:center">
              <button (click)="modal.ok()" class="btn btn-primary" style="padding:.7rem 1.8rem;font-size:1.1rem">
                <i class="fa-solid fa-check" style="margin-right:.3rem"></i>ตกลง
              </button>
              <button (click)="modal.cancel()" class="btn btn-ghost" style="padding:.7rem 1.8rem;font-size:1.1rem">
                <i class="fa-solid fa-xmark" style="margin-right:.3rem"></i>ยกเลิก
              </button>
            </div>
          } @else {
            <button (click)="modal.close()" [class]="'btn ' + btnClass()" style="padding:.7rem 2.2rem;font-size:1.1rem">
              ตกลง
            </button>
          }
        </div>
      </div>
    }
  `
})
export class ModalComponent {
  modal = inject(ModalService);
  private backdrop = viewChild<ElementRef<HTMLDivElement>>('backdrop');

  constructor() {
    effect(() => {
      if (this.modal.visible()) {
        setTimeout(() => this.backdrop()?.nativeElement.focus(), 50);
      }
    });
  }

  btnClass(): string {
    return { warn: 'btn-warn', error: 'btn-danger', info: 'btn-info', success: 'btn-primary' }[this.modal.type()] || 'btn-primary';
  }

  onEnter() {
    if (this.modal.isConfirm()) {
      this.modal.ok();
    } else {
      this.modal.close();
    }
  }
}

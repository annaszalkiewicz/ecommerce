import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-icon-button',
  standalone: true,
  template: `
    <button
      type="button"
      class="icon-button"
      [attr.aria-label]="label"
      (click)="clicked.emit()"
    >
      <ng-content />
    </button>
  `,
  styleUrl: './icon-button.component.scss',
})
export class IconButtonComponent {
  @Input({ required: true }) label!: string;
  @Output() readonly clicked = new EventEmitter<void>();
}

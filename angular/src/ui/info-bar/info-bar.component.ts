import { Component, Input } from '@angular/core';

export type InfoBarVariant = 'success' | 'info' | 'error' | 'warning';
export type InfoBarRole = 'status' | 'alert';

@Component({
  selector: 'app-info-bar',
  standalone: true,
  template: `
    <div
      class="info-bar"
      [class.success]="variant === 'success'"
      [class.info]="variant === 'info'"
      [class.error]="variant === 'error'"
      [class.warning]="variant === 'warning'"
      [attr.role]="resolvedRole"
    >
      <span class="icon" aria-hidden="true"></span>
      <span class="message">{{ message }}</span>
    </div>
  `,
  styleUrl: './info-bar.component.scss',
})
export class InfoBarComponent {
  @Input({ required: true }) variant!: InfoBarVariant;
  @Input({ required: true }) message!: string;
  @Input() role?: InfoBarRole;

  get resolvedRole(): InfoBarRole {
    return this.role ?? (this.variant === 'error' ? 'alert' : 'status');
  }
}

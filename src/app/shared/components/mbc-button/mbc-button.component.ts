import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mbc-button',
  templateUrl: './mbc-button.component.html',
  styleUrls: ['./mbc-button.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class MbcButtonComponent {
  @Input() text: string = '';
  @Input() variant: 'primary' | 'secondary' | 'outline' | 'ghost' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() icon: string = '';
  @Input() iconPosition: 'start' | 'end' = 'start';
  @Input() fullWidth: boolean = false;
  @Input() shape: 'rounded' | 'pill' = 'rounded';
  @Output() clicked = new EventEmitter<void>();

  constructor() {}

  onClick(): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit();
    }
  }

  getButtonClasses(): string {
    const classes = [
      'mbc-button',
      `variant-${this.variant}`,
      `size-${this.size}`,
      `shape-${this.shape}`
    ];

    if (this.disabled) classes.push('disabled');
    if (this.loading) classes.push('loading');
    if (this.fullWidth) classes.push('full-width');

    return classes.join(' ');
  }
} 
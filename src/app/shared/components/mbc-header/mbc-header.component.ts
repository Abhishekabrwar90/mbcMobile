import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mbc-header',
  templateUrl: './mbc-header.component.html',
  styleUrls: ['./mbc-header.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class MbcHeaderComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() showBackButton: boolean = false;
  @Input() showMenuButton: boolean = false;
  @Input() showSearchButton: boolean = false;
  @Input() showNotificationButton: boolean = false;
  @Input() showLogoutButton: boolean = false;
  @Input() backgroundColor: string = 'var(--ion-background-color)';
  @Input() textColor: string = 'var(--ion-text-color)';
  @Output() logout = new EventEmitter<void>();

  constructor() {}

  onLogout(): void {
    this.logout.emit();
  }
} 
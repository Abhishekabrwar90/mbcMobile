import { Component, EventEmitter, Output, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class HeaderComponent implements OnInit, OnDestroy {
  @Output() menuClick = new EventEmitter<void>();
  @Output() accountSettingsClick = new EventEmitter<void>();
  @Output() appearanceClick = new EventEmitter<void>();
  @Output() privacySafetyClick = new EventEmitter<void>();
  @Output() notificationsClick = new EventEmitter<void>();
  
  isMenuOpen = false;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    // Close menu if clicking outside
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu') && this.isMenuOpen) {
      this.isMenuOpen = false;
    }
  }

  ngOnInit() {
    console.log('Header component initialized');
  }

  ngOnDestroy() {
    console.log('Header component destroyed');
  }

  toggleMenu() {
    console.log('Toggle menu clicked, current state:', this.isMenuOpen);
    this.isMenuOpen = !this.isMenuOpen;
    console.log('Menu state after toggle:', this.isMenuOpen);
    if (this.isMenuOpen) {
      this.menuClick.emit();
    }
  }

  closeMenu() {
    console.log('Closing menu');
    this.isMenuOpen = false;
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
    this.accountSettingsClick.emit();
    this.isMenuOpen = false;
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
    this.appearanceClick.emit();
    this.isMenuOpen = false;
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
    this.privacySafetyClick.emit();
    this.isMenuOpen = false;
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
    this.notificationsClick.emit();
    this.isMenuOpen = false;
  }
}

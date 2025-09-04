import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  notifications?: number;
}

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="bottom-nav">
      <div
        class="nav-item"
        [class.active]="item.id === activeTab"
        *ngFor="let item of navItems"
        (click)="onTabClick(item.id)"
      >
        <div class="nav-icon-container" *ngIf="item.notifications; else simpleIcon">
          <ion-icon [name]="item.icon" class="nav-icon"></ion-icon>
          <div class="notification-badge">{{ item.notifications }}</div>
        </div>
        <ng-template #simpleIcon>
          <ion-icon [name]="item.icon" class="nav-icon"></ion-icon>
        </ng-template>
        <span class="nav-label">{{ item.label }}</span>
      </div>
    </div>
  `,
  styles: [`
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #ffffff;
      border-top: 1px solid #e9ecef;
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 8px 0;
      z-index: 1000;
      box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
    }

    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 8px 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      border-radius: 8px;
      min-width: 60px;
      
      &:hover {
        background: rgba(0, 102, 204, 0.05);
      }
      
      &.active {
        .nav-icon {
          color: #0066CC;
        }
        
        .nav-label {
          color: #0066CC;
          font-weight: 600;
        }
      }
    }

    .nav-icon-container {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .nav-icon {
      font-size: 20px;
      color: #6c757d;
      transition: color 0.2s ease;
    }

    .notification-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #dc3545;
      color: white;
      border-radius: 50%;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 600;
      border: 2px solid #ffffff;
    }

    .nav-label {
      font-size: 10px;
      color: #6c757d;
      font-weight: 500;
      margin-top: 4px;
      text-align: center;
      transition: color 0.2s ease;
      line-height: 1.2;
    }
  `]
})
export class BottomNavComponent {
  @Input() navItems: NavItem[] = [];
  @Input() activeTab: string = '';
  @Output() tabClick = new EventEmitter<string>();

  onTabClick(tabId: string) {
    this.tabClick.emit(tabId);
  }
}


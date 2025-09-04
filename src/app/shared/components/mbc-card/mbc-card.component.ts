import { Component, Input } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mbc-card',
  templateUrl: './mbc-card.component.html',
  styleUrls: ['./mbc-card.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class MbcCardComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() imageUrl?: string = '';
  @Input() status: 'active' | 'inactive' | 'pending' | 'completed' | 'todo' | 'in-progress' | 'review' = 'active';
  @Input() showBadge: boolean = false;
  @Input() badgeText: string = '';
  @Input() badgeColor: string = 'primary';
  @Input() clickable: boolean = false;
  @Input() elevation: 'none' | 'sm' | 'md' | 'lg' = 'md';

  constructor() {}

  getStatusColor(): string {
    switch (this.status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'medium';
      case 'pending':
        return 'warning';
      case 'completed':
        return 'primary';
      case 'todo':
        return 'medium';
      case 'in-progress':
        return 'primary';
      case 'review':
        return 'warning';
      default:
        return 'primary';
    }
  }
} 
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats-card',
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class StatsCardComponent {
  @Input() icon: string = '📊';
  @Input() number: number = 0;
  @Input() label: string = '';
  @Input() color: string = '#00263A';
}


import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { HeaderComponent } from '../../../../shared/components/header/header.component';

@Component({
  selector: 'app-jobs',
  templateUrl: './jobs.page.html',
  styleUrls: ['./jobs.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, HeaderComponent]
})
export class JobsPage {
  
  jobs = [
    {
      id: 1,
      title: 'Math Teacher Substitute',
      school: 'Lincoln Elementary',
      date: '2024-10-08',
      time: '8:00 AM - 3:00 PM',
      pay: '$150',
      status: 'available'
    },
    {
      id: 2,
      title: 'Science Teacher Substitute',
      school: 'Washington Middle School',
      date: '2024-10-09',
      time: '8:30 AM - 3:30 PM',
      pay: '$165',
      status: 'available'
    },
    {
      id: 3,
      title: 'English Teacher Substitute',
      school: 'Roosevelt High School',
      date: '2024-10-10',
      time: '7:45 AM - 2:45 PM',
      pay: '$180',
      status: 'pending'
    }
  ];

  constructor() { }

  onJobClick(job: any) {
    console.log('Job clicked:', job);
  }

  onMenuClick() {
    console.log('Menu clicked');
    // Add menu functionality here
  }
}



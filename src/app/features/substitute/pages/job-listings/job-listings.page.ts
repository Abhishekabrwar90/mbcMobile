import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-job-listings',
  templateUrl: './job-listings.page.html',
  styleUrls: ['./job-listings.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class JobListingsPage {
  jobListings: any[] = [
    {
      id: 1,
      title: 'Mathematics Teacher - Grade 10',
      school: 'Central High School',
      date: '2024-01-20',
      duration: 'Full Day',
      rate: '$150/day',
      status: 'Available',
      description: 'Teaching Algebra and Geometry to 10th grade students'
    },
    {
      id: 2,
      title: 'Science Teacher - Grade 8',
      school: 'Riverside Middle School',
      date: '2024-01-22',
      duration: 'Half Day',
      rate: '$75/half-day',
      status: 'Available',
      description: 'Teaching General Science to 8th grade students'
    },
    {
      id: 3,
      title: 'English Teacher - Grade 12',
      school: 'Lincoln High School',
      date: '2024-01-25',
      duration: 'Full Day',
      rate: '$160/day',
      status: 'Applied',
      description: 'Teaching Advanced Literature and Composition'
    }
  ];

  constructor() {}

  onViewJob(job: any) {
    console.log('View job details:', job);
  }

  onApplyJob(job: any) {
    console.log('Apply for job:', job);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Available': return 'success';
      case 'Applied': return 'warning';
      case 'Booked': return 'primary';
      default: return 'medium';
    }
  }
}

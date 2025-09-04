
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-absence-requests',
  templateUrl: 'absence-requests.page.html',
  styleUrls: ['absence-requests.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent]
})
export class AbsenceRequestsPage implements OnInit, AfterViewInit {
  constructor() {}

  ngOnInit() {
    console.log('AbsenceRequestsPage initialized');
  }

  ngAfterViewInit() {
    console.log('AbsenceRequestsPage view initialized');
    this.forceScrolling();
    
    // Add scroll event listeners
    setTimeout(() => {
      this.addScrollListeners();
    }, 100);
  }

  private forceScrolling() {
    console.log('Forcing scrolling to work...');
    
    // Force body and html to be scrollable
    document.body.style.overflowY = 'auto';
    document.body.style.height = 'auto';
    document.documentElement.style.overflowY = 'auto';
    document.documentElement.style.height = 'auto';
    
    // Force ion-content to be scrollable
    const ionContent = document.querySelector('ion-content');
    if (ionContent) {
      console.log('Found ion-content, forcing scroll');
      (ionContent as any).style.overflowY = 'auto';
      (ionContent as any).style.height = 'auto';
      (ionContent as any).style.maxHeight = 'none';
    }
    
    // Force container to be scrollable
    const container = document.querySelector('.container');
    if (container) {
      console.log('Found container, forcing scroll');
      (container as HTMLElement).style.overflowY = 'auto';
      (container as HTMLElement).style.height = 'auto';
    }
  }

  private addScrollListeners() {
    console.log('Adding scroll listeners...');
    
    // Add wheel event listener to the entire page
    document.addEventListener('wheel', (event) => {
      console.log('Wheel event detected:', event.deltaY);
      event.preventDefault();
      
      const container = document.querySelector('.container');
      if (container) {
        const scrollTop = (container as HTMLElement).scrollTop;
        (container as HTMLElement).scrollTop = scrollTop + event.deltaY;
      }
    }, { passive: false });
    
    // Add touch move event listener for mobile
    document.addEventListener('touchmove', (event) => {
      console.log('Touch move event detected');
      event.preventDefault();
    }, { passive: false });
    
    // Add scroll event listener
    document.addEventListener('scroll', (event) => {
      console.log('Scroll event detected');
    });
  }
}

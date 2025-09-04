import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { HeaderComponent } from '../../../../shared/components/header/header.component';

interface AbsenceRequest {
  id: string;
  type: string;
  status: 'approved' | 'pending' | 'denied' | 'cancelled';
  leaveDate: string;
  leaveDays: number;
  substitute: string;
}

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule, HeaderComponent]
})
export class DashboardPage implements OnInit {
  
  isStatsExpanded = true;
  isRequestsExpanded = true;
  isAbsenceDashboardExpanded = true;
  selectedCategory = 'available'; // Default selected category
  
  // User role detection
  isSubstituteUser = false;
  isManagerUser = false;
  userRole = 'Teacher';
  
  // Filter properties
  isFilterModalOpen = false;
  selectedFilter = 'newest';
  selectedStatus = 'all';
  selectedType = 'all';
  
  // Swipe gesture tracking
  private touchStartX = 0;
  private touchStartY = 0;
  private isDragging = false;
  private currentCardId = '';
  public swipedCards = new Set<string>();
  private cardTransforms = new Map<string, number>();
  
  // API data
  users: User[] = [];
  isLoadingUsers = false;
  usersError: string | null = null;
  
  absenceRequests: AbsenceRequest[] = [
    {
      id: '1',
      type: 'Vacation',
      status: 'approved',
      leaveDate: '07 Oct, 2024',
      leaveDays: 3,
      substitute: 'Filled'
    },
    {
      id: '2',
      type: 'Maternity',
      status: 'pending',
      leaveDate: '07 Oct, 2024',
      leaveDays: 3,
      substitute: 'None'
    },
    {
      id: '3',
      type: 'Sick',
      status: 'denied',
      leaveDate: '07 Oct, 2024',
      leaveDays: 3,
      substitute: 'Filled'
    },
    {
      id: '4',
      type: 'Sick',
      status: 'approved',
      leaveDate: '07 Oct, 2024',
      leaveDays: 3,
      substitute: 'Filled'
    }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private http: HttpClient
  ) { }

  ngOnInit() {
    console.log('Employee Absence Dashboard loaded');
    
    // Ensure absence requests section is expanded by default
    this.isRequestsExpanded = true;
    
    // Load users from API
    this.loadUsers();
    
    // Check if user is substitute or manager from query parameters
    this.route.queryParams.subscribe(params => {
      if (params['role'] === 'Substitute') {
        this.isSubstituteUser = true;
        this.isManagerUser = false;
        this.userRole = 'Substitute';
        console.log('Substitute user detected, showing substitute-specific content');
      } else if (params['role'] === 'Manager') {
        this.isSubstituteUser = false;
        this.isManagerUser = true;
        this.userRole = 'Manager';
        console.log('Manager user detected, showing manager-specific content');
      } else {
        this.isSubstituteUser = false;
        this.isManagerUser = false;
        this.userRole = 'Teacher';
        console.log('Teacher user detected');
      }
    });
  }

  /**
   * Load users from JSONPlaceholder API
   */
  loadUsers(): void {
    console.log(' Starting to load users from API...');
    this.isLoadingUsers = true;
    this.usersError = null;

    const apiUrl = 'https://jsonplaceholder.typicode.com/users';
    console.log('📡 API URL:', apiUrl);

    try {
      this.http.get<User[]>(apiUrl)
        .subscribe({
          next: (users) => {
            console.log(' Users loaded successfully!');
            console.log(' Number of users:', users?.length || 0);
            console.log('First user:', users?.[0]);
            this.users = users;
            this.isLoadingUsers = false;
            
            // Create absence requests from API data
            this.createAbsenceRequestsFromUsers(users);
          },
          error: (error) => {
            console.error('❌ Error loading users:', error);
            console.error('🔍 Error details:', {
              status: error.status,
              statusText: error.statusText,
              message: error.message,
              url: error.url
            });
            this.usersError = `Failed to load users: ${error.status} ${error.statusText}`;
            this.isLoadingUsers = false;
          },
          complete: () => {
            console.log('🏁 API call completed');
          }
        });
    } catch (error) {
      console.error('💥 Exception during API call:', error);
      this.usersError = 'Exception occurred while loading users';
      this.isLoadingUsers = false;
    }
  }

  // TrackBy function for better performance
  trackByRequestId(index: number, request: AbsenceRequest): string {
    return request.id;
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }

  // Touch event handlers for iOS simulator
  onTouchStart(event: TouchEvent, cardId: string) {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
    this.isDragging = true;
    this.currentCardId = cardId;
    // Don't prevent default to allow vertical scrolling
  }

  onTouchMove(event: TouchEvent, cardId: string) {
    if (!this.isDragging || this.currentCardId !== cardId) return;
    
    const touchX = event.touches[0].clientX;
    const touchY = event.touches[0].clientY;
    const deltaX = this.touchStartX - touchX;
    const deltaY = Math.abs(this.touchStartY - touchY);
    
    // Only allow horizontal swipes for card actions
    if (deltaY > 50) {
      // Allow vertical scrolling
      return;
    }
    
    // Only prevent default for significant horizontal swipes
    if (Math.abs(deltaX) > 10) {
      event.preventDefault();
    }
    
    // Close other cards first (single card swipe)
    this.closeOtherCards(cardId);
    
    if (deltaX > 0) { // Swiping left
      const transform = Math.min(deltaX, 80);
      this.cardTransforms.set(cardId, transform);
      if (transform >= 40) {
        this.swipedCards.add(cardId);
        console.log('Card swiped left:', cardId, 'transform:', transform);
      } else {
        this.swipedCards.delete(cardId);
      }
    } else if (deltaX < 0) { // Swiping right
      const transform = Math.max(deltaX, -80);
      this.cardTransforms.set(cardId, transform);
      if (transform <= -40) {
        this.swipedCards.delete(cardId);
        console.log('Card swiped right:', cardId, 'transform:', transform);
      }
    }
  }

  onTouchEnd(event: TouchEvent, cardId: string) {
    if (!this.isDragging || this.currentCardId !== cardId) return;
    
    const transform = this.cardTransforms.get(cardId) || 0;
    if (transform >= 40) {
      this.swipedCards.add(cardId);
      this.cardTransforms.set(cardId, 80);
    } else if (transform <= -40) {
      this.swipedCards.delete(cardId);
      this.cardTransforms.set(cardId, 0);
    } else {
      // Snap back to original position
      this.swipedCards.delete(cardId);
      this.cardTransforms.set(cardId, 0);
    }
    
    this.isDragging = false;
    this.currentCardId = '';
    // Don't prevent default to allow normal touch behavior
  }

  // Close other cards when swiping a new one
  private closeOtherCards(currentCardId: string) {
    this.swipedCards.forEach(cardId => {
      if (cardId !== currentCardId) {
        this.swipedCards.delete(cardId);
        this.cardTransforms.set(cardId, 0);
      }
    });
  }

  // Mouse event handlers for desktop testing
  onMouseDown(event: MouseEvent, cardId: string) {
    this.touchStartX = event.clientX;
    this.touchStartY = event.clientY;
    this.isDragging = true;
    this.currentCardId = cardId;
    // Don't prevent default to allow normal mouse behavior
  }

  onMouseMove(event: MouseEvent, cardId: string) {
    if (!this.isDragging || this.currentCardId !== cardId) return;
    
    const deltaX = this.touchStartX - event.clientX;
    const deltaY = Math.abs(this.touchStartY - event.clientY);
    
    // Only allow horizontal swipes for card actions
    if (deltaY > 50) {
      // Allow vertical scrolling
      return;
    }
    
    // Only prevent default for significant horizontal swipes
    if (Math.abs(deltaX) > 10) {
      event.preventDefault();
    }
    
    // Close other cards first (single card swipe)
    this.closeOtherCards(cardId);
    
    if (deltaX > 0) { // Swiping left
      const transform = Math.min(deltaX, 80);
      this.cardTransforms.set(cardId, transform);
      if (transform >= 40) {
        this.swipedCards.add(cardId);
        console.log('Card swiped left (mouse):', cardId, 'transform:', transform);
      } else {
        this.swipedCards.delete(cardId);
      }
    } else if (deltaX < 0) { // Swiping right
      const transform = Math.max(deltaX, -80);
      this.cardTransforms.set(cardId, transform);
      if (transform <= -40) {
        this.swipedCards.delete(cardId);
        console.log('Card swiped right (mouse):', cardId, 'transform:', transform);
      }
    }
  }

  onMouseUp(event: MouseEvent, cardId: string) {
    if (!this.isDragging || this.currentCardId !== cardId) return;
    
    const transform = this.cardTransforms.get(cardId) || 0;
    if (transform >= 40) {
      this.swipedCards.add(cardId);
      this.cardTransforms.set(cardId, 80);
    } else if (transform <= -40) {
      this.swipedCards.delete(cardId);
      this.cardTransforms.set(cardId, 0);
    } else {
      // Snap back to original position
      this.swipedCards.delete(cardId);
      this.cardTransforms.set(cardId, 0);
    }
    
    this.isDragging = false;
    this.currentCardId = '';
    // Don't prevent default to allow normal mouse behavior
  }

  // Get transform style for card
  getCardTransform(cardId: string): string {
    const transform = this.cardTransforms.get(cardId) || 0;
    return `translateX(-${transform}px)`;
  }

  // Toggle stats expansion
  toggleStatsExpansion() {
    this.isStatsExpanded = !this.isStatsExpanded;
  }

  // Toggle absence requests expansion
  toggleRequestsExpansion() {
    this.isRequestsExpanded = !this.isRequestsExpanded;
  }

  // Toggle absence dashboard expansion
  toggleAbsenceDashboard() {
    this.isAbsenceDashboardExpanded = !this.isAbsenceDashboardExpanded;
  }



  // Delete absence request with confirmation
  async deleteAbsenceRequest(cardId: string) {
    console.log('Delete button clicked for card:', cardId);
    
    const card = this.absenceRequests.find(req => req.id === cardId);
    if (!card) {
      console.log('Card not found:', cardId);
      return;
    }

    try {
      const alert = await this.alertController.create({
        header: 'Delete Absence Request',
        message: `Are you sure you want to delete this ${card.type.toLowerCase()} absence request?`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'secondary'
          },
          {
            text: 'Delete',
            role: 'destructive',
            handler: () => {
              console.log('Delete confirmed for card:', cardId);
              this.confirmDelete(cardId);
            }
          }
        ],
        backdropDismiss: false,
        keyboardClose: true
      });

      console.log('Presenting alert...');
      await alert.present();
      console.log('Alert presented successfully');
    } catch (error) {
      console.error('Error showing alert:', error);
      // Fallback: direct delete without confirmation
      this.confirmDelete(cardId);
    }
  }

  // Confirm and execute deletion
  private confirmDelete(cardId: string) {
    const index = this.absenceRequests.findIndex(req => req.id === cardId);
    if (index > -1) {
      this.absenceRequests.splice(index, 1);
      console.log(`Absence request ${cardId} deleted`);
      
      // Show success message
      this.showSuccessMessage('Absence request deleted successfully');
    }
  }

  // Show success message
  private async showSuccessMessage(message: string) {
    try {
      console.log('Showing success message:', message);
      const alert = await this.alertController.create({
        header: 'Success',
        message: message,
        buttons: ['OK'],
        cssClass: 'success-alert',
        backdropDismiss: true,
        keyboardClose: true
      });
      await alert.present();
      console.log('Success alert presented');
    } catch (error) {
      console.error('Error showing success alert:', error);
    }
  }

  // Get status color class
  getStatusClass(status: string): string {
    switch (status) {
      case 'approved': return 'approved';
      case 'pending': return 'pending';
      case 'denied': return 'denied';
      case 'cancelled': return 'cancelled';
      default: return '';
    }
  }

  // Get status display text
  getStatusText(status: string): string {
    switch (status) {
      case 'approved': return 'Approved';
      case 'pending': return 'Pending';
      case 'denied': return 'Denied';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  }

  // Accept absence request
  async acceptAbsenceRequest(requestId: string) {
    console.log('Accept button clicked for request:', requestId);
    const request = this.absenceRequests.find(r => r.id === requestId);
    if (request) {
      request.status = 'approved';
      this.showSuccessMessage(`Absence request "${request.type}" accepted successfully!`);
    }
  }

  // Reject absence request
  async rejectAbsenceRequest(requestId: string) {
    console.log('Reject button clicked for request:', requestId);
    const request = this.absenceRequests.find(r => r.id === requestId);
    if (request) {
      request.status = 'denied';
      this.showSuccessMessage(`Absence request "${request.type}" rejected successfully!`);
    }
  }

  navigateToAbsenceDashboard() {
    this.router.navigate(['/teacher/absence-dashboard']);
  }

  async onAbsenceRequest() {
    console.log('Absence Request clicked');
    
    try {
      const alert = await this.alertController.create({
        header: 'Create Absence Request',
        message: 'Would you like to create a new absence request?',
        buttons: [
          {
            text: 'Submit Request',
            handler: () => {
              console.log('Submit Request selected');
              // Navigate to absence request form page
              this.router.navigate(['/teacher/absence-request-form']);
            }
          },
          {
            text: 'View History',
            handler: () => {
              console.log('View History selected');
              // Navigate to absence history
              this.router.navigate(['/teacher/absence-history']);
            }
          },
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'secondary'
          }
        ],
        backdropDismiss: true,
        keyboardClose: true
      });

      await alert.present();
      console.log('Absence Request alert presented successfully');
    } catch (error) {
      console.error('Error showing absence request alert:', error);
    }
  }

  async onFilterClick() {
    console.log('Filter clicked from header');
    
    try {
      const alert = await this.alertController.create({
        header: 'Filter Options',
        message: 'Choose how you want to filter your absence requests:',
        buttons: [
          {
            text: 'By Status',
            handler: () => {
              console.log('Filter by status selected');
              // You can add specific filtering logic here
            }
          },
          {
            text: 'By Date',
            handler: () => {
              console.log('Filter by date selected');
              // You can add specific filtering logic here
            }
          },
          {
            text: 'By Type',
            handler: () => {
              console.log('Filter by type selected');
              // You can add specific filtering logic here
            }
          },
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'secondary'
          }
        ],
        backdropDismiss: true,
        keyboardClose: true
      });

      await alert.present();
      console.log('Filter alert presented successfully');
    } catch (error) {
      console.error('Error showing filter alert:', error);
    }
  }

  closeFilterModal() {
    this.isFilterModalOpen = false;
  }

  onSelectFilter(filterValue: string) {
    console.log('Selecting filter:', filterValue);
    this.selectedFilter = filterValue;
  }

  onCardArrowClick(cardId: string) {
    console.log('Card arrow clicked for card:', cardId);
    
    // Add sliding animation
    const arrowBtn = document.querySelector(`[data-card-id="${cardId}"] .card-arrow-btn`) as HTMLElement;
    if (arrowBtn) {
      arrowBtn.classList.add('sliding');
      
      // Remove the sliding class after animation completes
      setTimeout(() => {
        arrowBtn.classList.remove('sliding');
      }, 300);
    }
    
    // Add your navigation or action logic here
    // For example, navigate to card details or open a modal
  }

  applyFilter() {
    console.log('Applying filter:', {
      sortBy: this.selectedFilter,
      status: this.selectedStatus,
      type: this.selectedType
    });
    this.isFilterModalOpen = false;
    // Here you can implement the actual filtering logic
  }

  resetFilter() {
    this.selectedFilter = 'newest';
    this.selectedStatus = 'all';
    this.selectedType = 'all';
  }

  onCardClick(cardData: any) {
    console.log('Card clicked:', cardData);
    // Navigate to card details or perform action
    this.onCardArrowClick(cardData.id);
  }

  onRemoveFilter() {
    console.log('Remove filter clicked');
    // Remove active filter
  }

  // Select category for filtering
  selectCategory(category: string) {
    console.log('Category selected:', category);
    this.selectedCategory = category;
    // Here you can add logic to filter absence requests based on category
  }

  onMenuClick() {
    console.log('Menu clicked from header');
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
    // TODO: Navigate to account settings page
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
    // TODO: Navigate to appearance settings page
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
    // TODO: Navigate to privacy and safety page
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
    // TODO: Navigate to notifications settings page
  }



  /**
   * Create absence requests from API user data
   */
  private createAbsenceRequestsFromUsers(users: User[]): void {
    console.log('🔄 Creating absence requests from API data...');
    
    if (!users || users.length === 0) {
      console.warn('⚠️ No users data available');
      return;
    }

    // Clear existing absence requests
    this.absenceRequests = [];

    // Create absence requests from the first 10 users (or all if less than 10)
    const usersToProcess = users.slice(0, 10);
    
    usersToProcess.forEach((user, index) => {
      const absenceRequest: AbsenceRequest = {
        id: user.id.toString(),
        type: user.username, // Using username as type
        status: this.getRandomStatus(),
        leaveDate: user.email, // Using email as leave date
        leaveDays: parseInt(user.phone) || 3, // Using phone as number of days
        substitute: user.id.toString() // Using user ID as substitute
      };

      this.absenceRequests.push(absenceRequest);
      console.log(` Created absence request ${index + 1}:`, absenceRequest);
    });

    console.log(`🎉 Successfully created ${this.absenceRequests.length} absence requests from API data`);
  }

  /**
   * Get a random status for demo purposes
   */
  private getRandomStatus(): 'approved' | 'pending' | 'denied' | 'cancelled' {
    const statuses: ('approved' | 'pending' | 'denied' | 'cancelled')[] = ['approved', 'pending', 'denied', 'cancelled'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }
}

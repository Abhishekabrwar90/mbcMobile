import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { addIcons } from 'ionicons';
import { speedometerOutline, chatbubbleOutline, helpCircleOutline, people } from 'ionicons/icons';

interface DashboardStats {
  available: number;
  approved: number;
  pending: number;
  denied: number;
}

interface AbsenceRequest {
  id: string;
  type: string;
  status: 'approved' | 'pending' | 'denied' | 'cancelled';
  leaveDate: string;
  leaveDays: number;
  substitute: string;
  dateCreated: string;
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
  selector: 'app-new-common-dashboard',
  templateUrl: './new-common-dashboard.page.html',
  styleUrls: ['./new-common-dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule, HeaderComponent]
})
export class NewCommonDashboardPage implements OnInit {
  
  // Dashboard state
  isAbsenceDashboardExpanded = true;
  isAbsenceRequestsExpanded = true;
  
  // User role detection
  isSubstituteUser = false;
  isManagerUser = false;
  userRole = 'Teacher';
  
  // Filter properties
  isFilterModalOpen = false;
  selectedFilter = 'leaveDateNewest';
  filterText = 'Leave Date: Newest First';
  
  // Dashboard statistics
  dashboardStats: DashboardStats = {
    available: 17,
    approved: 3,
    pending: 2,
    denied: 1
  };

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
  
  // Absence requests - will be populated from API
  absenceRequests: AbsenceRequest[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private toastController: ToastController,
    private http: HttpClient
  ) {
    addIcons({ speedometerOutline, chatbubbleOutline, helpCircleOutline, people });
  }

  ngOnInit() {
    console.log('New Common Dashboard loaded');
    
    // Load users from API
    this.loadUsers();
    
    // Check user role from query parameters
    this.route.queryParams.subscribe(params => {
      console.log('🔍 Route query params:', params);
      console.log('🔍 Role parameter:', params['role']);
      
      if (params['role'] === 'Substitute') {
        this.isSubstituteUser = true;
        this.isManagerUser = false;
        this.userRole = 'Substitute';
        console.log('✅ Substitute user detected');
      } else if (params['role'] === 'Manager') {
        this.isSubstituteUser = false;
        this.isManagerUser = true;
        this.userRole = 'Manager';
        console.log('✅ Manager user detected');
      } else {
        this.isSubstituteUser = false;
        this.isManagerUser = false;
        this.userRole = 'Teacher';
        console.log('✅ Teacher user detected (default)');
      }
      
      console.log('🎭 Final user role state:', {
        userRole: this.userRole,
        isSubstituteUser: this.isSubstituteUser,
        isManagerUser: this.isManagerUser
      });
    });
  }

  // Toggle sections
  toggleAbsenceDashboard() {
    this.isAbsenceDashboardExpanded = !this.isAbsenceDashboardExpanded;
  }

  toggleAbsenceRequests() {
    this.isAbsenceRequestsExpanded = !this.isAbsenceRequestsExpanded;
  }

  // Filter functionality
  onFilterClick() {
    this.isFilterModalOpen = true;
  }

  closeFilterModal() {
    this.isFilterModalOpen = false;
  }

  onSelectFilter(filterValue: string) {
    this.selectedFilter = filterValue;
    
    // Update filter text based on selection
    switch (filterValue) {
      case 'leaveDateNewest':
        this.filterText = 'Leave Date: Newest First';
        break;
      case 'leaveDateOldest':
        this.filterText = 'Leave Date: Oldest First';
        break;
      case 'dateCreatedNewest':
        this.filterText = 'Date Created: Newest First';
        break;
      case 'dateCreatedOldest':
        this.filterText = 'Date Created: Oldest First';
        break;
      default:
        this.filterText = 'Leave Date: Newest First';
    }
  }

  applyFilter() {
    // Sort the requests based on selected filter
    switch (this.selectedFilter) {
      case 'leaveDateNewest':
        this.absenceRequests.sort((a, b) => new Date(b.leaveDate).getTime() - new Date(a.leaveDate).getTime());
        break;
      case 'leaveDateOldest':
        this.absenceRequests.sort((a, b) => new Date(a.leaveDate).getTime() - new Date(b.leaveDate).getTime());
        break;
      case 'dateCreatedNewest':
        this.absenceRequests.sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());
        break;
      case 'dateCreatedOldest':
        this.absenceRequests.sort((a, b) => new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime());
        break;
    }
    
    this.closeFilterModal();
  }

  onRemoveFilter() {
    this.selectedFilter = 'leaveDateNewest';
    this.filterText = 'Leave Date: Newest First';
    this.applyFilter();
  }

  // Actions
  onAbsenceRequest() {
    console.log('Absence Request clicked');
    this.router.navigate(['/teacher/absence-request-form']);
  }

  // Get status display text and class
  getStatusText(status: string): string {
    switch (status) {
      case 'approved': return 'Approved';
      case 'pending': return 'Pending';
      case 'denied': return 'Denied';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'approved': return 'approved';
      case 'pending': return 'pending';
      case 'denied': return 'denied';
      case 'cancelled': return 'cancelled';
      default: return '';
    }
  }

  // Header actions
  onMenuClick() {
    console.log('Menu clicked from header');
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
  }

  // Navigation
  onTabClick(tab: string) {
    console.log(`Tab clicked: ${tab}`);
    
    switch (tab) {
      case 'dashboard':
        // Already on dashboard - do nothing
        console.log('Already on dashboard');
        break;
      case 'jobs':
        // Show coming soon message for jobs
        this.showComingSoon('Jobs');
        break;
      case 'placeholder':
        // Show coming soon message for placeholder
        this.showComingSoon('Placeholder');
        break;
      case 'support':
        // Show coming soon message for support instead of navigating away
        this.showComingSoon('Support');
        break;
    }
  }

  // Show coming soon alert for tab features
  async showComingSoon(feature: string) {
    const alert = await this.alertController.create({
      header: 'Coming Soon',
      message: `${feature} feature will be available soon.`,
      buttons: ['OK'],
      backdropDismiss: true,
      keyboardClose: true
    });
    await alert.present();
  }

  // Card actions
  onCardClick(requestId: string) {
    console.log('Card clicked:', requestId);
    // Navigate to request details or perform action
  }

  // Touch event handlers for swipe-to-delete
  onTouchStart(event: TouchEvent, cardId: string) {
    console.log('🔵 Touch start on card:', cardId);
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
      console.log('🟠 Swiping left:', cardId, 'deltaX:', deltaX, 'transform:', transform);
      if (transform >= 40) {
        this.swipedCards.add(cardId);
        console.log('✅ Card swiped left - DELETE BUTTON SHOULD SHOW:', cardId);
      } else {
        this.swipedCards.delete(cardId);
      }
    } else if (deltaX < 0) { // Swiping right
      const transform = Math.max(deltaX, -80);
      this.cardTransforms.set(cardId, transform);
      console.log('🟡 Swiping right:', cardId, 'deltaX:', deltaX, 'transform:', transform);
      if (transform <= -40) {
        this.swipedCards.delete(cardId);
        console.log('🔴 Card swiped right - CLOSING:', cardId);
      }
    }
  }

  onTouchEnd(event: TouchEvent, cardId: string) {
    if (!this.isDragging || this.currentCardId !== cardId) return;
    
    const transform = this.cardTransforms.get(cardId) || 0;
    if (transform >= 40) {
      this.swipedCards.add(cardId);
    } else {
      this.swipedCards.delete(cardId);
      this.cardTransforms.set(cardId, 0);
    }
    
    this.isDragging = false;
    this.currentCardId = '';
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

  // Get card transform for smooth animation
  getCardTransform(cardId: string): string {
    const transform = this.cardTransforms.get(cardId) || 0;
    return `translateX(-${transform}px)`;
  }

  // Check if card is swiped
  isCardSwiped(cardId: string): boolean {
    return this.swipedCards.has(cardId);
  }

  // Delete absence request
  async deleteAbsenceRequest(requestId: string) {
    console.log('Delete request:', requestId);
    
    const requestToDelete = this.absenceRequests.find(req => req.id === requestId);
    if (!requestToDelete) {
      console.error('Request not found:', requestId);
      return;
    }

    try {
      const alert = await this.alertController.create({
        header: 'Delete Request',
        message: `Are you sure you want to delete this ${requestToDelete.type.toLowerCase()} absence request?`,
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
              // Remove from array
              this.absenceRequests = this.absenceRequests.filter(req => req.id !== requestId);
              
              // Clean up swipe state
              this.swipedCards.delete(requestId);
              this.cardTransforms.delete(requestId);
              
              // Update dashboard stats
              this.updateDashboardStats();
              
              console.log('✅ Request deleted successfully:', requestId);
            }
          }
        ],
        backdropDismiss: true,
        keyboardClose: true
      });

      await alert.present();
    } catch (error) {
      console.error('Error showing delete confirmation:', error);
    }
  }

  // Accept absence request (for Substitute users)
  async acceptAbsenceRequest(requestId: string) {
    console.log('Accept request:', requestId);
    
    const requestToAccept = this.absenceRequests.find(req => req.id === requestId);
    if (!requestToAccept) {
      console.error('Request not found:', requestId);
      return;
    }

    try {
      const alert = await this.alertController.create({
        header: 'Accept Request',
        message: `Accept this ${requestToAccept.type.toLowerCase()} absence request?`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'secondary'
          },
          {
            text: 'Accept',
            cssClass: 'primary',
            handler: () => {
              // Update request status to approved
              const requestIndex = this.absenceRequests.findIndex(req => req.id === requestId);
              if (requestIndex !== -1) {
                this.absenceRequests[requestIndex].status = 'approved';
                console.log('✅ Request accepted:', requestId);
                
                // Show success message
                this.showSuccessMessage('Request accepted successfully!');
              }
            }
          }
        ],
        backdropDismiss: true,
        keyboardClose: true
      });

      await alert.present();
    } catch (error) {
      console.error('Error showing accept confirmation:', error);
    }
  }

  // Show success message
  async showSuccessMessage(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'top',
      color: 'success'
    });
    await toast.present();
  }

  // TrackBy function for performance
  trackByRequestId(index: number, request: AbsenceRequest): string {
    return request.id;
  }

  /**
   * Load users from JSONPlaceholder API
   */
  loadUsers(): void {
    console.log('🔄 Starting to load users from API...');
    this.isLoadingUsers = true;
    this.usersError = null;

    const apiUrl = 'https://jsonplaceholder.typicode.com/users';
    console.log('📡 API URL:', apiUrl);

    try {
      this.http.get<User[]>(apiUrl)
        .subscribe({
          next: (users) => {
            console.log('✅ Users loaded successfully!');
            console.log('📊 Number of users:', users?.length || 0);
            console.log('👤 First user:', users?.[0]);
            this.users = users;
            this.isLoadingUsers = false;
            
            // Create absence requests from API data
            this.createAbsenceRequestsFromUsers(users);
            
            // Update dashboard statistics based on API data
            this.updateDashboardStats();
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
        type: user.username, // Using username as type (same as original dashboard)
        status: this.getRandomStatus(),
        leaveDate: user.email, // Using email as leave date (same as original dashboard)
        leaveDays: parseInt(user.phone) || 3, // Using phone as number of days (same as original dashboard)
        substitute: user.id.toString(), // Using user ID as substitute (same as original dashboard)
        dateCreated: user.name // Using name as date created
      };

      this.absenceRequests.push(absenceRequest);
      console.log(`📝 Created absence request ${index + 1}:`, absenceRequest);
    });

    console.log(`🎉 Successfully created ${this.absenceRequests.length} absence requests from API data`);
  }

  /**
   * Update dashboard statistics based on absence requests
   */
  private updateDashboardStats(): void {
    const stats = {
      available: Math.floor(Math.random() * 20) + 10, // Random 10-30
      approved: 0,
      pending: 0,
      denied: 0
    };

    // Count actual requests by status
    this.absenceRequests.forEach(request => {
      switch (request.status) {
        case 'approved':
          stats.approved++;
          break;
        case 'pending':
          stats.pending++;
          break;
        case 'denied':
          stats.denied++;
          break;
      }
    });

    this.dashboardStats = stats;
    console.log('📊 Updated dashboard stats:', this.dashboardStats);
  }



  /**
   * Get a random status for demo purposes
   */
  private getRandomStatus(): 'approved' | 'pending' | 'denied' | 'cancelled' {
    const statuses: ('approved' | 'pending' | 'denied' | 'cancelled')[] = ['approved', 'pending', 'denied', 'cancelled'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }

  /**
   * TrackBy function for users
   */
  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}

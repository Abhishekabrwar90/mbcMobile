import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { AbsenceRequestService, DashboardAbsenceRequest } from '../../../../core/services/absence-request.service';
import { AbsenceFormDataService } from '../../../../core/services/absence-form-data.service';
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
  
  // Absence requests - will be populated from service
  absenceRequests: DashboardAbsenceRequest[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController,
    private http: HttpClient,
    private absenceRequestService: AbsenceRequestService,
    private absenceFormDataService: AbsenceFormDataService
  ) {
    addIcons({ speedometerOutline, chatbubbleOutline, helpCircleOutline, people });
  }

  ngOnInit() {
    console.log('New Common Dashboard loaded');
    
    // Subscribe to absence requests from service
    this.absenceRequestService.getAbsenceRequests().subscribe(requests => {
      this.absenceRequests = requests;
      this.updateDashboardStatsFromService();
      console.log('📊 Absence requests updated:', requests.length);
    });
    
    // Load users from API (keeping original functionality)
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
  onFilterClick(event: Event) {
    console.log('Filter clicked');
    event.stopPropagation(); // Prevent any parent click handlers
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
        this.absenceRequests.sort((a, b) => new Date(b.dateCreated || b.leaveDate).getTime() - new Date(a.dateCreated || a.leaveDate).getTime());
        break;
      case 'dateCreatedOldest':
        this.absenceRequests.sort((a, b) => new Date(a.dateCreated || a.leaveDate).getTime() - new Date(b.dateCreated || b.leaveDate).getTime());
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

  /**
   * Create absence request with smart defaults
   */
  private createAbsenceRequestWithSmartDefaults(): void {
    console.log('Creating absence request with smart defaults');
    
    const smartPreset = this.absenceFormDataService.createSmartDefaults();
    this.absenceFormDataService.setFormPreset(smartPreset);
    
    this.router.navigate(['/teacher/absence-request-form']);
  }

  /**
   * Create absence request for specific type
   */
  private createAbsenceRequestForType(timeOffType: string): void {
    console.log('Creating absence request for type:', timeOffType);
    
    const typePreset = this.absenceFormDataService.createPresetForType(timeOffType);
    this.absenceFormDataService.setFormPreset(typePreset);
    
    this.router.navigate(['/teacher/absence-request-form']);
  }

  /**
   * Create blank absence request
   */
  private createBlankAbsenceRequest(): void {
    console.log('Creating blank absence request');
    
    // Clear any existing presets
    this.absenceFormDataService.clearFormPreset();
    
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
    // Navigate to absence details (job perspective) with the request data
    this.router.navigate(['/teacher/absence-details-job'], {
      queryParams: { id: requestId }
    }).then(success => {
      console.log('🎯 Navigation result:', success);
      if (success) {
        console.log('🎉 Navigation successful!');
      } else {
        console.log('❌ Navigation failed!');
      }
    }).catch(error => {
      console.error('🚨 Navigation error:', error);
      this.showToast('Navigation error occurred', 'danger');
    });
  }

  /**
   * Handle long press on card to show context menu
   */
  async onCardLongPress(request: DashboardAbsenceRequest, event: Event) {
    event.stopPropagation();
    event.preventDefault();
    
    const actionSheet = await this.actionSheetController.create({
      header: `${request.type} Request Options`,
      buttons: [
        {
          text: '👁️ View Details',
          icon: 'eye-outline',
          handler: () => {
            this.onCardClick(request.id);
          }
        },
        {
          text: '📋 Copy Request',
          icon: 'copy-outline',
          handler: () => {
            this.copyAbsenceRequest(request);
          }
        },
        {
          text: '🗑️ Delete Request',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteAbsenceRequest(request.id);
          }
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  /**
   * Copy an existing absence request
   */
  private copyAbsenceRequest(request: DashboardAbsenceRequest): void {
    console.log('Copying absence request:', request);
    
    const copyPreset = this.absenceFormDataService.createPresetFromAbsenceRequest(request);
    this.absenceFormDataService.setFormPreset(copyPreset);
    
    this.router.navigate(['/teacher/absence-request-form']);
  }


  /**
   * Show toast message
   */
  private async showToast(message: string, color: string = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color
    });
    await toast.present();
  }

  // Touch event handlers for swipe-to-delete and long press
  private touchStartTime = 0;
  private longPressTimeout: any = null;
  
  onTouchStart(event: TouchEvent, cardId: string) {
    console.log('🔵 Touch start on card:', cardId);
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
    this.isDragging = false;
    this.currentCardId = cardId;
    this.touchStartTime = Date.now();
    
    // Set up long press detection
    this.longPressTimeout = setTimeout(() => {
      if (!this.isDragging) {
        const request = this.absenceRequests.find(req => req.id === cardId);
        if (request) {
          this.onCardLongPress(request, event as any);
        }
      }
    }, 500); // 500ms for long press
    
    // Don't prevent default to allow vertical scrolling
  }

  onTouchEnd(event: TouchEvent, request: DashboardAbsenceRequest) {
    // Clear long press timeout
    if (this.longPressTimeout) {
      clearTimeout(this.longPressTimeout);
      this.longPressTimeout = null;
    }
    
    const touchDuration = Date.now() - this.touchStartTime;
    
    // If it was a short tap and not dragging, treat as regular click
    if (touchDuration < 500 && !this.isDragging) {
      // Let the click event handle navigation
    }
    
    // Handle swipe-to-delete functionality
    if (this.isDragging && this.currentCardId === request.id) {
      const transform = this.cardTransforms.get(request.id) || 0;
      if (transform >= 40) {
        this.swipedCards.add(request.id);
      } else {
        this.swipedCards.delete(request.id);
        this.cardTransforms.set(request.id, 0);
      }
      
      this.currentCardId = '';
    }
    
    this.isDragging = false;
  }

  onTouchMove(event: TouchEvent, cardId: string) {
    if (this.currentCardId !== cardId) return;
    
    const currentTouchX = event.touches[0].clientX;
    const currentTouchY = event.touches[0].clientY;
    const moveDeltaX = Math.abs(currentTouchX - this.touchStartX);
    const moveDeltaY = Math.abs(currentTouchY - this.touchStartY);
    
    // If user moved finger significantly, cancel long press and enable dragging
    if (moveDeltaX > 10 || moveDeltaY > 10) {
      if (this.longPressTimeout) {
        clearTimeout(this.longPressTimeout);
        this.longPressTimeout = null;
      }
      this.isDragging = true;
    }
    
    if (!this.isDragging) return;
    
    const swipeDeltaX = this.touchStartX - currentTouchX;
    const swipeDeltaY = Math.abs(this.touchStartY - currentTouchY);
    
    // Only allow horizontal swipes for card actions
    if (swipeDeltaY > 50) {
      // Allow vertical scrolling
      return;
    }
    
    // Only prevent default for very significant horizontal swipes to preserve clicks
    if (Math.abs(swipeDeltaX) > 10) {
      event.preventDefault();
    }
    
    // Close other cards first (single card swipe)
    this.closeOtherCards(cardId);
    
    if (swipeDeltaX > 0) { // Swiping left
      const transform = Math.min(swipeDeltaX, 80);
      this.cardTransforms.set(cardId, transform);
      console.log('🟠 Swiping left:', cardId, 'deltaX:', swipeDeltaX, 'transform:', transform);
      if (transform >= 40) {
        this.swipedCards.add(cardId);
        console.log('✅ Card swiped left - DELETE BUTTON SHOULD SHOW:', cardId);
      } else {
        this.swipedCards.delete(cardId);
      }
    } else if (swipeDeltaX < 0) { // Swiping right
      const transform = Math.max(swipeDeltaX, -80);
      this.cardTransforms.set(cardId, transform);
      console.log('🟡 Swiping right:', cardId, 'deltaX:', swipeDeltaX, 'transform:', transform);
      if (transform <= -40) {
        this.swipedCards.delete(cardId);
        console.log('🔴 Card swiped right - CLOSING:', cardId);
      }
    }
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
  trackByRequestId(index: number, request: DashboardAbsenceRequest): string {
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
   * Update dashboard statistics from the absence request service
   */
  private updateDashboardStatsFromService(): void {
    this.dashboardStats = this.absenceRequestService.getDashboardStats();
    console.log('📊 Updated dashboard stats from service:', this.dashboardStats);
  }

  /**
   * Handle delete button click with proper event handling
   */
  onDeleteButtonClick(requestId: string, event: Event) {
    console.log('🗑️ DELETE BUTTON CLICK EVENT! Request ID:', requestId);
    console.log('🗑️ Event type:', event.type);
    console.log('🗑️ Event target:', event.target);
    
    // Stop event propagation to prevent card click
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    
    // Call the delete function
    this.deleteAbsenceRequest(requestId);
  }

  /**
   * Handle delete button touch start
   */
  onDeleteTouchStart(event: Event) {
    console.log('🗑️ DELETE BUTTON TOUCH START!');
    event.stopPropagation();
  }

  /**
   * Delete an absence request (for teacher/employee)
   */
  async deleteAbsenceRequest(requestId: string) {
    console.log('🗑️ DELETE BUTTON CLICKED! Request ID:', requestId);
    console.log('🗑️ AlertController available:', !!this.alertController);
    console.log('🗑️ Platform:', navigator.userAgent);
    
    // Force fallback immediately for iOS Safari since alerts are unreliable
    const isIOSSafari = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    console.log('🗑️ Is iOS Safari:', isIOSSafari);
    
    if (isIOSSafari) {
      console.log('🗑️ iOS detected - using browser confirm directly (most reliable)');
      this.useBrowserConfirm(requestId);
      return;
    }
    
    // Try regular alert for non-iOS
    console.log('🗑️ Attempting regular Ionic alert...');
    try {
      const alert = await this.alertController.create({
        header: 'Delete Absence Request',
        message: 'Are you sure you want to delete this request?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'secondary',
            handler: () => {
              console.log('🗑️ User cancelled deletion');
              return true;
            }
          },
          {
            text: 'Delete',
            cssClass: 'danger',
            handler: () => {
              console.log('🗑️ User confirmed deletion');
              this.confirmDeleteAbsenceRequest(requestId);
              return true;
            }
          }
        ]
      });

      console.log('🗑️ Alert created, about to present...');
      await alert.present();
      console.log('🗑️ Alert presented successfully');
      
    } catch (error) {
      console.error('🗑️ Alert failed, using fallback:', error);
      this.useBrowserConfirm(requestId);
    }
  }

  /**
   * Use browser confirm as final fallback
   */
  private useBrowserConfirm(requestId: string) {
    console.log('🗑️ Showing browser confirm dialog...');
    const userConfirmed = confirm('Are you sure you want to delete this request?');
    console.log('🗑️ User response:', userConfirmed ? 'confirmed' : 'cancelled');
    
    if (userConfirmed) {
      this.confirmDeleteAbsenceRequest(requestId);
    }
  }

  /**
   * Show toast confirmation as fallback
   */
  async showToastConfirmation(requestId: string) {
    console.log('🗑️ Creating toast confirmation...');
    console.log('🗑️ ToastController available:', !!this.toastController);
    
    try {
      const toast = await this.toastController.create({
        message: 'Are you sure you want to delete this request?',
        position: 'top',
        duration: 0, // Don't auto-dismiss
        cssClass: 'delete-confirmation-toast',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            handler: () => {
              console.log('🗑️ User cancelled via toast');
              return true;
            }
          },
          {
            text: 'Delete',
            handler: () => {
              console.log('🗑️ User confirmed deletion via toast');
              this.confirmDeleteAbsenceRequest(requestId);
              return true;
            }
          }
        ]
      });
      
      console.log('🗑️ Toast created successfully, about to present...');
      
      await toast.present();
      console.log('🗑️ Toast confirmation presented successfully');
      
      // Check if toast is actually visible
      setTimeout(() => {
        const toastElement = document.querySelector('ion-toast');
        console.log('🗑️ Toast element found:', !!toastElement);
        if (toastElement) {
          console.log('🗑️ Toast element display:', getComputedStyle(toastElement).display);
        }
      }, 100);
      
    } catch (error) {
      console.error('🗑️ Error creating/presenting toast:', error);
      console.log('🗑️ Toast failed, falling back to browser confirm...');
      throw error; // This will trigger the browser confirm fallback
    }
  }

  /**
   * Confirm and execute the deletion
   */
  async confirmDeleteAbsenceRequest(requestId: string) {
    const success = this.absenceRequestService.deleteAbsenceRequest(requestId);
    
    if (success) {
      const toast = await this.toastController.create({
        message: '🗑️ Absence request deleted successfully',
        duration: 2000,
        position: 'top',
        color: 'success'
      });
      await toast.present();
    } else {
      const toast = await this.toastController.create({
        message: '❌ Failed to delete absence request',
        duration: 2000,
        position: 'top',
        color: 'danger'
      });
      await toast.present();
    }
  }

  /**
   * Handle card arrow click - now includes option to delete for teachers
   */
  async onCardArrowClick(requestId: string) {
    const request = this.absenceRequests.find(r => r.id === requestId);
    if (!request) return;

    const actionSheet = await this.actionSheetController.create({
      header: 'Absence Request Actions',
      subHeader: `What would you like to do with this ${request.type.toLowerCase()} request?`,
      buttons: [
        {
          text: 'View Details',
          icon: 'eye-outline',
          handler: () => {
            console.log('View details for request:', requestId);
            // Navigate to absence details (job perspective)
            this.router.navigate(['/teacher/absence-details-job'], {
              queryParams: { id: requestId }
            });
          }
        },
        {
          text: 'View Substitute Details',
          icon: 'people-outline',
          handler: () => {
            console.log('View substitute details for request:', requestId);
            // Navigate to job details page with substitute view
            this.router.navigate(['/teacher/absence-details-job'], {
              queryParams: { id: requestId, view: 'substitute' }
            });
          }
        },
        {
          text: 'Edit Request',
          icon: 'create-outline',
          handler: () => {
            console.log('Edit request:', requestId);
            // Navigate to edit page if needed
          }
        },
        {
          text: 'Delete Request',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deleteAbsenceRequest(requestId);
          }
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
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

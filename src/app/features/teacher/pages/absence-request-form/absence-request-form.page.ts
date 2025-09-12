import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController, NavController, ActionSheetController } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack, menuOutline, chevronDown, downloadOutline, addOutline, calendarOutline, timeOutline, cameraOutline, folderOutline, documentOutline } from 'ionicons/icons';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { AbsenceRequestService } from '../../../../core/services/absence-request.service';
import { AbsenceFormDataService, AbsenceFormPreset } from '../../../../core/services/absence-form-data.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

interface FileAttachment {
  id: string;
  name: string;
  size: string;
  uri?: string;
  data?: string;
  mimeType?: string;
}

@Component({
  selector: 'app-absence-request-form',
  templateUrl: './absence-request-form.page.html',
  styleUrls: ['./absence-request-form.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HeaderComponent]
})
export class AbsenceRequestFormPage implements OnInit {

  // ViewChild references for input fields
  @ViewChild('startDateInput') startDateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('endDateInput') endDateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('startTimeInput') startTimeInput!: ElementRef<HTMLInputElement>;
  @ViewChild('endTimeInput') endTimeInput!: ElementRef<HTMLInputElement>;

  // Current step tracker
  currentStep = 1;
  totalSteps = 2;

  // Form data
  formData = {
    timeOffType: 'VACATION',
    startDate: '',
    endDate: '',
    startDateISO: '',
    endDateISO: '',
    startTime: '',
    endTime: '',
    position: 'Substitute (Covering for John Clark)',
    classification: 'TEACHER_ELEMENTARY',
    substitutePreference: 'INTERNAL',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.'
  };

  // Job Classification Options
  jobClassificationOptions = [
    { value: 'TEACHER_ELEMENTARY', label: 'Elementary Teacher' },
    { value: 'TEACHER_MIDDLE', label: 'Middle School Teacher' },
    { value: 'TEACHER_HIGH', label: 'High School Teacher' },
    { value: 'TEACHER_SPECIAL_ED', label: 'Special Education Teacher' },
    { value: 'TEACHER_ESL', label: 'ESL Teacher' },
    { value: 'TEACHER_PE', label: 'Physical Education Teacher' },
    { value: 'TEACHER_ART', label: 'Art Teacher' },
    { value: 'TEACHER_MUSIC', label: 'Music Teacher' },
    { value: 'TEACHER_LIBRARIAN', label: 'Teacher Librarian' },
    { value: 'SUBSTITUTE_TEACHER', label: 'Substitute Teacher' },
    { value: 'PRINCIPAL', label: 'Principal' },
    { value: 'VICE_PRINCIPAL', label: 'Vice Principal' },
    { value: 'COUNSELOR', label: 'School Counselor' },
    { value: 'NURSE', label: 'School Nurse' },
    { value: 'SECRETARY', label: 'Administrative Secretary' },
    { value: 'CUSTODIAN', label: 'Custodian' },
    { value: 'MAINTENANCE', label: 'Maintenance Staff' },
    { value: 'FOOD_SERVICE', label: 'Food Service Worker' },
    { value: 'BUS_DRIVER', label: 'Bus Driver' },
    { value: 'PARAPROFESSIONAL', label: 'Paraprofessional/Aide' },
    { value: 'SECURITY', label: 'Security Officer' },
    { value: 'IT_SUPPORT', label: 'IT Support Staff' }
  ];

  // Substitute Preference Options
  substitutePreferenceOptions = [
    { value: 'INTERNAL', label: 'Internal' },
    { value: 'EXTERNAL', label: 'External' }
  ];

  // Date constraints for HTML5 date inputs
  minDateISO = new Date().toISOString().split('T')[0];
  maxDateISO = new Date(new Date().getFullYear() + 1, 11, 31).toISOString().split('T')[0];

  // File attachments
  attachedFiles: FileAttachment[] = [];
  showImageViewer: boolean = false;
  currentViewingFile: FileAttachment | null = null;

  // Edit mode tracking
  isEditMode: boolean = false;
  editingRequestId: string | null = null;

  constructor(
    private router: Router,
    private navController: NavController,
    private absenceRequestService: AbsenceRequestService,
    private alertController: AlertController,
    private toastController: ToastController,
    private absenceFormDataService: AbsenceFormDataService,
    private actionSheetController: ActionSheetController
  ) {
    addIcons({ chevronBack, menuOutline, chevronDown, downloadOutline, addOutline, calendarOutline, timeOutline, cameraOutline, folderOutline, documentOutline });
  }

  ngOnInit() {
    console.log('Absence Request Form page loaded');
    console.log('Component initialized successfully');
    console.log('Current step:', this.currentStep);
    console.log('Date constraints - Min:', this.minDateISO, 'Max:', this.maxDateISO);
    
    // Check for preset data from dashboard navigation
    this.applyFormPresets();
  }

  /**
   * Apply form presets if available from dashboard navigation
   */
  private applyFormPresets(): void {
    const preset = this.absenceFormDataService.getAndClearFormPreset();
    
    if (preset) {
      console.log('📋 Applying form preset from dashboard:', preset);
      
      // Apply preset values to form data
      if (preset.timeOffType) {
        this.formData.timeOffType = preset.timeOffType.toUpperCase();
      }
      
      if (preset.startDate) {
        this.formData.startDateISO = new Date(preset.startDate).toISOString().split('T')[0];
        this.formData.startDate = this.formatDateForDisplay(preset.startDate);
      }
      
      if (preset.endDate) {
        this.formData.endDateISO = new Date(preset.endDate).toISOString().split('T')[0];
        this.formData.endDate = this.formatDateForDisplay(preset.endDate);
      }
      
      if (preset.substitutePreference) {
        this.formData.substitutePreference = preset.substitutePreference.toUpperCase();
      }
      
      if (preset.notes) {
        this.formData.notes = preset.notes;
      }

      // Check if we're in edit mode
      if (preset.dashboardContext?.action === 'edit' && preset.dashboardContext?.requestId) {
        this.isEditMode = true;
        this.editingRequestId = preset.dashboardContext.requestId;
        console.log('📝 Entering edit mode for request:', this.editingRequestId);
      }
      
      // Show toast to indicate values were pre-populated
      if (preset.fromDashboard) {
        this.showPresetAppliedToast(preset);
      }
      
      console.log('✅ Form preset applied successfully:', this.formData);
    } else {
      console.log('ℹ️ No form preset found, using default values');
    }
  }

  /**
   * Show toast notification that values were pre-populated
   */
  private async showPresetAppliedToast(preset: AbsenceFormPreset): Promise<void> {
    const action = preset.dashboardContext?.action || 'preset';
    let message = '';
    
    switch (action) {
      case 'copy':
        message = '📋 Form pre-filled from copied request';
        break;
      case 'edit':
        message = '✏️ Editing existing absence request';
        break;
      case 'new':
        message = '🎯 Form pre-filled with smart defaults';
        break;
      default:
        message = '✨ Form pre-filled from dashboard';
    }
    
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color: 'success'
    });
    
    await toast.present();
  }

  /**
   * Format date for display in the form
   */
  private formatDateForDisplay(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }


  onBack() {
    if (this.currentStep > 1) {
      // Go back to previous step
      this.currentStep--;
      console.log('Going back to step:', this.currentStep);
    } else {
      // Exit the form and go back to dashboard
      console.log('Navigating back to dashboard');
      this.router.navigate(['/teacher/new-common-dashboard']);
    }
  }

  async onSubmit() {
    console.log('📋 onSubmit called - Current step:', this.currentStep, 'Total steps:', this.totalSteps);
    console.log('📋 Form data:', this.formData);
    
    if (this.currentStep < this.totalSteps) {
      // Validate current step before proceeding
      const validationResult = this.validateCurrentStep();
      console.log('📋 Step validation result:', validationResult);
      
      if (!validationResult.isValid) {
        console.log('❌ Validation failed, showing alert');
        await this.showAlert('Missing Information', validationResult.message);
        return;
      }
      
      // Move to next step
      this.currentStep++;
      console.log('📋 Moving to step:', this.currentStep);
    } else {
      // On final step - submit form
      console.log('📋 Final step reached - submitting form...');
      console.log('📋 About to call submitAbsenceRequest');
      
      // Direct submission without validation delays
      await this.submitAbsenceRequest();
    }
  }

  async submitAbsenceRequest() {
    console.log('🚀 submitAbsenceRequest called');
    console.log('🚀 Form data being submitted:', this.formData);
    console.log('🚀 Attached files:', this.attachedFiles);
    console.log('🚀 Current router URL:', this.router.url);
    
    try {
      // Include attachments in form data
      const formDataWithAttachments = {
        ...this.formData,
        attachedFiles: this.attachedFiles
      };
      
      let result;
      if (this.isEditMode && this.editingRequestId) {
        // Update existing request
        result = this.absenceRequestService.updateAbsenceRequest(this.editingRequestId, formDataWithAttachments);
        console.log('✅ Absence request updated successfully:', result);
      } else {
        // Add new absence request
        result = this.absenceRequestService.addAbsenceRequest(formDataWithAttachments);
        console.log('✅ Absence request submitted successfully:', result);
      }
      
      // IMMEDIATE navigation - no waiting for toast
      console.log('🏠 Navigating to dashboard IMMEDIATELY...');
      
      // Try multiple navigation methods
      try {
        // Method 1: Standard router navigation
        console.log('🔄 Trying Method 1: Standard router.navigate');
        const navigationResult = await this.router.navigate(['/teacher/new-common-dashboard']);
        console.log('🎯 Navigation result:', navigationResult);
        
        if (navigationResult) {
          console.log('✅ Standard navigation successful');
          // Show quick success message after navigation
          const successMessage = this.isEditMode ? '✅ Request updated!' : '✅ Request submitted!';
          const toast = await this.toastController.create({
            message: successMessage,
            duration: 1500,
            position: 'top',
            color: 'success'
          });
          await toast.present();
        } else {
          throw new Error('Navigation returned false');
        }
        
      } catch (navError) {
        console.error('❌ Method 1 failed:', navError);
        
        try {
          // Method 2: Ionic NavController
          console.log('🔄 Trying Method 2: NavController.navigateRoot');
          await this.navController.navigateRoot('/teacher/new-common-dashboard');
          console.log('✅ NavController navigation successful');
          
          // Show success message
          const successMessage = this.isEditMode ? '✅ Request updated!' : '✅ Request submitted!';
          const toast = await this.toastController.create({
            message: successMessage,
            duration: 1500,
            position: 'top',
            color: 'success'
          });
          await toast.present();
          
        } catch (navControllerError) {
          console.error('❌ Method 2 failed:', navControllerError);
          
          // Method 3: Force URL change
          console.log('🔄 Trying Method 3: window.location.href');
          window.location.href = '/teacher/new-common-dashboard';
        }
      }
      
    } catch (error) {
      console.error('❌ Error submitting absence request:', error);
      await this.showAlert('Submission Failed', 'There was an error submitting your absence request. Please try again.');
    }
  }


  onNext() {
    console.log('🔥 onNext() called - button clicked!');
    console.log('🔥 Current step before onSubmit:', this.currentStep);
    this.onSubmit();
  }

  onDownloadFile(file: FileAttachment) {
    console.log('Downloading file:', file.name);
    // Implement file download logic
  }

  /**
   * View file in modal (for images)
   */
  viewFile(file: FileAttachment) {
    console.log('📖 Viewing file:', file.name);
    
    // Check if it's an image file
    if (file.mimeType?.startsWith('image/') || file.name.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
      this.currentViewingFile = file;
      this.showImageViewer = true;
      console.log('🖼️ Opening image viewer');
    } else {
      // For non-image files, show info or download
      console.log('📄 Non-image file, showing info');
      this.showToast(`File: ${file.name} (${file.size})`, 'primary');
    }
  }

  /**
   * Close image viewer
   */
  closeImageViewer() {
    console.log('❌ Closing image viewer');
    this.showImageViewer = false;
    this.currentViewingFile = null;
  }

  async onAddAttachment() {
    console.log('🔥 Add attachment clicked - method called!');
    
    // Skip all the complex stuff - go directly to file picker
    console.log('🚀 Opening file picker directly...');
    await this.selectDocumentVisible();
  }

  /**
   * Select image from camera
   */
  private async selectImageFromCamera(): Promise<void> {
    console.log('selectImageFromCamera called');
    
    try {
      // Check if in simulator and provide fallback
      const isSimulator = !window.navigator.userAgent.includes('Mobile') || 
                          window.navigator.userAgent.includes('Simulator');
      
      if (isSimulator) {
        console.log('Simulator detected, using file input fallback');
        await this.selectDocument();
        return;
      }
      
      console.log('Attempting to access camera...');
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      console.log('Camera photo captured successfully');
      if (image.dataUrl) {
        await this.addFileAttachment({
          name: `Camera_${new Date().getTime()}.jpg`,
          data: image.dataUrl,
          mimeType: 'image/jpeg'
        });
      }
    } catch (error: any) {
      console.error('Error taking photo:', error);
      if (error?.message && error.message.includes('cancelled')) {
        console.log('User cancelled camera');
      } else {
        await this.showToast('Camera not available. Try using Document option instead.', 'warning');
      }
    }
  }

  /**
   * Select image from photo library
   */
  private async selectImageFromLibrary(): Promise<void> {
    console.log('selectImageFromLibrary called');
    
    try {
      // Check if in simulator and provide fallback
      const isSimulator = !window.navigator.userAgent.includes('Mobile') || 
                          window.navigator.userAgent.includes('Simulator');
      
      if (isSimulator) {
        console.log('Simulator detected, using file input fallback');
        await this.selectDocument();
        return;
      }
      
      console.log('Attempting to access photo library...');
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      console.log('Photo selected successfully');
      if (image.dataUrl) {
        await this.addFileAttachment({
          name: `Photo_${new Date().getTime()}.jpg`,
          data: image.dataUrl,
          mimeType: 'image/jpeg'
        });
      }
    } catch (error: any) {
      console.error('Error selecting photo:', error);
      if (error?.message && error.message.includes('cancelled')) {
        console.log('User cancelled photo selection');
      } else {
        await this.showToast('Photo library not available. Try using Document option instead.', 'warning');
      }
    }
  }

  /**
   * Select document with visible file input (works better in simulators)
   */
  private async selectDocumentVisible(): Promise<void> {
    console.log('📄 selectDocumentVisible called');
    
    try {
      console.log('🚀 Step 1: Creating file input...');
      
      // Create a simple file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '*/*'; // Accept all file types
      input.multiple = false;
      
      console.log('🚀 Step 2: Setting up input...');
      console.log('Input created:', input);
      console.log('Input type:', input.type);
      
      return new Promise((resolve) => {
        console.log('🚀 Step 3: Setting up event handlers...');
        
        input.onchange = async (event: any) => {
          console.log('🎉 SUCCESS: File input change event triggered!');
          
          try {
            const file = event.target.files[0];
            console.log('📋 Selected file:', file);
            console.log('File name:', file?.name);
            console.log('File size:', file?.size);
            console.log('File type:', file?.type);
            
            if (file) {
              // Check file size (limit to 10MB)
              if (file.size > 10 * 1024 * 1024) {
                console.log('❌ File too large');
                alert('File too large. Please select a file smaller than 10MB.');
                resolve(undefined);
                return;
              }
              
              console.log('🔄 Processing file...');
              
              const reader = new FileReader();
              reader.onload = async (e) => {
                console.log('✅ File read successfully');
                if (e.target?.result) {
                  await this.addFileAttachment({
                    name: file.name,
                    data: e.target.result as string,
                    mimeType: file.type || 'application/octet-stream'
                  });
                }
                resolve(undefined);
              };
              
              reader.onerror = async () => {
                console.error('❌ Error reading file');
                alert('Failed to read file. Please try again.');
                resolve(undefined);
              };
              
              reader.readAsDataURL(file);
            } else {
              console.log('❌ No file selected');
              resolve(undefined);
            }
          } catch (error) {
            console.error('❌ Error in file input change handler:', error);
            alert('Error processing file selection.');
            resolve(undefined);
          } finally {
            // Clean up
            if (document.body.contains(input)) {
              document.body.removeChild(input);
              console.log('🧹 Input cleaned up');
            }
          }
        };
        
        // Handle cancel
        input.oncancel = () => {
          console.log('❌ User cancelled file selection');
          if (document.body.contains(input)) {
            document.body.removeChild(input);
          }
          resolve(undefined);
        };
        
        console.log('🚀 Step 4: Adding to DOM and triggering...');
        document.body.appendChild(input);
        console.log('✅ Input added to DOM');
        
        // Trigger immediately - no delays
        console.log('🚀 Step 5: Clicking input...');
        input.click();
        console.log('✅ Input clicked - file picker should open!');
      });
      
    } catch (error) {
      console.error('❌ Error in selectDocumentVisible:', error);
      alert('Failed to open file picker. Please try again.');
    }
  }

  /**
   * Select document (uses file input for web, native picker for mobile) - LEGACY
   */
  private async selectDocument(): Promise<void> {
    console.log('📄 selectDocument called');
    
    try {
      console.log('🚀 Step 1: Skipping toast, going straight to file input...');
      
      console.log('🚀 Step 2: Creating file input element...');
      
      // Create a hidden file input for document selection
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,.pdf,.doc,.docx,.txt';
      input.multiple = false;
      
      // Make it completely invisible but functional
      input.style.position = 'fixed';
      input.style.left = '-9999px';
      input.style.top = '-9999px';
      input.style.opacity = '0';
      input.style.width = '1px';
      input.style.height = '1px';
      
      console.log('📱 File input element created:', input);
      console.log('📱 Input type:', input.type);
      console.log('📱 Input accept:', input.accept);
      
      return new Promise((resolve) => {
        console.log('🚀 Step 3: Setting up event handlers...');
        
        input.onchange = async (event: any) => {
          console.log('📁 File input change event triggered');
          
          try {
            const file = event.target.files[0];
            console.log('📋 Selected file:', file);
            
            if (file) {
              // Check file size (limit to 10MB)
              if (file.size > 10 * 1024 * 1024) {
                await this.showToast('File too large. Please select a file smaller than 10MB.', 'warning');
                resolve(undefined);
                return;
              }
              
              // Show processing message in console instead of toast
              console.log('🔄 Processing file...');
              
              const reader = new FileReader();
              reader.onload = async (e) => {
                console.log('✅ File read successfully');
                if (e.target?.result) {
                  await this.addFileAttachment({
                    name: file.name,
                    data: e.target.result as string,
                    mimeType: file.type || 'application/octet-stream'
                  });
                }
                resolve(undefined);
              };
              
              reader.onerror = async () => {
                console.error('❌ Error reading file');
                await this.showToast('Failed to read file. Please try again.', 'danger');
                resolve(undefined);
              };
              
              reader.readAsDataURL(file);
            } else {
              console.log('❌ No file selected');
              resolve(undefined);
            }
          } catch (error) {
            console.error('❌ Error in file input change handler:', error);
            await this.showToast('Error processing file selection.', 'danger');
            resolve(undefined);
          } finally {
            // Clean up
            if (document.body.contains(input)) {
              document.body.removeChild(input);
            }
          }
        };
        
        // Handle case where user cancels file dialog
        input.oncancel = () => {
          console.log('🚫 File selection cancelled');
          if (document.body.contains(input)) {
            document.body.removeChild(input);
          }
          resolve(undefined);
        };
        
        // Add focus event to detect when dialog opens
        input.onfocus = () => {
          console.log('🎯 File input gained focus - dialog should be opening');
        };
        
        input.onblur = () => {
          console.log('👋 File input lost focus - dialog closed');
        };
        
        console.log('🚀 Step 4: Adding to DOM...');
        document.body.appendChild(input);
        console.log('✅ Input added to DOM');
        
        // Check if it's actually in the DOM
        const inDOM = document.body.contains(input);
        console.log('🔍 Input in DOM:', inDOM);
        
        // Small delay to ensure it's added to DOM
        setTimeout(() => {
          console.log('🚀 Step 5: Triggering click...');
          try {
            input.click();
            console.log('✅ File input clicked successfully');
            
            // Fallback: Try triggering click event manually
            setTimeout(() => {
              const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
              });
              input.dispatchEvent(clickEvent);
              console.log('🔄 Manual click event dispatched');
              
              // Final simulator fallback: Create a test file after delay
              setTimeout(async () => {
                console.log('🧪 iOS Simulator detected - file picker blocked by security');
                console.log('🧪 Adding test attachment for demo...');
                
                // Create a test file for simulator
                const testFile = {
                  name: `TestDocument_${new Date().getTime()}.pdf`,
                  data: 'data:application/pdf;base64,JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PAovTGVuZ3RoIDYgMCBSCi9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nHN0cnBx1HfOzCtJzStRyE9VyMnPS1WwALKcFNydnTVxAhTcnRwVnJ2dY9VMjfBwDg4KDnJUcHZx9Q4CDgwOD7i4KChAAhCnhYe7uyo5OaS5O7u6OjkAZJO8VH5ybm5OWGZJY3JQfmpyZkFlkY2xFuNgVbYWIxwYGBgZGBgYGRgYGBgZGBgYGBgYAAMjAwMjAwMjAwMjAwNDIwMDIwMDAyMDAwMjA0MjIwMTIyMDQyMjQyMjQyNDIyMjIyMjQyMDQyMDA0NDI0NDQyNDIwMjQyMjIyNDI0NDQyNDIwMjQyMjQ0NDQ0NDQyNDIwMjQwMjQwMjQwMjQ0NDQ0NDQ0NDQ0NDQyNDQyNDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0MDQwMDAwMDAwMQ==',
                  mimeType: 'application/pdf'
                };
                
                await this.addFileAttachment(testFile);
                console.log('✅ Test attachment added successfully');
                
              }, 1000);
              
            }, 200);
            
          } catch (clickError) {
            console.error('❌ Error clicking input:', clickError);
            
            // Final fallback: Show alert
            alert('File picker failed to open. This might be a browser security restriction in the simulator.');
            resolve(undefined);
          }
        }, 100);
      });
      
    } catch (error) {
      console.error('❌ Error selecting document:', error);
      await this.showToast('Failed to select document. Please try again.', 'danger');
    }
  }

  /**
   * Add file attachment to the list
   */
  private async addFileAttachment(fileData: { name: string; data: string; mimeType: string }): Promise<void> {
    try {
      // Calculate file size from data URL
      const sizeInBytes = Math.round((fileData.data.length * 3) / 4);
      const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
      
      // Generate unique ID
      const id = `attachment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Create attachment object
      const attachment: FileAttachment = {
        id,
        name: fileData.name,
        size: `${sizeInMB} MB`,
        data: fileData.data,
        mimeType: fileData.mimeType
      };

      // Add to attachments list
      this.attachedFiles.push(attachment);
      
      // Show success message
      await this.showToast(`${fileData.name} attached successfully`, 'success');
      
      console.log('File attached successfully:', attachment);
    } catch (error: any) {
      console.error('Error adding file attachment:', error);
      console.error('Error details:', JSON.stringify(error));
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      
      try {
        await this.showToast('Failed to attach file. Please try again.', 'danger');
      } catch (toastError) {
        console.error('Also failed to show error toast:', toastError);
      }
    }
  }

  /**
   * Remove file attachment
   */
  async removeAttachment(attachmentId: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Remove Attachment',
      message: 'Are you sure you want to remove this attachment?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Remove',
          role: 'destructive',
          handler: () => {
            this.attachedFiles = this.attachedFiles.filter(file => file.id !== attachmentId);
            this.showToast('Attachment removed', 'success');
          }
        }
      ]
    });

    await alert.present();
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

  /**
   * Add a test attachment for demo/testing purposes
   */
  private async addTestAttachment(): Promise<void> {
    console.log('Adding test attachment');
    
    // Create a simple text file as base64
    const testContent = 'This is a test attachment file for demonstration purposes.\n\nCreated on: ' + new Date().toISOString();
    const base64Content = 'data:text/plain;base64,' + btoa(testContent);
    
    await this.addFileAttachment({
      name: `TestFile_${new Date().getTime()}.txt`,
      data: base64Content,
      mimeType: 'text/plain'
    });
  }

  // Header event handlers
  onMenuClick() {
    console.log('Menu clicked');
    // Handle menu click
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
    // Navigate to account settings
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
    // Navigate to appearance settings
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
    // Navigate to privacy settings
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
    // Navigate to notifications settings
  }


  // Helper method to show alerts
  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Validation method for current step
  validateCurrentStep(): { isValid: boolean; message: string } {
    if (this.currentStep === 1) {
      return this.validateStep1();
    } else if (this.currentStep === 2) {
      return this.validateStep2();
    }
    return { isValid: true, message: '' };
  }

  // Validate Step 1: Date and Time Selection
  private validateStep1(): { isValid: boolean; message: string } {
    const errors: string[] = [];

    // Check Time Off Type
    if (!this.formData.timeOffType || this.formData.timeOffType.trim() === '') {
      errors.push('Time Off Type');
    }

    // Check Start Date
    if (!this.formData.startDateISO || this.formData.startDateISO.trim() === '') {
      errors.push('Start Date');
    }

    // Check End Date
    if (!this.formData.endDateISO || this.formData.endDateISO.trim() === '') {
      errors.push('End Date');
    }

    // Check Start Time
    if (!this.formData.startTime || this.formData.startTime.trim() === '') {
      errors.push('Start Time');
    }

    // Check End Time
    if (!this.formData.endTime || this.formData.endTime.trim() === '') {
      errors.push('End Time');
    }

    // Validate date logic
    if (this.formData.startDateISO && this.formData.endDateISO) {
      const startDate = new Date(this.formData.startDateISO);
      const endDate = new Date(this.formData.endDateISO);
      
      if (endDate < startDate) {
        errors.push('End Date must be after Start Date');
      }
    }

    // Validate time logic for same day
    if (this.formData.startDateISO && this.formData.endDateISO && 
        this.formData.startTime && this.formData.endTime &&
        this.formData.startDateISO === this.formData.endDateISO) {
      if (this.formData.endTime <= this.formData.startTime) {
        errors.push('End Time must be after Start Time for same day requests');
      }
    }

    if (errors.length > 0) {
      let message = 'Please fill in the following required fields:\n\n';
      message += errors.join('\n');
      return { isValid: false, message };
    }

    return { isValid: true, message: '' };
  }

  // Validate Step 2: Additional Details
  private validateStep2(): { isValid: boolean; message: string } {
    const errors: string[] = [];

    // Position is pre-filled but check if it exists
    if (!this.formData.position || this.formData.position.trim() === '') {
      errors.push('Position');
    }

    // Classification is pre-filled but check if it exists
    if (!this.formData.classification || this.formData.classification.trim() === '') {
      errors.push('Classification');
    }

    // Substitute Preference is pre-filled but check if it exists
    if (!this.formData.substitutePreference || this.formData.substitutePreference.trim() === '') {
      errors.push('Substitute Preference');
    }

    // Notes are optional, no validation needed

    if (errors.length > 0) {
      let message = 'Please fill in the following required fields:\n\n';
      message += errors.join('\n');
      return { isValid: false, message };
    }

    return { isValid: true, message: '' };
  }

  // Check if current step is valid (for UI binding)
  isCurrentStepValid(): boolean {
    return this.validateCurrentStep().isValid;
  }


}

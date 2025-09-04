import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-create-absence',
  templateUrl: './create-absence.page.html',
  styleUrls: ['./create-absence.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class CreateAbsencePage {
  absenceForm: FormGroup;
  absenceTypes = [
    { value: 'sick', label: 'Sick Leave' },
    { value: 'personal', label: 'Personal Leave' },
    { value: 'emergency', label: 'Emergency Leave' },
    { value: 'other', label: 'Other' }
  ];

  constructor(private formBuilder: FormBuilder) {
    this.absenceForm = this.formBuilder.group({
      type: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]],
      description: ['', Validators.minLength(20)]
    });
  }

  onSubmit() {
    if (this.absenceForm.valid) {
      console.log('Absence form submitted:', this.absenceForm.value);
      // Handle form submission
    }
  }

  onCancel() {
    // Navigate back
    console.log('Cancel creation');
  }
}

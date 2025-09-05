import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';

@Component({
  selector: 'app-date-picker-modal',
  templateUrl: './date-picker-modal.component.html',
  styleUrls: ['./date-picker-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class DatePickerModalComponent implements OnInit {
  @Input() selectedDate: string = '';
  @Input() title: string = 'Select Date';
  @Input() minDate: string = '';
  @Input() maxDate: string = '';

  currentDate: string = '';

  constructor(private modalController: ModalController) {}

  ngOnInit() {
    this.currentDate = this.selectedDate || new Date().toISOString();
  }

  onDateChange(event: any) {
    this.currentDate = event.detail.value;
  }

  confirm() {
    this.modalController.dismiss(this.currentDate);
  }

  cancel() {
    this.modalController.dismiss();
  }
}
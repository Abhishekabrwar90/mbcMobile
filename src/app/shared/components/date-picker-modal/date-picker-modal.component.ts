import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, chevronForward, close, chevronDown } from 'ionicons/icons';

interface CalendarDay {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  disabled?: boolean;
}

@Component({
  selector: 'app-date-picker-modal',
  templateUrl: './date-picker-modal.component.html',
  styleUrls: ['./date-picker-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class DatePickerModalComponent {
  @Input() isOpen = false;
  @Input() selectedDate: Date | null = null;
  @Input() title = 'Select date';
  @Output() dateSelected = new EventEmitter<Date>();
  @Output() closed = new EventEmitter<void>();

  currentDate = new Date();
  viewDate = new Date();
  calendarDays: CalendarDay[] = [];
  weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  constructor() {
    addIcons({ chevronBack, chevronForward, close, chevronDown });
    this.generateCalendar();
  }

  ngOnInit() {
    if (this.selectedDate) {
      this.viewDate = new Date(this.selectedDate);
    }
    this.generateCalendar();
  }

  ngOnChanges() {
    if (this.selectedDate) {
      this.viewDate = new Date(this.selectedDate);
    }
    this.generateCalendar();
  }

  generateCalendar() {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // First day of the calendar (including previous month days)
    const firstCalendarDay = new Date(firstDay);
    firstCalendarDay.setDate(firstCalendarDay.getDate() - firstDay.getDay());
    
    // Generate 42 days (6 weeks)
    this.calendarDays = [];
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
      const currentCalendarDay = new Date(firstCalendarDay);
      currentCalendarDay.setDate(firstCalendarDay.getDate() + i);
      
      const isCurrentMonth = currentCalendarDay.getMonth() === month;
      const isToday = this.isSameDay(currentCalendarDay, today);
      const isSelected = this.selectedDate ? this.isSameDay(currentCalendarDay, this.selectedDate) : false;
      
      this.calendarDays.push({
        date: currentCalendarDay.getDate(),
        isCurrentMonth,
        isToday,
        isSelected,
        disabled: !isCurrentMonth
      });
    }
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  }

  previousMonth() {
    this.viewDate.setMonth(this.viewDate.getMonth() - 1);
    this.generateCalendar();
  }

  nextMonth() {
    this.viewDate.setMonth(this.viewDate.getMonth() + 1);
    this.generateCalendar();
  }

  selectDate(selectedDay: CalendarDay) {
    if (selectedDay.disabled) return;

    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const date = selectedDay.date;
    
    // If clicking on previous/next month days, adjust the month
    let actualMonth = month;
    if (!selectedDay.isCurrentMonth) {
      if (selectedDay.date > 15) {
        // Previous month
        actualMonth = month - 1;
      } else {
        // Next month
        actualMonth = month + 1;
      }
    }
    
    const newDate = new Date(year, actualMonth, date);
    this.selectedDate = newDate;
    this.generateCalendar();
  }

  confirmSelection() {
    if (this.selectedDate) {
      this.dateSelected.emit(this.selectedDate);
    }
    this.close();
  }

  close() {
    this.isOpen = false;
    this.closed.emit();
  }

  cancel() {
    this.close();
  }

  confirm() {
    this.confirmSelection();
  }

  toggleMonthSelector() {
    // Placeholder for month selector dropdown functionality
    console.log('Month selector clicked');
  }

  get formattedSelectedDate(): string {
    if (!this.selectedDate) return '';
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[this.selectedDate.getDay()];
    const monthName = months[this.selectedDate.getMonth()];
    const day = this.selectedDate.getDate();
    
    return `${dayName}, ${monthName} ${day}`;
  }

  get currentMonthYear(): string {
    const monthName = this.monthNames[this.viewDate.getMonth()];
    const year = this.viewDate.getFullYear();
    return `${monthName} ${year}`;
  }

  // Split calendar days into weeks for display
  get calendarWeeks(): CalendarDay[][] {
    const weeks: CalendarDay[][] = [];
    for (let i = 0; i < this.calendarDays.length; i += 7) {
      weeks.push(this.calendarDays.slice(i, i + 7));
    }
    return weeks;
  }
}

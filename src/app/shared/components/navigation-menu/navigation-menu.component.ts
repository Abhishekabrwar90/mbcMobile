import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { NavigationService, NavigationItem } from '../../../core/services/navigation.service';

@Component({
  selector: 'app-navigation-menu',
  templateUrl: './navigation-menu.component.html',
  styleUrls: ['./navigation-menu.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class NavigationMenuComponent {
  @Input() role: string = '';
  @Input() currentRoute: string = '';
  @Output() menuItemClick = new EventEmitter<string>();

  navigationItems: NavigationItem[] = [];

  constructor(private navigationService: NavigationService) {}

  ngOnInit() {
    this.loadNavigationItems();
  }

  loadNavigationItems() {
    switch (this.role) {
      case 'Teacher':
        this.navigationItems = this.navigationService.getTeacherNavigation();
        break;
      case 'Substitute':
        this.navigationItems = this.navigationService.getSubstituteNavigation();
        break;
      case 'Manager':
        this.navigationItems = this.navigationService.getManagerNavigation();
        break;
      default:
        this.navigationItems = [];
    }
  }

  onMenuItemClick(route: string) {
    this.menuItemClick.emit(route);
  }

  isActive(route: string): boolean {
    return this.currentRoute === route;
  }
}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { HeaderComponent } from './components/header/header.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { BottomNavComponent } from './components/bottom-nav/bottom-nav.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    IonicModule,
    HeaderComponent,
    StatsCardComponent,
    BottomNavComponent
  ],
  exports: [
    HeaderComponent,
    StatsCardComponent,
    BottomNavComponent
  ]
})
export class SharedModule { }


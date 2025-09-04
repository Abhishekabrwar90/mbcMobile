import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { TableViewComponent, TableRow, TableColumn } from './table-view.component';

@Component({
  selector: 'app-table-view-demo',
  templateUrl: './table-view-demo.page.html',
  styleUrls: ['./table-view-demo.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, TableViewComponent]
})
export class TableViewDemoPage implements OnInit {
  
  // Sample data based on Figma design
  tableData: TableRow[] = [
    {
      id: '1',
      name: 'Jensen, James',
      date: '07 Oct, 2024',
      status: 'approved',
      days: 3,
      substitute: 'Filled',
      actions: ['view', 'edit']
    },
    {
      id: '2',
      name: 'Pine, Sarah',
      date: '07 Oct, 2024',
      status: 'pending',
      days: 3,
      substitute: 'Open',
      actions: ['approve', 'reject', 'view']
    },
    {
      id: '3',
      name: 'Peters, Eric',
      date: '07 Oct, 2024',
      status: 'cancelled',
      days: 3,
      substitute: 'None Needed',
      actions: ['view', 'delete']
    },
    {
      id: '4',
      name: 'Smith, Geraldine',
      date: '07 Oct, 2024',
      status: 'denied',
      days: 3,
      substitute: 'Open',
      actions: ['view', 'edit']
    }
  ];

  // Table columns with icons from Figma design
  tableColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Employee Name',
      icon: 'person',
      sortable: true,
      width: '25%'
    },
    {
      key: 'date',
      label: 'Created Date',
      icon: 'calendar',
      sortable: true,
      width: '20%'
    },
    {
      key: 'days',
      label: 'Leave Days',
      icon: 'time',
      sortable: true,
      width: '15%'
    },
    {
      key: 'status',
      label: 'Status',
      icon: 'checkmark-circle',
      sortable: true,
      width: '15%'
    },
    {
      key: 'substitute',
      label: 'Substitute',
      icon: 'people',
      sortable: true,
      width: '15%'
    },
    {
      key: 'actions',
      label: 'Actions',
      icon: 'ellipsis-vertical',
      sortable: false,
      width: '10%'
    }
  ];

  loading: boolean = false;

  constructor() {}

  ngOnInit() {
    // Simulate loading
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
    }, 2000);
  }

  onRowClick(row: TableRow): void {
    console.log('Row clicked:', row);
    // Handle row click - could open detail modal or navigate
  }

  onActionClick(event: {action: string, row: TableRow}): void {
    console.log('Action clicked:', event.action, 'for row:', event.row);
    
    switch (event.action) {
      case 'view':
        this.viewDetails(event.row);
        break;
      case 'edit':
        this.editRow(event.row);
        break;
      case 'delete':
        this.deleteRow(event.row);
        break;
      case 'approve':
        this.approveRow(event.row);
        break;
      case 'reject':
        this.rejectRow(event.row);
        break;
    }
  }

  onSortChange(event: {column: string, direction: 'asc' | 'desc'}): void {
    console.log('Sort changed:', event);
    
    // Sort the data based on column and direction
    this.tableData.sort((a, b) => {
      let aValue: any = a[event.column as keyof TableRow];
      let bValue: any = b[event.column as keyof TableRow];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (event.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }

  private viewDetails(row: TableRow): void {
    console.log('Viewing details for:', row.name);
    // Implement view details functionality
  }

  private editRow(row: TableRow): void {
    console.log('Editing row:', row.name);
    // Implement edit functionality
  }

  private deleteRow(row: TableRow): void {
    console.log('Deleting row:', row.name);
    // Implement delete functionality
  }

  private approveRow(row: TableRow): void {
    console.log('Approving row:', row.name);
    // Implement approve functionality
  }

  private rejectRow(row: TableRow): void {
    console.log('Rejecting row:', row.name);
    // Implement reject functionality
  }
}

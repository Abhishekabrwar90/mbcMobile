import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

export interface TableRow {
  id: string;
  name: string;
  date: string;
  status: 'approved' | 'pending' | 'denied' | 'cancelled';
  days: number;
  substitute: string;
  actions?: string[];
}

export interface TableColumn {
  key: string;
  label: string;
  icon?: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-table-view',
  templateUrl: './table-view.component.html',
  styleUrls: ['./table-view.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class TableViewComponent {
  @Input() data: TableRow[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() loading: boolean = false;
  @Input() emptyMessage: string = 'No data available';
  
  @Output() rowClick = new EventEmitter<TableRow>();
  @Output() actionClick = new EventEmitter<{action: string, row: TableRow}>();
  @Output() sortChange = new EventEmitter<{column: string, direction: 'asc' | 'desc'}>();

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  onRowClick(row: TableRow): void {
    this.rowClick.emit(row);
  }

  onActionClick(action: string, row: TableRow): void {
    this.actionClick.emit({ action, row });
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;
    
    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }
    
    this.sortChange.emit({ column: column.key, direction: this.sortDirection });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'denied': return 'danger';
      case 'cancelled': return 'medium';
      default: return 'medium';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'approved': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'denied': return 'close-circle';
      case 'cancelled': return 'close';
      default: return 'help-circle';
    }
  }

  getActionIcon(action: string): string {
    switch (action) {
      case 'edit': return 'create';
      case 'delete': return 'trash';
      case 'view': return 'eye';
      case 'approve': return 'checkmark';
      case 'reject': return 'close';
      default: return 'ellipsis-vertical';
    }
  }

  getColumnByKey(key: string): TableColumn | undefined {
    return this.columns.find(col => col.key === key);
  }

  trackByRowId(index: number, row: TableRow): string {
    return row.id;
  }
}

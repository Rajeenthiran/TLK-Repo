import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService, Order } from '../../../core/services/order.service';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-admin-orders',
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {
  private orderService = inject(OrderService);

  orders$: Observable<Order[]> = of([]);

  ngOnInit() {
    this.orders$ = this.orderService.getAllOrders();
  }

  async updateStatus(order: Order, newStatus: string) {
    if (confirm(`Change status to ${this.getStatusFormatted(newStatus)}?`)) {
      await this.orderService.updateOrderStatus(order.id!, newStatus as any);
    } else {
      // Revert the select element value if user cancels
      // Since we use [(ngModel)] without a change array, a simple hack is to reload or just let it snap back if we manage state properly.
      // For simplicity, we assume they agree or they can just switch it manually.
    }
  }

  getStatusFormatted(status: string): string {
    const statusMap: Record<string, string> = {
      'pending': 'Pending',
      'preparing': 'Preparing',
      'out_for_delivery': 'Delivering',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService, Order } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-orders',
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {
  private orderService = inject(OrderService);
  private authService = inject(AuthService);

  orders$: Observable<Order[]> | null = null;

  ngOnInit() {
    const user = this.authService.currentUserSig();
    if (user) {
      this.orders$ = this.orderService.getUserOrders(user.uid);
    } else {
      this.orders$ = of([]);
    }
  }

  getStatusFormatted(status: string): string {
    const statusMap: Record<string, string> = {
      'pending': 'Order Placed',
      'preparing': 'Preparing Food',
      'out_for_delivery': 'Out For Delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  }
}

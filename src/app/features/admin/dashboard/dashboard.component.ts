import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, Order } from '../../../core/services/order.service';
import { MenuService, MenuItem } from '../../../core/services/menu.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  orderService = inject(OrderService);
  menuService = inject(MenuService);

  totalOrders = 0;
  totalRevenue = 0;
  activeOrders = 0;
  totalProducts = 0;

  recentOrders: Order[] = [];

  ngOnInit() {
    this.orderService.getAllOrders().subscribe(orders => {
      this.totalOrders = orders.length;
      this.totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
      this.activeOrders = orders.filter(o => ['pending', 'preparing', 'out_for_delivery'].includes(o.status)).length;
      this.recentOrders = orders.slice(0, 5); // top 5 recent
    });

    this.menuService.getMenuItems().subscribe((items: MenuItem[]) => {
      this.totalProducts = items.length;
    });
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

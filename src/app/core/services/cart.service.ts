import { Injectable, signal, computed } from '@angular/core';
import { MenuItem } from './menu.service';

export interface CartItem {
  id: string; // generated id
  menuItem: MenuItem;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItemsSig = signal<CartItem[]>([]);

  readonly cartItems = this.cartItemsSig.asReadonly();

  readonly totalQuantity = computed(() => {
    return this.cartItemsSig().reduce((acc, item) => acc + item.quantity, 0);
  });

  readonly totalPrice = computed(() => {
    return this.cartItemsSig().reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);
  });

  addToCart(menuItem: MenuItem, quantity: number = 1): void {
    this.cartItemsSig.update(items => {
      const existingItem = items.find(i => i.menuItem.id === menuItem.id);
      if (existingItem) {
        return items.map(i => i.menuItem.id === menuItem.id
          ? { ...i, quantity: i.quantity + quantity }
          : i
        );
      } else {
        return [...items, { id: crypto.randomUUID(), menuItem, quantity }];
      }
    });
  }

  removeFromCart(itemId: string): void {
    this.cartItemsSig.update(items => items.filter(i => i.id !== itemId));
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(itemId);
      return;
    }
    this.cartItemsSig.update(items => items.map(i =>
      i.id === itemId ? { ...i, quantity } : i
    ));
  }

  clearCart(): void {
    this.cartItemsSig.set([]);
  }
}

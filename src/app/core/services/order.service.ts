import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, setDoc, updateDoc, query, where, collectionData, orderBy } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { CartItem } from './cart.service';

export interface Order {
  id?: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  createdAt: number;
  deliveryAddress: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  private ordersCollection = collection(this.firestore, 'orders');

  async placeOrder(items: CartItem[], totalAmount: number, deliveryAddress: string): Promise<string> {
    const user = this.authService.currentUserSig();
    if (!user) throw new Error('User must be logged in to place an order.');

    const newOrderRef = doc(this.ordersCollection);
    const order: Order = {
      id: newOrderRef.id,
      userId: user.uid,
      items,
      totalAmount,
      status: 'pending',
      createdAt: Date.now(),
      deliveryAddress
    };

    await setDoc(newOrderRef, order);
    return newOrderRef.id;
  }

  getUserOrders(userId: string): Observable<Order[]> {
    const q = query(
      this.ordersCollection,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Order[]>;
  }

  getAllOrders(): Observable<Order[]> {
    const q = query(this.ordersCollection, orderBy('createdAt', 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Order[]>;
  }

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    const orderRef = doc(this.firestore, `orders/${orderId}`);
    await updateDoc(orderRef, { status });
  }
}

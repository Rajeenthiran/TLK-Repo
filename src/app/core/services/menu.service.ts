import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData, addDoc, updateDoc, deleteDoc, query, where, orderBy } from '@angular/fire/firestore';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface MenuItem {
  id?: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  featured?: boolean;
}

export interface MenuCategory {
  id?: string;
  name: string;
  order: number;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private firestore = inject(Firestore);
  private menuCollection = collection(this.firestore, 'menuItems');
  private categoryCollection = collection(this.firestore, 'categories');

  // Categories
  getCategories(): Observable<MenuCategory[]> {
    const q = query(this.categoryCollection, orderBy('order'));
    return (collectionData(q, { idField: 'id' }) as Observable<MenuCategory[]>).pipe(
      catchError(error => {
        console.error('Error fetching categories:', error);
        return of([]);
      })
    );
  }

  async addCategory(category: MenuCategory): Promise<void> {
    await addDoc(this.categoryCollection, category);
  }

  async updateCategory(id: string, data: Partial<MenuCategory>): Promise<void> {
    const docRef = doc(this.firestore, `categories/${id}`);
    await updateDoc(docRef, data);
  }

  async deleteCategory(id: string): Promise<void> {
    const docRef = doc(this.firestore, `categories/${id}`);
    await deleteDoc(docRef);
  }

  // Menu Items
  getMenuItems(categoryId?: string): Observable<MenuItem[]> {
    let target: any = this.menuCollection;

    if (categoryId) {
      target = query(this.menuCollection, where('categoryId', '==', categoryId));
    } else {
      // Use orderBy to ensure it's treated as a Query if needed, 
      // or just pass the collection if query() is problematic.
      target = query(this.menuCollection, orderBy('name'));
    }

    return (collectionData(target, { idField: 'id' }) as Observable<MenuItem[]>).pipe(
      catchError(error => {
        console.error('Error fetching menu items:', error);
        return of([]);
      })
    );
  }

  getFeaturedItems(): Observable<MenuItem[]> {
    const q = query(this.menuCollection, where('featured', '==', true));
    return (collectionData(q, { idField: 'id' }) as Observable<MenuItem[]>).pipe(
      catchError(error => {
        console.error('Error fetching featured items:', error);
        return of([]);
      })
    );
  }

  async addMenuItem(item: MenuItem): Promise<void> {
    await addDoc(this.menuCollection, item);
  }

  async updateMenuItem(id: string, data: Partial<MenuItem>): Promise<void> {
    const docRef = doc(this.firestore, `menuItems/${id}`);
    await updateDoc(docRef, data);
  }

  async deleteMenuItem(id: string): Promise<void> {
    const docRef = doc(this.firestore, `menuItems/${id}`);
    await deleteDoc(docRef);
  }
}

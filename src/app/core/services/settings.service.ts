import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData, setDoc, updateDoc, deleteDoc, query, where, orderBy } from '@angular/fire/firestore';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface ShippingFee {
    id?: string;
    city: string;
    fee: number;
    province: string;
}

export interface AppConfig {
    taxRate: number; // e.g., 0.13 for 13%
}

@Injectable({
    providedIn: 'root'
})
export class SettingsService {
    private firestore = inject(Firestore);
    private shippingCollection = collection(this.firestore, 'shippingFees');
    private configDoc = doc(this.firestore, 'app_config/settings');

    // Shipping Fees
    getShippingFees(): Observable<ShippingFee[]> {
        const q = query(this.shippingCollection, orderBy('city'));
        return (collectionData(q, { idField: 'id' }) as Observable<ShippingFee[]>).pipe(
            catchError(error => {
                console.error('Error fetching shipping fees:', error);
                return of([]);
            })
        );
    }

    async addShippingFee(fee: ShippingFee): Promise<void> {
        const newDoc = doc(this.shippingCollection);
        await setDoc(newDoc, { ...fee, id: newDoc.id });
    }

    async updateShippingFee(id: string, data: Partial<ShippingFee>): Promise<void> {
        const docRef = doc(this.firestore, `shippingFees/${id}`);
        await updateDoc(docRef, data);
    }

    async deleteShippingFee(id: string): Promise<void> {
        const docRef = doc(this.firestore, `shippingFees/${id}`);
        await deleteDoc(docRef);
    }

    // Tax Config
    getTaxConfig(): Observable<AppConfig> {
        return (docData(this.configDoc) as Observable<AppConfig>).pipe(
            map(config => config || { taxRate: 0.13 }), // Default to 13% if not set
            catchError(error => {
                console.error('Error fetching tax config:', error);
                return of({ taxRate: 0.13 });
            })
        );
    }

    async updateTaxRate(rate: number): Promise<void> {
        await setDoc(this.configDoc, { taxRate: rate }, { merge: true });
    }
}

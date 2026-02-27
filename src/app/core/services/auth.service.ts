import { Injectable, inject, signal } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, User } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';

export interface AppUser {
  uid: string;
  email: string | null;
  role: 'admin' | 'customer';
  displayName?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);

  readonly authState$ = authState(this.auth);
  readonly currentUserSig = signal<AppUser | null | undefined>(undefined);

  constructor() {
    this.authState$.subscribe(async (user) => {
      if (user) {
        // Fetch user document from Firestore to get role
        const userDocRef = doc(this.firestore, `users/${user.uid}`);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data() as AppUser;
          this.currentUserSig.set(userData);
        } else {
          // Fallback if no doc exists yet
          this.currentUserSig.set({
            uid: user.uid,
            email: user.email,
            role: 'customer',
            displayName: user.displayName
          });
        }
      } else {
        this.currentUserSig.set(null);
      }
    });
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async register(email: string, password: string, displayName: string): Promise<void> {
    const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
    const user = userCredential.user;

    // Create user document in Firestore with 'customer' role
    const userDocRef = doc(this.firestore, `users/${user.uid}`);
    await setDoc(userDocRef, {
      uid: user.uid,
      email: user.email,
      role: 'customer',
      displayName
    });
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(this.auth, email);
  }
}

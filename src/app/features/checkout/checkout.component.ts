import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { SettingsService, ShippingFee } from '../../core/services/settings.service';
import { UiButtonComponent } from '../../shared/components/ui-button/ui-button.component';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiButtonComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  private fb = inject(FormBuilder);
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private settingsService = inject(SettingsService);
  private router = inject(Router);

  availableCities: ShippingFee[] = [];
  taxRate = 0.13;
  deliveryFee = 0;

  checkoutForm = this.fb.group({
    fullName: ['', Validators.required],
    address: ['', Validators.required],
    province: ['Ontario', Validators.required],
    city: ['', Validators.required],
    zipCode: ['', Validators.required],
    phone: ['', Validators.required],
    instructions: ['']
  });

  isProcessing = false;
  errorMsg = '';

  get cartItems() {
    return this.cartService.cartItems();
  }

  get totalQuantity() {
    return this.cartService.totalQuantity();
  }

  get subtotal() {
    return this.cartService.totalPrice();
  }

  get taxAmount() {
    return (this.subtotal + this.deliveryFee) * this.taxRate;
  }

  get finalTotal() {
    return this.subtotal + this.deliveryFee + this.taxAmount;
  }

  ngOnInit() {
    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
      return;
    }

    // Load available cities and delivery fees
    this.settingsService.getShippingFees().subscribe(fees => {
      this.availableCities = fees;
    });

    // Load tax config
    this.settingsService.getTaxConfig().subscribe(config => {
      this.taxRate = config.taxRate;
    });

    // Listen for city changes to update delivery fee
    this.checkoutForm.get('city')?.valueChanges.subscribe(cityName => {
      const selected = this.availableCities.find(c => c.city === cityName);
      this.deliveryFee = selected ? selected.fee : 0;
    });
  }

  async placeOrder() {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (this.cartItems.length === 0) return;

    this.isProcessing = true;
    this.errorMsg = '';

    try {
      const formVal = this.checkoutForm.value;
      const addressString = `${formVal.fullName}, ${formVal.address}, ${formVal.city}, ${formVal.province} ${formVal.zipCode} - Ph: ${formVal.phone}`;

      const orderId = await this.orderService.placeOrder(
        this.cartItems,
        this.finalTotal,
        addressString
      );
      this.cartService.clearCart();
      this.router.navigate(['/orders']); // Navigate to orders tracking
    } catch (error: any) {
      this.errorMsg = error.message || 'Failed to place order. Please try again.';
    } finally {
      this.isProcessing = false;
    }
  }
}

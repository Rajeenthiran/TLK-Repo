import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UiButtonComponent } from '../../shared/components/ui-button/ui-button.component';

@Component({
  selector: 'app-support',
  imports: [CommonModule, ReactiveFormsModule, UiButtonComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.css'
})
export class SupportComponent {
  private fb = inject(FormBuilder);

  supportForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(20)]]
  });

  isSubmitting = false;
  successMessage = '';

  onSubmit() {
    if (this.supportForm.invalid) {
      this.supportForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    // Simulate an API call
    setTimeout(() => {
      this.isSubmitting = false;
      this.successMessage = "Thank you for reaching out! Our premium support team will get back to you within 24 hours.";
      this.supportForm.reset();
    }, 1500);
  }
}

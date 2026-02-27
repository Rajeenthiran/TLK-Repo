import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UiButtonComponent } from '../../../shared/components/ui-button/ui-button.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiButtonComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  resetForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  errorMsg = '';
  successMsg = '';
  isLoading = false;

  async onSubmit() {
    if (this.resetForm.invalid) return;

    this.isLoading = true;
    this.errorMsg = '';
    this.successMsg = '';

    try {
      const { email } = this.resetForm.value;
      await this.auth.resetPassword(email!);
      this.successMsg = 'Password reset email sent. Please check your inbox.';
      this.resetForm.reset();
    } catch (err: any) {
      this.errorMsg = err.message || 'Failed to send reset email. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}

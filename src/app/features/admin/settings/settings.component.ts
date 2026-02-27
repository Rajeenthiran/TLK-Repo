import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService, ShippingFee } from '../../../core/services/settings.service';
import { UiButtonComponent } from '../../../shared/components/ui-button/ui-button.component';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-admin-settings',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, UiButtonComponent],
    templateUrl: './settings.component.html',
    styleUrl: './settings.component.css'
})
export class SettingsComponent implements OnInit {
    private fb = inject(FormBuilder);
    private settingsService = inject(SettingsService);

    shippingFees$: Observable<ShippingFee[]> = this.settingsService.getShippingFees();

    taxForm = this.fb.group({
        taxRate: [13, [Validators.required, Validators.min(0), Validators.max(100)]]
    });

    feeForm = this.fb.group({
        city: ['', Validators.required],
        fee: [0, [Validators.required, Validators.min(0)]],
        province: ['Ontario', Validators.required]
    });

    isSavingTax = false;
    isAddingFee = false;

    ngOnInit() {
        this.settingsService.getTaxConfig().subscribe(config => {
            this.taxForm.patchValue({ taxRate: config.taxRate * 100 });
        });
    }

    async saveTax() {
        if (this.taxForm.invalid) return;
        this.isSavingTax = true;
        try {
            const rate = (this.taxForm.value.taxRate || 0) / 100;
            await this.settingsService.updateTaxRate(rate);
            alert('Tax rate updated successfully!');
        } catch (error) {
            console.error('Error saving tax:', error);
        } finally {
            this.isSavingTax = false;
        }
    }

    async addFee() {
        if (this.feeForm.invalid) return;
        this.isAddingFee = true;
        try {
            const val = this.feeForm.value;
            await this.settingsService.addShippingFee({
                city: val.city!,
                fee: val.fee!,
                province: val.province!
            });
            this.feeForm.reset({ province: 'Ontario', fee: 0 });
        } catch (error) {
            console.error('Error adding fee:', error);
        } finally {
            this.isAddingFee = false;
        }
    }

    async deleteFee(id: string) {
        if (confirm('Are you sure you want to delete this delivery fee?')) {
            try {
                await this.settingsService.deleteShippingFee(id);
            } catch (error) {
                console.error('Error deleting fee:', error);
            }
        }
    }
}

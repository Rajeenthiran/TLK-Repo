import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MenuService, MenuItem, MenuCategory } from '../../../core/services/menu.service';
import { UiButtonComponent } from '../../../shared/components/ui-button/ui-button.component';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-products',
  imports: [CommonModule, ReactiveFormsModule, UiButtonComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  private menuService = inject(MenuService);
  private fb = inject(FormBuilder);

  products$: Observable<MenuItem[]> = of([]);
  categories$: Observable<MenuCategory[]> = of([]);

  showModal = false;
  productForm!: FormGroup;
  editingProductId: string | null = null;
  submitError = '';

  ngOnInit() {
    this.products$ = this.menuService.getMenuItems().pipe(
      tap(products => console.log('Fetched products:', products))
    );
    this.categories$ = this.menuService.getCategories().pipe(
      tap(categories => console.log('Fetched categories for products:', categories))
    );
    this.initForm();
  }

  initForm() {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      imageUrl: [''],
      categoryId: ['', Validators.required],
      featured: [false]
    });
  }

  async deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      await this.menuService.deleteMenuItem(id);
    }
  }

  openProductModal(product?: MenuItem) {
    this.submitError = '';
    if (product) {
      this.editingProductId = product.id!;
      this.productForm.patchValue({
        name: product.name,
        description: product.description,
        price: product.price,
        imageUrl: product.imageUrl,
        categoryId: product.categoryId,
        featured: product.featured || false
      });
    } else {
      this.editingProductId = null;
      this.productForm.reset({
        name: '',
        description: '',
        price: 0,
        imageUrl: '',
        categoryId: '',
        featured: false
      });
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingProductId = null;
    this.productForm.reset();
  }

  async saveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    try {
      const productData = this.productForm.value as MenuItem;

      if (this.editingProductId) {
        await this.menuService.updateMenuItem(this.editingProductId, productData);
      } else {
        await this.menuService.addMenuItem(productData);
      }

      this.closeModal();
    } catch (error: any) {
      console.error('Error saving product:', error);
      this.submitError = 'Failed to save product. Please try again.';
    }
  }
}

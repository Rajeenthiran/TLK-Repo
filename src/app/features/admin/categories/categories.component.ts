import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MenuService, MenuCategory } from '../../../core/services/menu.service';
import { UiButtonComponent } from '../../../shared/components/ui-button/ui-button.component';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, ReactiveFormsModule, UiButtonComponent],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  private menuService = inject(MenuService);
  private fb = inject(FormBuilder);

  categories$: Observable<MenuCategory[]> = of([]);

  showModal = false;
  categoryForm!: FormGroup;
  editingCategoryId: string | null = null;
  submitError = '';

  ngOnInit() {
    this.categories$ = this.menuService.getCategories().pipe(
      tap(categories => console.log('Fetched categories:', categories))
    );
    this.initForm();
  }

  initForm() {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      order: [0, [Validators.required, Validators.min(0)]]
    });
  }

  async deleteCategory(id: string) {
    if (confirm('Are you sure you want to delete this category? Products in this category might lose their grouping.')) {
      await this.menuService.deleteCategory(id);
    }
  }

  openCategoryModal(category?: MenuCategory) {
    this.submitError = '';
    if (category) {
      this.editingCategoryId = category.id!;
      this.categoryForm.patchValue({
        name: category.name,
        order: category.order
      });
    } else {
      this.editingCategoryId = null;
      this.categoryForm.reset({
        name: '',
        order: 0
      });
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingCategoryId = null;
    this.categoryForm.reset();
  }

  async saveCategory() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    try {
      const categoryData = this.categoryForm.value as MenuCategory;

      if (this.editingCategoryId) {
        await this.menuService.updateCategory(this.editingCategoryId, categoryData);
      } else {
        await this.menuService.addCategory(categoryData);
      }

      this.closeModal();
    } catch (error: any) {
      console.error('Error saving category:', error);
      this.submitError = 'Failed to save category. Please try again.';
    }
  }
}

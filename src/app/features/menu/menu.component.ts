import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiCardComponent } from '../../shared/components/ui-card/ui-card.component';
import { UiButtonComponent } from '../../shared/components/ui-button/ui-button.component';
import { MenuService, MenuCategory, MenuItem } from '../../core/services/menu.service';
import { CartService } from '../../core/services/cart.service';
import { Observable, BehaviorSubject, combineLatest, map } from 'rxjs';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, UiCardComponent, UiButtonComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css'
})
export class MenuComponent implements OnInit {
  private menuService = inject(MenuService);
  private cartService = inject(CartService);

  categories$: Observable<MenuCategory[]> | null = null;

  private selectedCategorySub = new BehaviorSubject<string | null>(null);
  selectedCategory$ = this.selectedCategorySub.asObservable();

  menuItems$!: Observable<MenuItem[]>;

  ngOnInit() {
    this.categories$ = this.menuService.getCategories();

    // Fetch all items, or could just fetch by selected category directly
    const allItems$ = this.menuService.getMenuItems();

    this.menuItems$ = combineLatest([
      allItems$,
      this.selectedCategory$
    ]).pipe(
      map(([items, categoryId]) => {
        if (!categoryId) return items; // all
        return items.filter(i => i.categoryId === categoryId);
      })
    );
  }

  selectCategory(categoryId: string | null) {
    this.selectedCategorySub.next(categoryId);
  }

  addToCart(item: MenuItem) {
    this.cartService.addToCart(item, 1);
    // Optional: show a quick toast notification
  }
}

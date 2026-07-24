import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProductsListService } from '@/features/products-list/services/products-list.service';
import { formatCurrency } from '@/features/products-list/helpers/format-currency';
import { InfoBarComponent } from '@/ui/info-bar/info-bar.component';
import { IconButtonComponent } from '@/ui/icon-button/icon-button.component';
import type { CartItem, Product } from '@/types';
import { CartFacade } from '../../cart.facade';

interface CartLine extends CartItem {
  readonly product: Product;
}

/**
 * Renders the cart sidebar: empty state, line items (name, quantity ×
 * unit price, subtotal, remove button), a "syncing" indicator while a
 * request is pending, an error banner on failure, and a total footer.
 *
 * Ported from `react/src/features/cart/components/Cart/Cart.tsx`. Reads
 * cart state through `CartFacade` (backend-agnostic — store/machine/redux)
 * and resolves product details via `ProductsListService`.
 */
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [TranslatePipe, InfoBarComponent, IconButtonComponent],
  template: `
    <section class="cart" [attr.aria-label]="'cart.title' | translate">
      <header class="header">
        <h2 class="title">{{ 'cart.title' | translate }}</h2>
        @if (cartFacade.cartStatus() === 'pending') {
          <span class="syncing" aria-live="polite">{{ 'cart.syncing' | translate }}</span>
        }
      </header>

      @if (cartFacade.cartError()) {
        <app-info-bar variant="error" [message]="'cart.error' | translate" />
      }

      @if (lines().length === 0) {
        <p class="empty">{{ 'cart.empty' | translate }}</p>
      } @else {
        <ul class="list">
          @for (line of lines(); track line.productId) {
            <li class="item">
              <span class="name">{{ line.product.name }}</span>
              <span class="meta">{{ line.quantity }} &times; {{ formatCurrency(line.product.price) }}</span>
              <span class="subtotal">{{ formatCurrency(line.product.price * line.quantity) }}</span>
              <app-icon-button
                class="remove"
                [label]="'cart.remove' | translate"
                (clicked)="handleRemove(line.productId)"
              >
                &times;
              </app-icon-button>
            </li>
          }
        </ul>
        <footer class="footer">
          <span class="totalLabel">{{ 'cart.total' | translate }}</span>
          <span class="totalValue">{{ formatCurrency(total()) }}</span>
        </footer>
      }
    </section>
  `,
  styleUrl: './cart.component.scss',
})
export class CartComponent {
  protected readonly cartFacade = inject(CartFacade);
  private readonly productsListService = inject(ProductsListService);

  protected readonly formatCurrency = formatCurrency;

  protected readonly lines = computed<CartLine[]>(() => {
    const productsList = this.productsListService.productsList();

    return this.cartFacade
      .cartItems()
      .map((item) => {
        const product = productsList.find((candidate) => candidate.id === item.productId);

        return product ? { ...item, product } : null;
      })
      .filter((line): line is CartLine => line !== null);
  });

  protected readonly total = computed(() =>
    this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  );

  handleRemove(productId: number): void {
    this.cartFacade.removeFromCart(productId);
  }
}

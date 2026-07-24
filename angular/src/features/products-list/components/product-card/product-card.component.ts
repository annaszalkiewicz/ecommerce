import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CartFacade } from '@/features/cart/cart.facade';
import type { Product } from '@/types';
import { formatCurrency } from '../../helpers/format-currency';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <article class="card">
      <div class="image-wrapper">
        <img
          class="image"
          [src]="product.imgUrl"
          [alt]="product.name"
          loading="lazy"
          (error)="onImageError($event)"
        />
      </div>
      <div class="body">
        <h2 class="name">{{ product.name }}</h2>
        <p class="description">{{ product.description }}</p>
        <div class="footer">
          <span class="price">{{ price }}</span>
          <button type="button" class="add-to-cart" (click)="handleAddToCart()">
            {{ 'addToCart' | translate }}
          </button>
        </div>
      </div>
    </article>
  `,
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private readonly cartFacade = inject(CartFacade);

  get price(): string {
    return formatCurrency(this.product.price, 'PLN');
  }

  handleAddToCart(): void {
    this.cartFacade.addToCart(this.product.id);
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.src = '/image-placeholder.svg';
    image.onerror = null;
  }
}

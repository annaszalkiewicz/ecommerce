import { Component, inject, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProductsListService } from '../../services/products-list.service';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [TranslatePipe, ProductCardComponent],
  template: `
    @if (productsListService.error()) {
      <p class="status" role="alert">
        {{ 'error' | translate: { message: productsListService.error()!.message } }}
      </p>
    } @else if (
      productsListService.isLoading() && productsListService.productsList().length === 0
    ) {
      <p class="status" aria-live="polite">{{ 'loading' | translate }}</p>
    } @else {
      <ul class="list">
        @for (product of productsListService.productsList(); track product.id) {
          <li class="item">
            <app-product-card [product]="product" />
          </li>
        }
      </ul>
    }
  `,
  styleUrl: './products-list.component.scss',
})
export class ProductsListComponent implements OnInit {
  protected readonly productsListService = inject(ProductsListService);

  ngOnInit(): void {
    const service = this.productsListService;

    if (service.productsList().length === 0 && !service.isLoading() && !service.error()) {
      void service.getProductsList();
    }
  }
}

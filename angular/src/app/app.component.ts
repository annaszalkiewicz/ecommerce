import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CartComponent } from '@/features/cart/components/cart/cart.component';
import { ProductsListComponent } from '@/features/products-list/components/products-list/products-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TranslatePipe, ProductsListComponent, CartComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular';
}

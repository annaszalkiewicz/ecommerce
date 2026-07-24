import { ApplicationConfig, inject, provideZoneChangeDetection } from '@angular/core';
import { CartFacade, CartServiceFacade } from '@/features/cart/cart.facade';
import { getCartBackend } from '@/features/cart/cart.config';
import { CartMachineService } from '@/features/cart/machine/cart-machine.service';
import { CartReduxFacade } from '@/features/cart/redux/cart-redux.facade';
import { CartStoreService } from '@/features/cart/store/cart-store.service';
import { provideAppTranslations } from '@/i18n/translate.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideAppTranslations(),
    {
      provide: CartFacade,
      useFactory: (): CartFacade => {
        const backend = getCartBackend();

        if (backend === 'machine') {
          return new CartServiceFacade(inject(CartMachineService));
        }

        if (backend === 'redux') {
          return new CartReduxFacade();
        }

        return new CartServiceFacade(inject(CartStoreService));
      },
    },
  ]
};

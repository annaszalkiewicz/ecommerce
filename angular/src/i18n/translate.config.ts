import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { provideTranslateLoader, provideTranslateService, TranslateLoader, type TranslationObject } from '@ngx-translate/core';
import labels from '@/data/labels.json';

/**
 * Synchronous loader that serves the app's translations straight from
 * `labels.json` (no HTTP round-trip). Because it emits synchronously via
 * `of()`, translations are available immediately after `TranslateService`
 * is constructed — no loading flicker in components or tests.
 */
@Injectable()
export class LabelsTranslateLoader extends TranslateLoader {
  override getTranslation(): Observable<TranslationObject> {
    return of(labels as TranslationObject);
  }
}

/** Wires up ngx-translate with the English labels as the only language. */
export const provideAppTranslations = () =>
  provideTranslateService({
    lang: 'en',
    fallbackLang: 'en',
    loader: provideTranslateLoader(LabelsTranslateLoader),
  });

import { TranslocoTestingModule } from '@jsverse/transloco';
import esTranslations from '../public/i18n/es.json';
import enTranslations from '../public/i18n/en.json';

/**
 * Provides Transloco with real translations for unit tests.
 * Default lang is 'es' to match the app default.
 *
 * Import into TestBed as: imports: [ComponentUnderTest, translocoTestingModule()]
 */
export function translocoTestingModule() {
  return TranslocoTestingModule.forRoot({
    langs: { es: esTranslations, en: enTranslations },
    translocoConfig: { defaultLang: 'es', availableLangs: ['es', 'en'] },
    preloadLangs: true,
  });
}

import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

@Injectable({ providedIn: 'root' })
export class TranslocoServerLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> {
    const distPath = join(
      process.cwd(),
      `dist/angular-modern-showcase/browser/i18n/${lang}.json`,
    );
    const devPath = join(process.cwd(), `public/i18n/${lang}.json`);
    const filePath = existsSync(distPath) ? distPath : devPath;
    return of(JSON.parse(readFileSync(filePath, 'utf8')) as Translation);
  }
}

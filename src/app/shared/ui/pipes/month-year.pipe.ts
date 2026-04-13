import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'monthYear', standalone: true })
export class MonthYearPipe implements PipeTransform {
  transform(isoDate: string | undefined | null): string {
    if (!isoDate) return '';
    const d = new Date(isoDate);
    return d
      .toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      .toUpperCase()
      .replace(',', '');
  }
}

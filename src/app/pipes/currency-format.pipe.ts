import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyCode } from '../models/expense.models';
import { formatCurrency } from '../utils/formatters';

@Pipe({
  name: 'currencyFormat',
  standalone: true,
})
export class CurrencyFormatPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    currencyCode: CurrencyCode = 'INR'
  ): string {
    return formatCurrency(value ?? 0, currencyCode);
  }
}

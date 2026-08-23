import { Entry } from './lottery.service';

export type ParsedEntry = Pick<Entry, 'number' | 'amount' | 'type'>;

/**
 * Parse "Fast Mode" textarea input into structured lottery entries.
 *
 * Format per line: `<numbers> <amounts>`
 *   - Numbers are separated by spaces
 *   - Amounts are separated by "*" (e.g. 60*60, 50*100*0)
 *   - Also supports "=" separator for backward compat: `58 85 59 = 20`
 *
 * Amount interpretation by digit count:
 *   3 digits → บน*โต๊ด*ล่าง (3 amounts) or บน*โต๊ด (2) or บน (1)
 *   2 digits → บน*ล่าง      (2 amounts) or บน+ล่าง (1, same amt both)
 *   1 digit  → วิ่งบน*วิ่งล่าง (2 amounts) or both (1, same amt both)
 *
 * Examples:
 *   "689 60*60"          → สามตัวบน 60, สามตัวโต๊ด 60
 *   "123 50*100*0"       → สามตัวบน 50, สามตัวโต๊ด 100
 *   "45 50*0"            → สองตัวบน 50
 *   "45 0*10"            → สองตัวล่าง 10
 *   "4 5 6 500*500"      → วิ่งสองตัวบน 500, วิ่งสองตัวล่าง 500 (×3 numbers)
 */
export function parseFastModeText(inputText: string): ParsedEntry[] {
  const results: ParsedEntry[] = [];
  const lines = inputText.split(/\n+/).filter(l => l.trim());

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let numbersPart: string;
    let amountPart: string;

    if (trimmed.includes('=')) {
      const idx = trimmed.indexOf('=');
      numbersPart = trimmed.slice(0, idx).trim();
      amountPart = trimmed.slice(idx + 1).trim();
    } else {
      const tokens = trimmed.split(/\s+/);
      const starIdx = tokens.findIndex(t => t.includes('*'));
      if (starIdx >= 0) {
        amountPart = tokens[starIdx];
        numbersPart = tokens.slice(0, starIdx).join(' ');
      } else {
        amountPart = tokens[tokens.length - 1];
        numbersPart = tokens.slice(0, -1).join(' ');
      }
    }

    const amounts = amountPart.split('*').map(a => Number(a) || 0);
    const numbers = numbersPart.split(/\s+/).filter(n => n && /^\d+$/.test(n));

    for (const num of numbers) {
      const len = num.length;

      if (len === 3) {
        if (amounts.length >= 3) {
          if (amounts[0] > 0) results.push({ number: num, amount: amounts[0], type: 'สามตัวบน' });
          if (amounts[1] > 0) results.push({ number: num, amount: amounts[1], type: 'สามตัวโต๊ด' });
          if (amounts[2] > 0) results.push({ number: num, amount: amounts[2], type: 'สามตัวล่าง' });
        } else if (amounts.length === 2) {
          if (amounts[0] > 0) results.push({ number: num, amount: amounts[0], type: 'สามตัวบน' });
          if (amounts[1] > 0) results.push({ number: num, amount: amounts[1], type: 'สามตัวโต๊ด' });
        } else if (amounts[0] > 0) {
          results.push({ number: num, amount: amounts[0], type: 'สามตัวบน' });
        }
      } else if (len === 2) {
        if (amounts.length >= 2) {
          if (amounts[0] > 0) results.push({ number: num, amount: amounts[0], type: 'สองตัวบน' });
          if (amounts[1] > 0) results.push({ number: num, amount: amounts[1], type: 'สองตัวล่าง' });
        } else if (amounts[0] > 0) {
          results.push({ number: num, amount: amounts[0], type: 'สองตัวบน' });
          results.push({ number: num, amount: amounts[0], type: 'สองตัวล่าง' });
        }
      } else if (len === 1) {
        if (amounts.length >= 2) {
          if (amounts[0] > 0) results.push({ number: num, amount: amounts[0], type: 'วิ่งสองตัวบน' });
          if (amounts[1] > 0) results.push({ number: num, amount: amounts[1], type: 'วิ่งสองตัวล่าง' });
        } else if (amounts[0] > 0) {
          results.push({ number: num, amount: amounts[0], type: 'วิ่งสองตัวบน' });
          results.push({ number: num, amount: amounts[0], type: 'วิ่งสองตัวล่าง' });
        }
      }
    }
  }

  return results;
}

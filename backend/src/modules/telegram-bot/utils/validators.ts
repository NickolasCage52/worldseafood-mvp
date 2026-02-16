/**
 * Phone: accept +7..., 8..., digits only 10–11.
 */
export function validatePhone(value: string): boolean {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 10 && (cleaned.startsWith('9') || cleaned.startsWith('7'))) return true;
  if (cleaned.length === 11 && (cleaned.startsWith('79') || cleaned.startsWith('89'))) return true;
  return false;
}

export function normalizePhone(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 10) return '+7' + cleaned;
  if (cleaned.length === 11 && cleaned.startsWith('7')) return '+' + cleaned;
  if (cleaned.length === 11 && cleaned.startsWith('8')) return '+7' + cleaned.slice(1);
  return value.trim();
}

/**
 * Parse quantity from user message.
 * - unit 'pcs': integer >= 1
 * - unit 'kg': decimal step 0.1, min 0.1
 */
export function parseQuantity(
  text: string,
  unit: 'kg' | 'pcs',
): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = text.trim().replace(/,/, '.');
  const num = parseFloat(trimmed);
  if (Number.isNaN(num)) {
    return { ok: false, error: 'Введите число' };
  }
  if (unit === 'pcs') {
    const int = Math.floor(num);
    if (int < 1) return { ok: false, error: 'Минимум 1 шт' };
    return { ok: true, value: int };
  }
  // kg: step 0.1, min 0.1
  const rounded = Math.round(num * 10) / 10;
  if (rounded < 0.1) return { ok: false, error: 'Минимум 0.1 кг' };
  return { ok: true, value: rounded };
}

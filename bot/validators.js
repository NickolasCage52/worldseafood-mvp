function validatePhone(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 10 && (cleaned.startsWith('9') || cleaned.startsWith('7'))) return true;
  if (cleaned.length === 11 && (cleaned.startsWith('79') || cleaned.startsWith('89'))) return true;
  return false;
}

function normalizePhone(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 10) return '+7' + cleaned;
  if (cleaned.length === 11 && cleaned.startsWith('7')) return '+' + cleaned;
  if (cleaned.length === 11 && cleaned.startsWith('8')) return '+7' + cleaned.slice(1);
  return value.trim();
}

function parseQuantity(text, unit) {
  const trimmed = text.trim().replace(/,/, '.');
  const num = parseFloat(trimmed);
  if (Number.isNaN(num)) return { ok: false, error: 'Введите число' };
  if (unit === 'pcs') {
    const int = Math.floor(num);
    if (int < 1) return { ok: false, error: 'Минимум 1 шт' };
    return { ok: true, value: int };
  }
  const rounded = Math.round(num * 10) / 10;
  if (rounded < 0.1) return { ok: false, error: 'Минимум 0.1 кг' };
  return { ok: true, value: rounded };
}

module.exports = { validatePhone, normalizePhone, parseQuantity };

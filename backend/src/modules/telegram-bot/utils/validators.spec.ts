import { validatePhone, normalizePhone, parseQuantity } from './validators';

describe('validators', () => {
  describe('validatePhone', () => {
    it('accepts +7 999 123-45-67', () => {
      expect(validatePhone('+7 999 123-45-67')).toBe(true);
    });
    it('accepts 89991234567', () => {
      expect(validatePhone('89991234567')).toBe(true);
    });
    it('accepts 79991234567', () => {
      expect(validatePhone('79991234567')).toBe(true);
    });
    it('accepts 9991234567', () => {
      expect(validatePhone('9991234567')).toBe(true);
    });
    it('rejects too short', () => {
      expect(validatePhone('123')).toBe(false);
    });
    it('rejects letters', () => {
      expect(validatePhone('+7 abc')).toBe(false);
    });
  });

  describe('normalizePhone', () => {
    it('normalizes 10 digits to +7', () => {
      expect(normalizePhone('9991234567')).toBe('+79991234567');
    });
    it('keeps +7 prefix', () => {
      expect(normalizePhone('+7 999 123-45-67')).toBe('+79991234567');
    });
    it('converts 8 to +7', () => {
      expect(normalizePhone('89991234567')).toBe('+79991234567');
    });
  });

  describe('parseQuantity', () => {
    describe('pcs', () => {
      it('parses integer', () => {
        expect(parseQuantity('3', 'pcs')).toEqual({ ok: true, value: 3 });
      });
      it('floors decimal', () => {
        expect(parseQuantity('2.7', 'pcs')).toEqual({ ok: true, value: 2 });
      });
      it('rejects zero', () => {
        expect(parseQuantity('0', 'pcs').ok).toBe(false);
      });
      it('rejects negative', () => {
        expect(parseQuantity('-1', 'pcs').ok).toBe(false);
      });
      it('rejects non-number', () => {
        expect(parseQuantity('abc', 'pcs').ok).toBe(false);
      });
    });
    describe('kg', () => {
      it('parses decimal', () => {
        expect(parseQuantity('1.5', 'kg')).toEqual({ ok: true, value: 1.5 });
      });
      it('rounds to 0.1', () => {
        expect(parseQuantity('1.23', 'kg')).toEqual({ ok: true, value: 1.2 });
      });
      it('accepts min 0.1', () => {
        expect(parseQuantity('0.1', 'kg')).toEqual({ ok: true, value: 0.1 });
      });
      it('rejects zero', () => {
        expect(parseQuantity('0', 'kg').ok).toBe(false);
      });
      it('rounds 0.05 to 0.1 (min step)', () => {
        expect(parseQuantity('0.05', 'kg')).toEqual({ ok: true, value: 0.1 });
      });
    });
  });
});

import { describe, it, expect } from 'vitest';
import type { MeasurementUnit } from '../../constants/index.js';
import { normalizeToBaseUnit, convertBetweenUnits, UnitConversionError } from '../units.js';

describe('normalizeToBaseUnit', () => {
  it('converts kg to g', () => {
    const result = normalizeToBaseUnit(1, 'kg');
    expect(result.amount).toBe(1000);
    expect(result.baseUnit).toBe('g');
  });

  it('converts g to g', () => {
    const result = normalizeToBaseUnit(500, 'g');
    expect(result.amount).toBe(500);
    expect(result.baseUnit).toBe('g');
  });

  it('converts l to ml', () => {
    const result = normalizeToBaseUnit(1, 'l');
    expect(result.amount).toBe(1000);
    expect(result.baseUnit).toBe('ml');
  });

  it('converts ml to ml', () => {
    const result = normalizeToBaseUnit(500, 'ml');
    expect(result.amount).toBe(500);
    expect(result.baseUnit).toBe('ml');
  });

  it('converts tsp to ml', () => {
    const result = normalizeToBaseUnit(1, 'tsp');
    expect(result.amount).toBe(5);
    expect(result.baseUnit).toBe('ml');
  });

  it('converts tbsp to ml', () => {
    const result = normalizeToBaseUnit(1, 'tbsp');
    expect(result.amount).toBe(15);
    expect(result.baseUnit).toBe('ml');
  });

  it('converts cup to ml', () => {
    const result = normalizeToBaseUnit(1, 'cup');
    expect(result.amount).toBe(250);
    expect(result.baseUnit).toBe('ml');
  });

  it('converts piece to g with gramsPerPiece', () => {
    const result = normalizeToBaseUnit(1, 'piece', 55);
    expect(result.amount).toBe(55);
    expect(result.baseUnit).toBe('g');
  });

  it('throws when piece without gramsPerPiece', () => {
    expect(() => normalizeToBaseUnit(1, 'piece')).toThrow(UnitConversionError);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])(
    'throws when piece has invalid gramsPerPiece (%s)',
    (gramsPerPiece) => {
      expect(() => normalizeToBaseUnit(1, 'piece', gramsPerPiece)).toThrow(UnitConversionError);
    },
  );

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'throws for non-finite amount (%s)',
    (amount) => {
      expect(() => normalizeToBaseUnit(amount, 'g')).toThrow(UnitConversionError);
    },
  );

  it('throws for unsupported unit', () => {
    expect(() => normalizeToBaseUnit(1, 'invalid' as MeasurementUnit)).toThrow(UnitConversionError);
  });
});

describe('convertBetweenUnits', () => {
  it('converts kg to g', () => {
    expect(convertBetweenUnits(1, 'kg', 'g')).toBe(1000);
  });

  it('converts g to kg', () => {
    expect(convertBetweenUnits(1000, 'g', 'kg')).toBe(1);
  });

  it('converts l to ml', () => {
    expect(convertBetweenUnits(1, 'l', 'ml')).toBe(1000);
  });

  it('converts ml to l', () => {
    expect(convertBetweenUnits(1000, 'ml', 'l')).toBe(1);
  });

  it('converts cup to ml', () => {
    expect(convertBetweenUnits(1, 'cup', 'ml')).toBe(250);
  });

  it('converts tsp to ml', () => {
    expect(convertBetweenUnits(1, 'tsp', 'ml')).toBe(5);
  });

  it('converts piece to g', () => {
    expect(convertBetweenUnits(1, 'piece', 'g', 55)).toBe(55);
  });

  it('converts g to piece', () => {
    expect(convertBetweenUnits(55, 'g', 'piece', 55)).toBe(1);
  });

  it.each([0, -5, Number.NaN])(
    'throws when converting g to piece with invalid gramsPerPiece (%s)',
    (gramsPerPiece) => {
      expect(() => convertBetweenUnits(55, 'g', 'piece', gramsPerPiece)).toThrow(
        UnitConversionError,
      );
    },
  );

  it('throws when converting g to ml without density', () => {
    expect(() => convertBetweenUnits(1000, 'g', 'ml')).toThrow(UnitConversionError);
  });

  it('throws when converting ml to g without density', () => {
    expect(() => convertBetweenUnits(1000, 'ml', 'g')).toThrow(UnitConversionError);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'throws when converting mass and volume with invalid density (%s)',
    (density) => {
      expect(() => convertBetweenUnits(100, 'g', 'ml', undefined, density)).toThrow(
        UnitConversionError,
      );
      expect(() => convertBetweenUnits(100, 'ml', 'g', undefined, density)).toThrow(
        UnitConversionError,
      );
    },
  );

  it('converts g to ml with density', () => {
    expect(convertBetweenUnits(1000, 'g', 'ml', undefined, 1)).toBe(1000);
  });

  it('converts ml to g with density', () => {
    expect(convertBetweenUnits(200, 'ml', 'g', undefined, 0.92)).toBe(184);
  });
});

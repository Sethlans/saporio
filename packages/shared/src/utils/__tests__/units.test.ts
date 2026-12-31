import { describe, it, expect } from 'vitest';
import { normalizeToBaseUnit, convertBetweenUnits, UnitConversionError } from '../units';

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
  
  it('throws for unsupported unit', () => {
    expect(() => normalizeToBaseUnit(1, 'invalid')).toThrow(UnitConversionError);
  });
});

describe('convertBetweenUnits', () => {
  it('converts kg to g', () => {
    const result = convertBetweenUnits(1, 'kg', 'g');
    expect(result).toBe(1000);
  });
  
  it('converts g to kg', () => {
    const result = convertBetweenUnits(1000, 'g', 'kg');
    expect(result).toBe(1);
  });
  
  it('converts l to ml', () => {
    const result = convertBetweenUnits(1, 'l', 'ml');
    expect(result).toBe(1000);
  });
  
  it('converts ml to l', () => {
    const result = convertBetweenUnits(1000, 'ml', 'l');
    expect(result).toBe(1);
  });
  
  it('converts cup to ml', () => {
    const result = convertBetweenUnits(1, 'cup', 'ml');
    expect(result).toBe(250);
  });
  
  it('converts tsp to ml', () => {
    const result = convertBetweenUnits(1, 'tsp', 'ml');
    expect(result).toBe(5);
  });
  
  it('converts piece to g', () => {
    const result = convertBetweenUnits(1, 'piece', 'g', 55);
    expect(result).toBe(55);
  });
  
  it('converts g to piece', () => {
    const result = convertBetweenUnits(55, 'g', 'piece', 55);
    expect(result).toBe(1);
  });
  
  it('throws when converting g to ml without density', () => {
    expect(() => convertBetweenUnits(1000, 'g', 'ml')).toThrow(UnitConversionError);
  });
  
  it('throws when converting ml to g without density', () => {
    expect(() => convertBetweenUnits(1000, 'ml', 'g')).toThrow(UnitConversionError);
  });
  
  it('converts g to ml with density', () => {
    const result = convertBetweenUnits(1000, 'g', 'ml', undefined, 1);
    expect(result).toBe(1000);
  });
});
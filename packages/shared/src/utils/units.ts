import type { MeasurementUnit } from '../constants/index.js';

/**
 * Unit conversion error thrown when attempting incompatible conversions.
 */
export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnitConversionError';
  }
}

function assertFiniteAmount(amount: number): void {
  if (!Number.isFinite(amount)) {
    throw new UnitConversionError('Amount must be a finite number');
  }
}

function assertPositiveGramsPerPiece(gramsPerPiece: number | undefined): number {
  if (gramsPerPiece === undefined || !Number.isFinite(gramsPerPiece) || gramsPerPiece <= 0) {
    throw new UnitConversionError('Piece unit conversion requires a positive gramsPerPiece value');
  }
  return gramsPerPiece;
}

/**
 * Normalizes a measurement to its base unit (g for mass, ml for volume).
 *
 * @param amount - The measurement amount
 * @param unit - The unit to normalize (g, kg, ml, l, piece, tsp, tbsp, cup)
 * @param gramsPerPiece - Optional grams per piece for piece unit conversions
 * @returns Object with normalized amount and base unit
 */
export function normalizeToBaseUnit(
  amount: number,
  unit: MeasurementUnit,
  gramsPerPiece?: number,
): { amount: number; baseUnit: 'g' | 'ml' } {
  assertFiniteAmount(amount);

  // Mass units normalize to grams
  if (unit === 'g') {
    return { amount, baseUnit: 'g' };
  }
  if (unit === 'kg') {
    return { amount: amount * 1000, baseUnit: 'g' };
  }

  // Volume units normalize to milliliters
  if (unit === 'ml') {
    return { amount, baseUnit: 'ml' };
  }
  if (unit === 'l') {
    return { amount: amount * 1000, baseUnit: 'ml' };
  }

  // Volume measurements normalize to milliliters
  if (unit === 'tsp') {
    return { amount: amount * 5, baseUnit: 'ml' };
  }
  if (unit === 'tbsp') {
    return { amount: amount * 15, baseUnit: 'ml' };
  }
  if (unit === 'cup') {
    return { amount: amount * 250, baseUnit: 'ml' };
  }

  // Piece units require a positive gramsPerPiece to normalize to grams
  if (unit === 'piece') {
    return { amount: amount * assertPositiveGramsPerPiece(gramsPerPiece), baseUnit: 'g' };
  }

  throw new UnitConversionError(`Unsupported unit: ${unit}`);
}

/**
 * Converts between two units.
 *
 * @param amount - The measurement amount
 * @param fromUnit - Source unit
 * @param toUnit - Target unit
 * @param gramsPerPiece - Optional grams per piece for piece unit conversions
 * @param density - Optional density for mass-to-volume conversions (g/ml)
 * @returns The converted amount in the target unit
 */
export function convertBetweenUnits(
  amount: number,
  fromUnit: MeasurementUnit,
  toUnit: MeasurementUnit,
  gramsPerPiece?: number,
  density?: number,
): number {
  const sourceBase = normalizeToBaseUnit(amount, fromUnit, gramsPerPiece);

  let targetBaseUnit: 'g' | 'ml';
  if (toUnit === 'g' || toUnit === 'kg' || toUnit === 'piece') {
    targetBaseUnit = 'g';
  } else if (
    toUnit === 'ml' ||
    toUnit === 'l' ||
    toUnit === 'tsp' ||
    toUnit === 'tbsp' ||
    toUnit === 'cup'
  ) {
    targetBaseUnit = 'ml';
  } else {
    throw new UnitConversionError(`Unsupported target unit: ${toUnit}`);
  }

  if (sourceBase.baseUnit !== targetBaseUnit) {
    if (density === undefined || !Number.isFinite(density) || density <= 0) {
      throw new UnitConversionError(
        `Cannot convert between ${sourceBase.baseUnit} and ${targetBaseUnit} without a positive density parameter`,
      );
    }

    if (sourceBase.baseUnit === 'g') {
      return convertVolumeToTarget(sourceBase.amount / density, toUnit);
    }
    return convertMassToTarget(sourceBase.amount * density, toUnit, gramsPerPiece);
  }

  if (sourceBase.baseUnit === 'g') {
    return convertMassToTarget(sourceBase.amount, toUnit, gramsPerPiece);
  }
  return convertVolumeToTarget(sourceBase.amount, toUnit);
}

function convertMassToTarget(
  amount: number,
  toUnit: MeasurementUnit,
  gramsPerPiece?: number,
): number {
  if (toUnit === 'g') {
    return amount;
  }
  if (toUnit === 'kg') {
    return amount / 1000;
  }
  if (toUnit === 'piece') {
    return amount / assertPositiveGramsPerPiece(gramsPerPiece);
  }
  throw new UnitConversionError(`Unsupported mass target unit: ${toUnit}`);
}

function convertVolumeToTarget(amount: number, toUnit: MeasurementUnit): number {
  if (toUnit === 'ml') {
    return amount;
  }
  if (toUnit === 'l') {
    return amount / 1000;
  }
  if (toUnit === 'tsp') {
    return amount / 5;
  }
  if (toUnit === 'tbsp') {
    return amount / 15;
  }
  if (toUnit === 'cup') {
    return amount / 250;
  }
  throw new UnitConversionError(`Unsupported volume target unit: ${toUnit}`);
}

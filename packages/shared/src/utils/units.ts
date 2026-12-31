/**
 * Unit conversion error thrown when attempting incompatible conversions.
 */
export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnitConversionError';
  }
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
  unit: string,
  gramsPerPiece?: number
): { amount: number, baseUnit: 'g' | 'ml' } {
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
  
  // Piece units require gramsPerPiece to normalize to grams
  if (unit === 'piece') {
    if (gramsPerPiece === undefined) {
      throw new UnitConversionError('Piece unit conversion requires gramsPerPiece parameter');
    }
    return { amount: amount * gramsPerPiece, baseUnit: 'g' };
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
  fromUnit: string,
  toUnit: string,
  gramsPerPiece?: number,
  density?: number
): number {
  // Normalize source to base unit
  const sourceBase = normalizeToBaseUnit(amount, fromUnit, gramsPerPiece);
  
  // Determine target base unit category
  let targetBaseUnit: 'g' | 'ml';
  if (toUnit === 'g' || toUnit === 'kg' || toUnit === 'piece') {
    targetBaseUnit = 'g';
  } else if (toUnit === 'ml' || toUnit === 'l' || toUnit === 'tsp' || toUnit === 'tbsp' || toUnit === 'cup') {
    targetBaseUnit = 'ml';
  } else {
    throw new UnitConversionError(`Unsupported target unit: ${toUnit}`);
  }
  
  // Check for incompatible mass-to-volume conversion without density
  if (sourceBase.baseUnit !== targetBaseUnit) {
    if (density === undefined) {
      throw new UnitConversionError(
        `Cannot convert between ${sourceBase.baseUnit} and ${targetBaseUnit} without density parameter`
      );
    }
    
    // Convert using density (g/ml)
    if (sourceBase.baseUnit === 'g') {
      // Mass to volume: volume = mass / density
      const volumeAmount = sourceBase.amount / density;
      return convertVolumeToTarget(volumeAmount, toUnit);
    } else {
      // Volume to mass: mass = volume * density
      const massAmount = sourceBase.amount * density;
      return convertMassToTarget(massAmount, toUnit, gramsPerPiece);
    }
  }
  
  // Both are the same base unit, convert directly
  if (sourceBase.baseUnit === 'g') {
    return convertMassToTarget(sourceBase.amount, toUnit, gramsPerPiece);
  } else {
    return convertVolumeToTarget(sourceBase.amount, toUnit);
  }
}

/**
 * Converts a base mass unit (g) to a target mass unit.
 */
function convertMassToTarget(amount: number, toUnit: string, gramsPerPiece?: number): number {
  if (toUnit === 'g') {
    return amount;
  }
  if (toUnit === 'kg') {
    return amount / 1000;
  }
  if (toUnit === 'piece') {
    if (gramsPerPiece === undefined) {
      throw new UnitConversionError('Piece unit conversion requires gramsPerPiece parameter');
    }
    return amount / gramsPerPiece;
  }
  throw new UnitConversionError(`Unsupported mass target unit: ${toUnit}`);
}

/**
 * Converts a base volume unit (ml) to a target volume unit.
 */
function convertVolumeToTarget(amount: number, toUnit: string): number {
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
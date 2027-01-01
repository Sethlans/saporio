export const MEMBER_ROLES = ['adult', 'kid'] as const;
export const DIETARY_TAGS = [
  'vegetarian',
  'vegan',
  'pescatarian',
  'gluten_free',
  'lactose_free',
  'nut_free',
  'egg_free',
  'soy_free',
  'halal',
  'kosher',
] as const;
export const RESTRICTION_SEVERITIES = ['allergy_strict', 'intolerance', 'preference'] as const;
export const MEASUREMENT_UNITS = ['g', 'kg', 'ml', 'l', 'piece', 'tsp', 'tbsp', 'cup'] as const;
export type MeasurementUnit = (typeof MEASUREMENT_UNITS)[number];
export const STORAGE_LOCATIONS = ['pantry', 'fridge', 'freezer', 'spice_rack'] as const;
export const MEAL_SLOT_TYPES = [
  'breakfast',
  'morning_snack',
  'lunch',
  'afternoon_snack',
  'dinner',
  'evening_snack',
] as const;

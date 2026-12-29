import type { Category } from './types.ts';

// A picture beside each name, so a category can be found without reading.
const icons: Record<string, string> = {
  Grocery: '🛒', Electricity: '💡', Gas: '🔥', Water: '💧', Internet: '🌐', Education: '🎓', Medical: '💊',
  Transportation: '🚗', Household: '🏠', Shopping: '🛍️', Personal: '👤', 'Staff Salaries': '👥', Rent: '🔑', Other: '📦',
  Salary: '💼', 'Business Income': '🏪', 'Rental Income': '🏘️', 'Other Income': '💰',
};

export const categoryIcon = (c: Category | undefined) => (c && icons[c.name_en]) || '🏷️';

import type { Category } from './types.ts';

// One line icon per category (24×24, drawn with a stroke).
const icons: Record<string, string> = {
  Grocery: 'M3 4h2l2.4 11h10l2.1-8H6.2M9 20h.01M17 20h.01',
  Electricity: 'M13 3 5 14h6l-1 7 8-11h-6z',
  Gas: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1-3 0-6 2-9.500z',
  Water: 'M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z',
  Internet: 'M2.500 9a14 14 0 0 1 19 0M6 12.500a9 9 0 0 1 12 0M9.500 16a4 4 0 0 1 5 0M12 19.500h.01',
  Education: 'M2 9l10-5 10 5-10 5zM6 11.500V16c3 2.500 9 2.500 12 0v-4.500M22 9v5',
  Medical: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
  Transportation: 'M5 16V11l2-5h10l2 5v5M3 16h18M7 16v3M17 16v3M5 11h14',
  Household: 'M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6',
  Shopping: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  Personal: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 20c1-4 4.500-5 8-5s7 1 8 5',
  'Staff Salaries': 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c.5-4 3-5.500 6.500-5.500s6 1.500 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6.500M17.500 15c2.500.500 3.700 2 4 5',
  Rent: 'M14 10a5 5 0 1 0-4.500 5L11 15v3h3v3h4v-4l-4.500-4.500z M7.500 8h.01',
  Other: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  Salary: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
  'Business Income': 'M4 10v10h16V10M3 10l2-6h14l2 6c0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0M10 20v-5h4v5',
  'Rental Income': 'M3 21V9l6-4 6 4v12M15 12h6v9H3M7 12h.01M11 12h.01M7 16h.01M11 16h.01',
  'Other Income': 'M12 3v18M16.500 7c-1-1.500-9-2.500-9 1.500s9 3 9 7-8 3.500-9.500 1.500',
};
const fallback = 'M3 12V4h8l10 10-7 7zM7.500 8h.01';

export const categoryIcon = (c: Category | undefined) => (c && icons[c.name_en]) || fallback;

const colors: Record<string, string> = {
  Grocery: '#d9480f', Electricity: '#b77900', Gas: '#c92a2a', Water: '#1971c2', Internet: '#6741d9',
  Education: '#0b7285', Medical: '#c2255c', Transportation: '#364fc7', Household: '#5c7c10', Shopping: '#9c36b5',
  Personal: '#1864ab', 'Staff Salaries': '#087f5b', Rent: '#8a5a2b', Other: '#495057',
  Salary: '#087f5b', 'Business Income': '#2b8a3e', 'Rental Income': '#0b7285', 'Other Income': '#5c7c10',
};

export const categoryColor = (c: Category | undefined) => (c && colors[c.name_en]) || '#5f3dc4';

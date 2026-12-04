import { store } from './storage.js';
import { CATEGORIES } from '../data/categories.js';

/** Built-in categories + categories added by the admin, minus the ones the admin hid. */
export const getAllCategories = () => [...CATEGORIES, ...store.get('customCategories', [])];
export const getHiddenCategories = () => store.get('hiddenCategories', []);
export const getCategories = () => { const hidden = getHiddenCategories(); return getAllCategories().filter((c) => !hidden.includes(c.name)); };
export const getInterestNames = () => getCategories().map((c) => c.name);

export function addCategory(name, description = '') {
  const n = name.trim();
  if (n.length < 3) throw new Error('Category name must be at least 3 characters.');
  if (getAllCategories().some((c) => c.name.toLowerCase() === n.toLowerCase())) throw new Error('This category already exists.');
  store.set('customCategories', [...store.get('customCategories', []), { name: n, icon: 'Users', description: description.trim() || 'New community category.', custom: true }]);
}
export function toggleCategory(name) {
  const hidden = getHiddenCategories();
  store.set('hiddenCategories', hidden.includes(name) ? hidden.filter((h) => h !== name) : [...hidden, name]);
}

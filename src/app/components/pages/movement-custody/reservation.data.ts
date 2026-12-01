export interface ResAsset { id: string; name: string; category: string; icon: string; status: 'Available' | 'Reserved' | 'In Use'; }

export const RES_ASSETS: ResAsset[] = [
  { id: 'LT-00341', name: 'Laptop (ThinkPad T14)', category: 'IT Equipment', icon: '💻', status: 'Available' },
  { id: 'PR-00218', name: 'Projector (HP M506)', category: 'Office Equipment', icon: '📽️', status: 'Available' },
  { id: 'CM-00125', name: 'Camera (4K)', category: 'AV Equipment', icon: '📷', status: 'Available' },
  { id: 'TK-00127', name: 'Tool Kit (Heavy Duty)', category: 'Tools', icon: '🧰', status: 'Available' },
  { id: 'AV-00056', name: 'AV System', category: 'AV Equipment', icon: '🔊', status: 'Reserved' }
];

export const RES_PEOPLE: { name: string; dept: string }[] = [
  { name: 'Ahmed Khan', dept: 'Marketing' },
  { name: 'Naveen R.', dept: 'Operations' },
  { name: 'Sami M.', dept: 'IT Department' },
  { name: 'Rakesh P.', dept: 'Maintenance' },
  { name: 'Mohamed K.', dept: 'IT Department' }
];

export const RES_DEPARTMENTS = ['IT Department', 'Operations', 'Marketing', 'Maintenance'];

export function initials(n: string): string {
  return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

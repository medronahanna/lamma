// Achievement rules are plain data so they can move to a backend later.
export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Activity', desc: 'Join your first activity', icon: 'Flag', field: 'joined', target: 1 },
  { id: 'organizer', name: 'First Organizer', desc: 'Create your first activity', icon: 'Megaphone', field: 'created', target: 1 },
  { id: 'active', name: 'Active Member', desc: 'Join 5 activities', icon: 'Zap', field: 'joined', target: 5 },
  { id: 'builder', name: 'Community Builder', desc: 'Create 3 activities', icon: 'Hammer', field: 'created', target: 3 },
  { id: 'explorer', name: 'Social Explorer', desc: 'Try 4 different categories', icon: 'Compass', field: 'explored', target: 4 },
  { id: 'streak', name: 'Streak Master', desc: 'Reach a 10-point streak', icon: 'Flame', field: 'streak', target: 10 },
];
export const achievementsFor = (u) => ACHIEVEMENTS.map((a) => ({ ...a, value: u[a.field] ?? 0, unlocked: (u[a.field] ?? 0) >= a.target }));

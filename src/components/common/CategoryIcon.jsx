import { Trophy, Dribbble, Footprints, Gamepad2, BookOpen, Camera, Music, ChefHat, Plane, Palette, Cpu, Dumbbell, Dices, Users } from 'lucide-react';
import { getAllCategories } from '../../services/categoryService.js';
const MAP = { Trophy, Dribbble, Footprints, Gamepad2, BookOpen, Camera, Music, ChefHat, Plane, Palette, Cpu, Dumbbell, Dices };
export default function CategoryIcon({ name, size = 20 }) {
  const Icon = MAP[getAllCategories().find((c) => c.name === name)?.icon] ?? Users;
  return <Icon size={size} aria-hidden="true" />;
}

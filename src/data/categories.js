export const CATEGORIES = [
  { name: 'Football', icon: 'Trophy', description: 'Five-a-side, street games and friendly matches.' },
  { name: 'Basketball', icon: 'Dribbble', description: 'Pickup games and shooting sessions.' },
  { name: 'Running', icon: 'Footprints', description: 'Morning runs along the Nile and city routes.' },
  { name: 'Gaming', icon: 'Gamepad2', description: 'Tournaments and co-op nights.' },
  { name: 'Reading', icon: 'BookOpen', description: 'Book clubs and reading circles.' },
  { name: 'Photography', icon: 'Camera', description: 'Photo walks through old and new Egypt.' },
  { name: 'Music', icon: 'Music', description: 'Jam sessions and listening nights.' },
  { name: 'Cooking', icon: 'ChefHat', description: 'Cook and eat together.' },
  { name: 'Traveling', icon: 'Plane', description: 'Weekend trips and travel meetups.' },
  { name: 'Art', icon: 'Palette', description: 'Sketching, painting and crafts.' },
  { name: 'Technology', icon: 'Cpu', description: 'Study circles, hack nights and product showcases.' },
  { name: 'Fitness', icon: 'Dumbbell', description: 'Group workouts and challenges.' },
  { name: 'Board games', icon: 'Dices', description: 'Chess, backgammon and café game nights.' },
];
export const INTERESTS = CATEGORIES.map((c) => c.name);
// Approximate city centres (used for map pins and the city filter)
export const CITIES = {
  Cairo: [30.0444, 31.2357], Giza: [30.0131, 31.2089], Alexandria: [31.2001, 29.9187], Asyut: [27.1809, 31.1837],
  Luxor: [25.6872, 32.6396], Aswan: [24.0889, 32.8998], Mansoura: [31.0409, 31.3785], Dahab: [28.5096, 34.5136],
};

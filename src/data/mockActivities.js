const DAY = 86400000;
const base = new Date(); base.setHours(0, 0, 0, 0);
const at = (d, h) => new Date(base.getTime() + d * DAY + h * 3600000).toISOString();
const RULES = ['Be respectful to everyone', 'Arrive 10 minutes early', 'Cancel at least 3 hours ahead so someone else can join'];
const A = (o) => ({ rules: RULES, requests: [], waitlist: [], reviews: [], requirements: '', mode: 'offline', status: o.day < 0 ? 'completed' : 'upcoming', ...o, startsAt: at(o.day, o.hour) });
const R = (userId, act, org, text, ago) => ({ id: `r-${userId}-${ago}`, userId, activityRating: act, organizerRating: org, text, at: at(-ago, 20) });

export const mockActivities = [
  A({ id: 'a1', title: 'Nile Corniche Morning Run', category: 'Running', city: 'Cairo', venue: 'Zamalek, Nile Corniche', lat: 30.0626, lng: 31.2197, day: -12, hour: 6, duration: 75, capacity: 20, organizerId: 'u-user', participants: ['u-org', 'u5', 'u7', 'u9'],
    description: '6 km easy-pace run along the Nile with a coffee stop afterwards. All paces welcome.',
    reviews: [R('u-org', 5, 5, 'Beautiful route and a very friendly group.', 11), R('u7', 4, 5, 'Well organised, great pacing groups.', 11)] }),
  A({ id: 'a2', title: 'Asyut University Photo Walk', category: 'Photography', city: 'Asyut', venue: 'Asyut University Gardens', lat: 27.1809, lng: 31.1837, day: -20, hour: 16, duration: 120, capacity: 12, organizerId: 'u-user', participants: ['u9', 'u8', 'u12'],
    description: 'Golden-hour walk around the old campus buildings. Bring any camera, phones are fine.',
    reviews: [R('u12', 5, 5, 'Learned so much about framing. Thanks Medrona!', 19), R('u9', 4, 4, 'Great light, relaxed vibe.', 19)] }),
  A({ id: 'a3', title: 'Board Games Night at Maadi Café', category: 'Board games', city: 'Cairo', venue: 'Cilantro Maadi, Road 9', lat: 29.9602, lng: 31.2569, day: -7, hour: 19, duration: 180, capacity: 10, organizerId: 'u-org', participants: ['u-user', 'u10', 'u6'],
    description: 'Catan, Codenames and Ludo tournaments. Snacks are on you, games are on us.',
    reviews: [R('u-user', 5, 5, 'Won Catan. Would join again!', 6), R('u10', 5, 5, 'Perfect organisation.', 6)] }),
  A({ id: 'a4', title: 'Alexandria Sunset Football 5v5', category: 'Football', city: 'Alexandria', venue: 'Stanley Bridge pitch', lat: 31.2339, lng: 29.9474, day: -15, hour: 18, duration: 90, capacity: 10, organizerId: 'u5', participants: ['u-user', 'u11', 'u9'],
    description: 'Casual 5v5 with the Mediterranean at sunset. Teams are mixed on the day.',
    reviews: [R('u-user', 4, 5, 'Great game, great host.', 14)] }),
  A({ id: 'a5', title: 'Cook Together: Koshary Masterclass', category: 'Cooking', city: 'Cairo', venue: 'Downtown community kitchen', lat: 30.0459, lng: 31.2396, day: -30, hour: 17, duration: 150, capacity: 12, organizerId: 'u-org', participants: ['u-user', 'u8'],
    description: 'Make Egypt’s favourite street food from scratch, including the crispy onions and tomato sauce.',
    reviews: [R('u-user', 5, 5, 'The sauce recipe alone was worth it.', 29)] }),
  A({ id: 'a6', title: 'Online Python Study Circle', category: 'Technology', city: 'Cairo', venue: 'Online', mode: 'online', link: 'https://meet.example.com/lamma-python', lat: 30.0444, lng: 31.2357, day: -10, hour: 21, duration: 90, capacity: 30, organizerId: 'u7', participants: ['u-user', 'u-new', 'u9'],
    description: 'Weekly study session: we solved list and dictionary exercises together.', reviews: [R('u-user', 5, 4, 'Helpful and beginner-friendly.', 9)] }),
  A({ id: 'a7', title: 'Friday Run on the Asyut Corniche', category: 'Running', city: 'Asyut', venue: 'Nile Corniche, Asyut', lat: 27.1783, lng: 31.1859, day: 3, hour: 6, duration: 60, capacity: 15, organizerId: 'u-user', participants: ['u9', 'u12'], requests: [{ userId: 'u-new', at: at(-1, 10) }, { userId: 'u10', at: at(0, 8) }],
    description: 'Easy 5 km along the Nile before the Friday heat. Water provided at the finish.' }),
  A({ id: 'a8', title: 'Photography Walk: Islamic Cairo', category: 'Photography', city: 'Cairo', venue: 'Al-Muizz Street', lat: 30.0478, lng: 31.2625, day: 4, hour: 15, duration: 150, capacity: 3, organizerId: 'u-org', participants: ['u8', 'u12', 'u10'], waitlist: ['u-new'],
    description: 'Shoot the domes, doorways and street life of Al-Muizz with a small group.' }),
  A({ id: 'a9', title: 'Basketball Pickup at Nasr City', category: 'Basketball', city: 'Cairo', venue: 'Cairo Stadium courts', lat: 30.0731, lng: 31.314, day: 5, hour: 20, duration: 90, capacity: 12, organizerId: 'u6', participants: ['u-user', 'u7'], description: 'Full-court pickup. Bring light and dark shirts.' }),
  A({ id: 'a10', title: 'Luxor Temple Sunrise Photo Trip', category: 'Photography', city: 'Luxor', venue: 'Luxor Temple entrance', lat: 25.6995, lng: 32.6391, day: 9, hour: 5, duration: 180, capacity: 10, organizerId: 'u8', participants: ['u12'], description: 'Catch the first light on the columns, then breakfast by the Nile.' }),
  A({ id: 'a11', title: 'Online Book Club: Naguib Mahfouz', category: 'Reading', city: 'Cairo', venue: 'Online', mode: 'online', link: 'https://meet.example.com/lamma-books', lat: 30.0444, lng: 31.2357, day: 2, hour: 21, duration: 75, capacity: 25, organizerId: 'u10', participants: ['u-org', 'u-new'], description: 'We discuss the first half of “Midaq Alley”. Any edition or translation is fine.' }),
  A({ id: 'a12', title: 'Dahab Weekend Travel Meetup', category: 'Traveling', city: 'Dahab', venue: 'Lighthouse, Dahab', lat: 28.5096, lng: 34.5136, day: 14, hour: 12, duration: 240, capacity: 16, organizerId: 'u11', participants: ['u5'], description: 'Meet fellow travellers, swap routes for Sinai, and plan a group snorkelling day.' }),
  A({ id: 'a13', title: 'Chess & Coffee on the Corniche', category: 'Board games', city: 'Alexandria', venue: 'Bibliotheca Alexandrina café', lat: 31.2089, lng: 29.9092, day: 6, hour: 17, duration: 120, capacity: 14, organizerId: 'u5', participants: ['u-user', 'u-org'], description: 'Casual chess with coffee. Beginners get a free first game with a mentor.' }),
  A({ id: 'a14', title: 'Asyut FIFA Gaming Tournament', category: 'Gaming', city: 'Asyut', venue: 'Level-Up Gaming Lounge', lat: 27.19, lng: 31.17, day: 8, hour: 19, duration: 180, capacity: 16, organizerId: 'u-user', participants: ['u9'], requests: [{ userId: 'u-org', at: at(0, 9) }], description: '1v1 knockout bracket with small prizes. Controllers provided.' }),
  A({ id: 'a15', title: 'Aswan Felucca Sketching Session', category: 'Art', city: 'Aswan', venue: 'Elephantine Island dock', lat: 24.0889, lng: 32.8998, day: 11, hour: 16, duration: 120, capacity: 10, organizerId: 'u12', participants: ['u8'], description: 'Sketch the Nile from a felucca. Basic materials included.' }),
  A({ id: 'a16', title: 'Group Workout in Giza Park', category: 'Fitness', city: 'Giza', venue: 'Orman Garden', lat: 30.0287, lng: 31.2125, day: 1, hour: 7, duration: 60, capacity: 20, organizerId: 'u6', participants: ['u-new'], description: 'Bodyweight circuit for all levels, followed by stretching.' }),
];

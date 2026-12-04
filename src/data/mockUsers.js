// Fictional credentials – frontend only. The four main accounts have their own password (below);
// the other seeded members (fictional filler) share this default one.
export const ACCOUNT_PASSWORD = 'Lamma123!';
const U = (o) => ({ role: 'user', canOrganize: false, blocked: false, timeoutUntil: null, timeoutReason: '', friends: [], bio: '', interests: [], points: 0, weekly: 0, monthly: 0, joined: 0, created: 0, streak: 0, explored: 0, ...o });
export const mockUsers = [
  U({ id: 'u-admin', password: 'Abdallah@2026', name: 'Abdallah Ahmed', username: 'abdallah_admin', email: 'abdallah@lamma.app', role: 'admin', city: 'Asyut', bio: 'LAMMA administrator.' }),
  U({ id: 'u-user', password: 'Medrona@2026', name: 'Medrona Hanna', username: 'medrona_h', email: 'medrona@lamma.app', canOrganize: true, city: 'Asyut',
     bio: 'Engineering student in Asyut. I run on the Nile corniche, shoot photos and organise things people end up loving.',
     interests: ['Running', 'Photography', 'Board games', 'Gaming'], points: 327, weekly: 31, monthly: 96, joined: 9, created: 4, streak: 6, explored: 5, friends: ['u-org', 'u5', 'u9', 'u12'] }),
  U({ id: 'u-org', password: 'Yassmin@2026', name: 'Yassmin Yasser', username: 'yassmin_y', email: 'yassmin@lamma.app', canOrganize: true, city: 'Cairo',
     bio: 'Cairo-based community organiser. Café game nights, cooking classes and photo walks.', interests: ['Cooking', 'Board games', 'Photography', 'Traveling'],
     points: 412, weekly: 44, monthly: 131, joined: 11, created: 9, streak: 12, explored: 6, friends: ['u-user', 'u5', 'u10'] }),
  U({ id: 'u-new', password: 'Shahd@2026', name: 'Shahd Ahmed', username: 'shahd_a', email: 'shahd@lamma.app', canOrganize: true, city: 'Giza', bio: 'Just joined LAMMA, here to meet people and organise things.', interests: ['Football', 'Technology'], points: 12, weekly: 12, monthly: 12, joined: 1, explored: 1 }),
  U({ id: 'u-dem', password: 'Demiana@2026', name: 'Demiana Hany', username: 'demiana_h', email: 'demiana@lamma.app', canOrganize: true, city: 'Alexandria', bio: 'Art and music lover. I organise creative meetups.', interests: ['Art', 'Music', 'Photography'], points: 40, weekly: 10, monthly: 20, joined: 2, created: 1, streak: 1, explored: 2 }),
  U({ id: 'u5', name: 'Nour El-Din', username: 'nour_eldin', email: 'nour@lamma.app', canOrganize: true, city: 'Alexandria', interests: ['Football', 'Board games'], points: 388, weekly: 38, monthly: 118, joined: 10, created: 7, streak: 8, explored: 4, friends: ['u-user', 'u-org'] }),
  U({ id: 'u6', name: 'Hana Mostafa', username: 'hana_m', email: 'hana@lamma.app', canOrganize: true, city: 'Cairo', interests: ['Basketball', 'Fitness'], points: 298, weekly: 22, monthly: 80, joined: 8, created: 4, streak: 4, explored: 3 }),
  U({ id: 'u7', name: 'Karim Adel', username: 'karim_adel', email: 'karim@lamma.app', canOrganize: true, city: 'Cairo', interests: ['Technology', 'Running'], points: 351, weekly: 35, monthly: 104, joined: 9, created: 6, streak: 7, explored: 4 }),
  U({ id: 'u8', name: 'Salma Fathy', username: 'salma_f', email: 'salma@lamma.app', canOrganize: true, city: 'Luxor', interests: ['Photography', 'Traveling', 'Art'], points: 276, weekly: 18, monthly: 71, joined: 7, created: 3, streak: 3, explored: 4 }),
  U({ id: 'u9', name: 'Youssef Gamal', username: 'youssef_g', email: 'youssef@lamma.app', city: 'Asyut', interests: ['Gaming', 'Football', 'Running'], points: 241, weekly: 27, monthly: 66, joined: 8, created: 1, streak: 5, explored: 3, friends: ['u-user'] }),
  U({ id: 'u10', name: 'Dina Ashraf', username: 'dina_a', email: 'dina@lamma.app', canOrganize: true, city: 'Cairo', interests: ['Reading', 'Music'], points: 219, weekly: 12, monthly: 58, joined: 6, created: 3, streak: 2, explored: 3, friends: ['u-org'] }),
  U({ id: 'u11', name: 'Tarek Salem', username: 'tarek_s', email: 'tarek@lamma.app', canOrganize: true, city: 'Dahab', interests: ['Traveling', 'Fitness'], points: 187, weekly: 9, monthly: 49, joined: 5, created: 2, streak: 1, explored: 3 }),
  U({ id: 'u12', name: 'Laila Ibrahim', username: 'laila_i', email: 'laila@lamma.app', canOrganize: true, city: 'Aswan', interests: ['Art', 'Photography'], points: 164, weekly: 15, monthly: 40, joined: 5, created: 2, streak: 2, explored: 2, friends: ['u-user'] }),
];

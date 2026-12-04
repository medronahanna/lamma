const base = new Date(); base.setHours(0, 0, 0, 0);
const t = (daysAgo, h, m = 0) => new Date(base.getTime() - daysAgo * 86400000 + (h * 60 + m) * 60000).toISOString();
let n = 0;
const M = (from, text, daysAgo, h, m) => ({ id: `m${++n}`, from, text, at: t(daysAgo, h, m) });
export const mockConversations = [
  { id: 'c-a1', type: 'group', title: 'Nile Corniche Morning Run', activityId: 'a1', members: ['u-user', 'u-org', 'u5', 'u7', 'u9'], reads: {}, messages: [
    M('u-user', 'Welcome everyone! Meeting at the Zamalek bridge at 6:00.', 13, 20), M('u-org', 'Can’t wait. Is there a slower group?', 13, 20, 10),
    M('u-user', 'Yes, a 7 min/km pace group will start together.', 13, 20, 14), M('u7', 'Bringing extra water bottles 💧', 12, 5, 30),
    M('u-user', 'Thanks all, that was brilliant. Coffee next time?', 12, 8, 15), M('u9', 'Definitely! Great route.', 12, 8, 40) ] },
  { id: 'c-a2', type: 'group', title: 'Asyut University Photo Walk', activityId: 'a2', members: ['u-user', 'u9', 'u8', 'u12'], reads: {}, messages: [
    M('u-user', 'Golden hour starts around 4:15, so be at the main gate by 4.', 21, 18), M('u12', 'I will bring my old film camera.', 21, 18, 20),
    M('u8', 'Sharing my favourite shots from today!', 20, 21), M('u-user', 'Love the ones from the library steps 👌', 20, 21, 30) ] },
  { id: 'c-a3', type: 'group', title: 'Board Games Night at Maadi Café', activityId: 'a3', members: ['u-user', 'u-org', 'u10', 'u6'], reads: {}, messages: [
    M('u-org', 'Table is booked under “LAMMA”. First game: Catan!', 8, 12), M('u10', 'I’m bringing Codenames as well.', 8, 12, 25),
    M('u-user', 'Thanks for hosting, Yassmin. Rematch soon?', 7, 23), M('u-org', 'Already planning one. Stay tuned!', 7, 23, 10) ] },
  { id: 'c-a4', type: 'group', title: 'Alexandria Sunset Football 5v5', activityId: 'a4', members: ['u-user', 'u5', 'u11', 'u9'], reads: {}, messages: [
    M('u5', 'Teams: we draw on the pitch. Bring light and dark shirts.', 16, 15), M('u-user', 'Landing in Alex at noon, see you there.', 16, 15, 20),
    M('u11', 'Great game everyone, my legs are done 😅', 15, 20), M('u5', 'Same time next month?', 15, 20, 20) ] },
  { id: 'c-a5', type: 'group', title: 'Koshary Masterclass', activityId: 'a5', members: ['u-user', 'u-org', 'u8'], reads: {}, messages: [
    M('u-org', 'Aprons are provided. Please come hungry!', 31, 10), M('u8', 'The onions were the best part.', 30, 20), M('u-user', 'Recipe photo please, Yassmin 🙏', 30, 20, 15) ] },
  { id: 'c-a6', type: 'group', title: 'Online Python Study Circle', activityId: 'a6', members: ['u-user', 'u7', 'u-new', 'u9'], reads: {}, messages: [
    M('u7', 'Exercises are in the shared notes. Start with lists.', 11, 20), M('u-new', 'Solved #3 but not #4. Can someone help?', 10, 22), M('u-user', 'Try a dictionary comprehension for #4.', 10, 22, 12) ] },
  { id: 'c-a7', type: 'group', title: 'Friday Run on the Asyut Corniche', activityId: 'a7', members: ['u-user', 'u9', 'u12'], reads: {}, messages: [
    M('u-user', 'Meeting point: the small café near the bridge.', 1, 18), M('u9', 'I’ll be there at 5:50.', 1, 18, 30) ] },
  { id: 'c-dm1', type: 'dm', members: ['u-user', 'u-org'], reads: {}, messages: [
    M('u-org', 'Hi Medrona! Would you co-host a photo walk with me in Cairo?', 2, 14), M('u-user', 'Absolutely! I’m free next weekend.', 2, 14, 30), M('u-org', 'Great, I’ll send details soon 📸', 2, 15) ] },
  { id: 'c-dm2', type: 'dm', members: ['u-user', 'u5'], reads: {}, messages: [
    M('u5', 'Thanks for coming to the football game!', 14, 21), M('u-user', 'Loved it. Let me know when the next one is.', 14, 21, 20) ] },
  { id: 'c-dm3', type: 'dm', members: ['u-org', 'u-new'], reads: {}, messages: [ M('u-new', 'Hi Yassmin, is there room on the Islamic Cairo walk?', 0, 9) ] },
];

// Everything is "read" except two conversations, so unread badges stay meaningful.
const lastAt = (c) => (c.messages.length ? new Date(c.messages.at(-1).at).getTime() : 0);
mockConversations.forEach((c) => { c.reads = Object.fromEntries(c.members.map((m) => [m, lastAt(c)])); });
mockConversations.find((c) => c.id === 'c-dm3').reads['u-org'] = 0;
mockConversations.find((c) => c.id === 'c-a7').reads['u-user'] = new Date(mockConversations.find((c) => c.id === 'c-a7').messages[0].at).getTime();

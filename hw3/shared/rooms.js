export const ROOMS = Object.freeze([
  { id: 'community-appeal', name: 'Community Appeal Hub', subtitle: '#JusticeForHimassTanVuu' },
  { id: 'hen-ho', name: 'Hen Ho Nhung Khong Yeu', subtitle: 'Khiem & Huong Giang' },
]);
export const isRoom = (id) => ROOMS.some((room) => room.id === id);
export const channelFor = (id) => {
  if (!isRoom(id)) throw new Error('Unknown room');
  return `private-room-${id}`;
};
export const CHAT_EVENT = 'chat-message';

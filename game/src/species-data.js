// The 24 market species plus the boss. Shape, pattern and colours drive the fish art,
// so a lele reads as a lele (whiskers, eel body) and a koi reads as a koi (white, red patches).
// spots: 0 pond, 1 dock, 2 river bend, 3 mangrove edge. times: 0 dawn, 1 morning, 2 noon, 3 afternoon.
const S = (id, name, rarity, kg, goldPerKg, fight, shape, pattern, body, belly, fin, spots, times, weather) =>
  ({ id, name, rarity, kg, goldPerKg, fight, shape, pattern, body, belly, fin, spots, times, weather });

export const RARITY_NAMES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'];
export const RARITY_COLORS = ['#7a8b99', '#2e9e5b', '#2477c9', '#8b3fc9', '#e08a00'];

export const SPECIES = [
  S('lele', 'Lele', 0, [0.3, 1.6], 26, 0.7, 'eel', 'plain', '#4a4f57', '#9aa3ab', '#33383f', [0, 2], [0, 3], 'drizzle'),
  S('nila', 'Nila', 0, [0.3, 1.4], 34, 0.8, 'deep', 'stripes', '#5d7d8c', '#c9d8dc', '#c9563c', [0, 1], [1, 2], 'sunny'),
  S('gurame', 'Gurame', 2, [0.8, 3.2], 62, 1.5, 'deep', 'scales', '#8a6f4d', '#d9c49a', '#6d543a', [0, 1], [1, 2], 'sunny'),
  S('bandeng', 'Bandeng', 1, [0.4, 1.8], 44, 1.1, 'slim', 'shine', '#aebfc6', '#eef4f6', '#7d97a3', [1, 3], [1, 2], 'windy'),
  S('belut', 'Belut', 1, [0.2, 1.1], 58, 1.0, 'eel', 'plain', '#6b5a33', '#b39b5e', '#4d3f22', [0, 3], [0, 3], 'drizzle'),
  S('gabus', 'Gabus', 1, [0.5, 2.4], 52, 1.3, 'slim', 'spots', '#5c6650', '#c4c9ae', '#414a38', [2, 3], [0, 1], 'drizzle'),
  S('patin', 'Patin', 1, [0.6, 3.0], 40, 1.2, 'slim', 'shine', '#93a7b8', '#e6eef2', '#5f7c94', [1, 2], [2, 3], 'sunny'),
  S('koi', 'Koi', 3, [0.4, 2.0], 120, 1.1, 'round', 'koi', '#f4efe4', '#ffffff', '#e4572e', [0], [1, 2], 'sunny'),
  S('mas', 'Ikan Mas', 0, [0.3, 1.8], 36, 0.9, 'round', 'scales', '#d99a3d', '#f2d492', '#b97a26', [0, 2], [1, 2, 3], 'sunny'),
  S('mujair', 'Mujair', 0, [0.2, 1.0], 28, 0.7, 'deep', 'stripes', '#6e7f6a', '#cfd6bd', '#4c5a48', [0, 1], [1, 2], 'sunny'),
  S('tawes', 'Tawes', 0, [0.2, 0.9], 30, 0.8, 'slim', 'shine', '#b9c4c2', '#f0f4f2', '#d98e4a', [2, 1], [1, 3], 'windy'),
  S('sepat', 'Sepat', 0, [0.05, 0.3], 22, 0.4, 'deep', 'stripes', '#7fa3a8', '#dcebe9', '#4f7d85', [0, 3], [0, 1], 'drizzle'),
  S('betok', 'Betok', 0, [0.1, 0.5], 24, 0.6, 'deep', 'spots', '#66755c', '#c2cbb2', '#47543f', [0, 3], [0, 3], 'drizzle'),
  S('baung', 'Baung', 2, [0.5, 2.6], 66, 1.4, 'eel', 'plain', '#7a6a52', '#c9b995', '#57492f', [2], [0, 3], 'drizzle'),
  S('toman', 'Toman', 3, [1.0, 4.5], 88, 1.9, 'slim', 'spots', '#4f5d43', '#aeb894', '#333d2b', [2, 3], [0, 1], 'drizzle'),
  S('arwana', 'Arwana', 4, [0.8, 3.5], 220, 1.8, 'slim', 'scales', '#c8432b', '#f0a35e', '#9c2f1c', [2], [0], 'sunny'),
  S('louhan', 'Louhan', 3, [0.3, 1.2], 140, 1.2, 'round', 'spots', '#d96f8e', '#f6c9d4', '#b44a68', [0], [2], 'sunny'),
  S('cupang', 'Cupang', 2, [0.02, 0.12], 160, 0.5, 'deep', 'veil', '#3355c9', '#7f9be8', '#c9336b', [0], [1, 2], 'sunny'),
  S('guppy', 'Guppy', 1, [0.01, 0.06], 90, 0.3, 'slim', 'veil', '#3fa7a0', '#bfe8e2', '#e4572e', [0, 1], [1, 2], 'sunny'),
  S('molly', 'Molly', 1, [0.02, 0.1], 80, 0.3, 'round', 'plain', '#2e2e34', '#5a5a63', '#17171c', [0, 1], [2, 3], 'sunny'),
  S('platy', 'Platy', 1, [0.02, 0.09], 84, 0.3, 'round', 'spots', '#e8873a', '#f8cf9e', '#c25e1e', [0], [1, 3], 'sunny'),
  S('danio', 'Zebra Danio', 1, [0.01, 0.05], 86, 0.3, 'slim', 'stripes', '#8fa8b8', '#e8f0f2', '#33506b', [2, 0], [1, 2], 'windy'),
  S('komet', 'Komet', 2, [0.1, 0.6], 110, 0.7, 'round', 'veil', '#e4572e', '#f8e3c9', '#f2b13d', [0, 1], [1, 2], 'sunny'),
  S('sapu', 'Sapu-sapu', 1, [0.4, 2.2], 18, 1.3, 'flat', 'spots', '#5a5148', '#a89a86', '#3d362e', [1, 2], [3, 0], 'drizzle'),
  S('raja', 'Raja Gurame', 4, [6.0, 11.0], 160, 2.6, 'deep', 'crown', '#a97c2f', '#ecd28f', '#7d5a1e', [3, 0], [0], 'drizzle'),
];
export const BOSS_ID = 'raja';
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

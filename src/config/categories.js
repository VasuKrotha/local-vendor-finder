// Vendor categories mapped to OpenStreetMap tags.
// Add, remove or edit entries here to change what the app can search for.
// Each entry's `tags` is a list of [key, value] pairs; a place matches if ANY pair matches.
// See https://wiki.openstreetmap.org/wiki/Map_features for available tags.
export const CATEGORIES = [
  { id: 'jewelry', label: 'Gold & Jewelry', icon: '💍', tags: [['shop', 'jewelry'], ['shop', 'gold_buyer']] },
  { id: 'restaurant', label: 'Restaurants', icon: '🍽️', tags: [['amenity', 'restaurant'], ['amenity', 'fast_food']] },
  { id: 'cafe', label: 'Cafés', icon: '☕', tags: [['amenity', 'cafe']] },
  { id: 'pharmacy', label: 'Pharmacies', icon: '💊', tags: [['amenity', 'pharmacy'], ['shop', 'chemist']] },
  { id: 'electronics', label: 'Electronics', icon: '🔌', tags: [['shop', 'electronics'], ['shop', 'mobile_phone'], ['shop', 'computer']] },
  { id: 'grocery', label: 'Grocery', icon: '🛒', tags: [['shop', 'supermarket'], ['shop', 'convenience'], ['shop', 'greengrocer']] },
  { id: 'clothes', label: 'Clothing', icon: '👕', tags: [['shop', 'clothes']] },
  { id: 'hardware', label: 'Hardware', icon: '🔧', tags: [['shop', 'hardware'], ['shop', 'doityourself']] },
  { id: 'bakery', label: 'Bakeries', icon: '🥐', tags: [['shop', 'bakery']] },
]

export const RADIUS_OPTIONS = [1000, 2000, 5000, 10000] // metres
export const DEFAULT_RADIUS = 2000
export const MAX_RESULTS = 200

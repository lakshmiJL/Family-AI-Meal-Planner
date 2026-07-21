/**
 * Dictionary of curated, high-resolution food photography URLs from Unsplash.
 * Hand-selected to feel professional, premium, and delicious.
 */
const RECIPE_IMAGE_MAP: { [key: string]: string } = {
  // Breakfasts
  oatmeal: "https://images.unsplash.com/photo-1517881917430-e70dfb3610aa?auto=format&fit=crop&w=800&h=500&q=80",
  oat: "https://images.unsplash.com/photo-1517881917430-e70dfb3610aa?auto=format&fit=crop&w=800&h=500&q=80",
  porridge: "https://images.unsplash.com/photo-1517881917430-e70dfb3610aa?auto=format&fit=crop&w=800&h=500&q=80",
  pancake: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&h=500&q=80",
  waffle: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&h=500&q=80",
  scrambled: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&h=500&q=80",
  egg: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&h=500&q=80",
  omelette: "https://images.unsplash.com/photo-1494597564530-871f2b93ac55?auto=format&fit=crop&w=800&h=500&q=80",
  toast: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=800&h=500&q=80",
  avocado: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=800&h=500&q=80",
  smoothie: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&h=500&q=80",
  parfait: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&h=500&q=80",
  yogurt: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&h=500&q=80",
  muffin: "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&h=500&q=80",

  // Main Dishes - Curries & Stews
  curry: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&h=500&q=80",
  masala: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&h=500&q=80",
  paneer: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&h=500&q=80",
  butter_chicken: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&h=500&q=80",
  stew: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&h=500&q=80",
  soup: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&h=500&q=80",
  broth: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&h=500&q=80",

  // Main Dishes - Salads & Bowls
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&h=500&q=80",
  bowl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=500&q=80",
  quinoa: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=500&q=80",
  buddha: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=500&q=80",

  // Main Dishes - Italian / Mediterranean
  pasta: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&h=500&q=80",
  spaghetti: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&h=500&q=80",
  lasagna: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&h=500&q=80",
  noodle: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&h=500&q=80",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=500&q=80",
  flatbread: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=500&q=80",

  // Main Dishes - Proteins & Seared / Roasted
  salmon: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&h=500&q=80",
  fish: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&h=500&q=80",
  steak: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=500&q=80",
  beef: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=500&q=80",
  chicken: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&h=500&q=80",
  turkey: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&h=500&q=80",
  lamb: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=500&q=80",
  kebab: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&h=500&q=80",
  skewer: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&h=500&q=80",

  // Main Dishes - Asian & Stir Fries
  stir_fry: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&h=500&q=80",
  stir: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&h=500&q=80",
  sauté: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&h=500&q=80",
  saute: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&h=500&q=80",
  rice: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&h=500&q=80",

  // Handhelds & Fast Food
  taco: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&h=500&q=80",
  quesadilla: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&h=500&q=80",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=500&q=80",
  sandwich: "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&h=500&q=80",
  wrap: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?auto=format&fit=crop&w=800&h=500&q=80",

  // Sides & Potatoes
  potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&h=500&q=80",
  fries: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=500&q=80",

  // Snacks & Desserts
  apple: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&h=500&q=80",
  fruit: "https://images.unsplash.com/photo-1519996521430-02b798c1d881?auto=format&fit=crop&w=800&h=500&q=80",
  berry: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&h=500&q=80",
  pudding: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&h=500&q=80",
  chia: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&h=500&q=80",
  muffins: "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&h=500&q=80",
  snack: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=800&h=500&q=80",
  cookie: "https://images.unsplash.com/photo-1499636136210-6f4ee91a30f7?auto=format&fit=crop&w=800&h=500&q=80",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&h=500&q=80",
  sweet: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&h=500&q=80",
  chocolate: "https://images.unsplash.com/photo-1481391319762-47dff72954d4?auto=format&fit=crop&w=800&h=500&q=80",
};

// Default generic food photo if no matching keywords are found
const DEFAULT_FOOD_IMAGE = "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&h=500&q=80";

/**
 * Returns a beautifully resolved, high-quality Unsplash image URL for a given recipe name.
 * Uses intelligent substring and keyword matching to find the closest culinary style.
 */
export function getRecipeImage(recipeName: string | undefined): string {
  if (!recipeName) return DEFAULT_FOOD_IMAGE;

  const normalized = recipeName.toLowerCase().replace(/[^a-z0-9_-\s]/g, "").trim();

  // Try matching composite terms or specific words first
  const words = normalized.split(/\s+/);

  // Check multi-word specific combinations
  if (normalized.includes("butter chicken")) return RECIPE_IMAGE_MAP.butter_chicken;
  if (normalized.includes("tikka masala")) return RECIPE_IMAGE_MAP.masala;
  if (normalized.includes("scrambled egg") || normalized.includes("scrambled eggs")) return RECIPE_IMAGE_MAP.scrambled;
  if (normalized.includes("stir fry") || normalized.includes("stir-fry")) return RECIPE_IMAGE_MAP.stir_fry;
  if (normalized.includes("chia pudding")) return RECIPE_IMAGE_MAP.chia;
  if (normalized.includes("french fry") || normalized.includes("french fries") || normalized.includes("potato fry")) return RECIPE_IMAGE_MAP.fries;
  if (normalized.includes("avocado toast")) return RECIPE_IMAGE_MAP.toast;

  // Single word checks in order of culinary hierarchy
  const orderedKeywords = [
    "oatmeal", "porridge", "oat", "pancake", "waffle", "muffin", "parfait", "smoothie", "yogurt",
    "salmon", "steak", "chicken", "beef", "lamb", "turkey", "kebab", "skewer", "fish",
    "curry", "masala", "paneer", "stew", "soup", "broth",
    "lasagna", "pasta", "spaghetti", "noodle", "pizza", "flatbread",
    "taco", "quesadilla", "burger", "sandwich", "wrap",
    "salad", "buddha", "quinoa", "bowl", "rice",
    "fries", "potato", "apple", "fruit", "berry", "pudding", "cookie", "cake", "sweet", "chocolate", "snack"
  ];

  for (const keyword of orderedKeywords) {
    if (normalized.includes(keyword)) {
      return RECIPE_IMAGE_MAP[keyword];
    }
  }

  // Last resort: word-level lookup
  for (const word of words) {
    if (RECIPE_IMAGE_MAP[word]) {
      return RECIPE_IMAGE_MAP[word];
    }
  }

  return DEFAULT_FOOD_IMAGE;
}

// Curated high-quality Unsplash fallbacks categorized by meal type
const FALLBACK_CATEGORIES = [
  {
    keywords: ["breakfast", "oat", "pancake", "egg", "toast", "waffle", "parfait", "scramble", "omelette"],
    url: "https://images.unsplash.com/photo-1496042399014-dc73c4f2bde1?auto=format&fit=crop&w=800&h=500&q=80" // Gourmet breakfast spread
  },
  {
    keywords: ["salad", "greens", "bowl", "vegetable", "raw", "wrap", "avocado", "cucumber"],
    url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&h=500&q=80" // Fresh green salad
  },
  {
    keywords: ["soup", "stew", "broth", "curry", "dahl", "dal", "lentil", "chili"],
    url: "https://images.unsplash.com/photo-1547592167-23455db74a4f?auto=format&fit=crop&w=800&h=500&q=80" // Cozy soup/stew
  },
  {
    keywords: ["pasta", "spaghetti", "lasagna", "noodle", "italian", "macaroni"],
    url: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&h=500&q=80" // Fresh pasta dish
  },
  {
    keywords: ["dessert", "sweet", "cake", "cookie", "pudding", "chocolate", "berry", "fruit", "muffin", "chia"],
    url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&h=500&q=80" // Premium dessert
  },
  {
    keywords: ["chicken", "beef", "steak", "lamb", "meat", "pork", "kabob", "kebab", "skewer", "roast"],
    url: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&h=500&q=80" // Seared steak/meat dish
  },
  {
    keywords: ["fish", "salmon", "seafood", "shrimp", "cod", "tuna"],
    url: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&h=500&q=80" // Seared salmon
  }
];

// Pool of stunning general culinary fallback photography
const GENERAL_FALLBACKS = [
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&h=500&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&h=500&q=80",
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=800&h=500&q=80",
  "https://images.unsplash.com/photo-1490815685121-0bd021548172?auto=format&fit=crop&w=800&h=500&q=80",
  "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&h=500&q=80"
];

// Simple, fast deterministic string hash generator
function getDeterministicIndex(str: string, max: number): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % max;
}

/**
 * Returns a highly relevant, high-resolution fallback image URL from Unsplash.
 * Uses category-based matches or stable deterministic hashing.
 */
export function getRecipeFallbackImage(recipeName: string | undefined): string {
  if (!recipeName) {
    return GENERAL_FALLBACKS[0];
  }

  const normalized = recipeName.toLowerCase().trim();

  // 1. Try matching categorized keywords
  for (const cat of FALLBACK_CATEGORIES) {
    if (cat.keywords.some(keyword => normalized.includes(keyword))) {
      return cat.url;
    }
  }

  // 2. Otherwise select from general premium culinary pool deterministically
  const idx = getDeterministicIndex(normalized, GENERAL_FALLBACKS.length);
  return GENERAL_FALLBACKS[idx];
}


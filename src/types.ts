export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  gender?: string;
  dietaryPreference: "Vegetarian" | "Vegan" | "Non-Vegetarian" | "Eggetarian";
  allergies: string[];
  healthConsiderations: string[];
  favoriteFoods: string;
  avoidFoods: string;
}

export interface FamilySetup {
  familyName: string;
  memberCount: string;
  members: FamilyMember[];
}

export type BudgetLevel = "Economy" | "Standard" | "Premium";
export type CookingTimeLimit = "Under 15 mins" | "Under 30 mins" | "Under 1 hour";

export interface HouseholdPreferences {
  budget: BudgetLevel;
  cuisines: string[];
  maxCookingTime: CookingTimeLimit;
  equipment: string[];
}

export interface PantryItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  confidence: number; // 0.0 to 1.0
  expiration: string;
  freshness: "Fresh" | "Good" | "Expiring Soon" | "Ripe";
  addedDate: string;
}

export interface Recipe {
  recipeName: string;
  prepTime: string;
  cookTime: string;
  calories: string;
  costEstimate: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  imageUrl?: string;
  difficulty?: string;
  servings?: number;
  nutritionHighlights?: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
    fiber: string;
  };
}

export interface DayMeals {
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  snack: Recipe;
}

export interface DayMealPlan {
  day: string;
  meals: DayMeals;
}

export interface FamilyNutritionSummary {
  dailyCalories: string;
  proteinGrams: string;
  carbsGrams: string;
  fatsGrams: string;
  fiberGrams: string;
  summary: string;
}

export interface ShoppingListItem {
  id: string;
  item: string;
  category: string;
  quantity: string;
  checked: boolean;
  custom?: boolean;
}

export interface MealPlanPayload {
  familyNutritionSummary: FamilyNutritionSummary;
  days: DayMealPlan[];
  shoppingList: { item: string; category: string; quantity: string }[];
}

export interface SavedFavorite {
  id: string;
  type: "recipe" | "mealplan";
  name: string;
  savedAt: string;
  data: any; // Contains either Recipe or MealPlanPayload
}

export interface AppNotification {
  id: string;
  type: "info" | "warning" | "success" | "expiring";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedPrompts?: string[];
}

// User auth state representation
export interface UserSession {
  email?: string;
  displayName?: string;
  isGuest: boolean;
  isLoggedIn: boolean;
}

export interface GamificationState {
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  badges: Badge[];
  weeklyQuests: Quest[];
  lastLoggedDate: string | null;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide-react icon name
  earnedAt: string | null; // null = locked
}

export interface Quest {
  id: string;
  label: string;
  progress: number;
  target: number;
  rewardPoints: number;
  completed: boolean;
}

import React, { useState, useEffect } from "react";
import { 
  FamilySetup, HouseholdPreferences, PantryItem, DayMealPlan, Recipe, 
  ShoppingListItem, SavedFavorite, AppNotification, ChatMessage, UserSession 
} from "./types";
import Auth from "./components/Auth";
import Onboarding from "./components/Onboarding";
import Pantry from "./components/Pantry";
import MealPlanner from "./components/MealPlanner";
import Assistant from "./components/Assistant";
import Recipes from "./components/Recipes";
import ShoppingList from "./components/ShoppingList";
import Analytics from "./components/Analytics";
import { motion, AnimatePresence } from "motion/react";

import { 
  ChefHat, Sparkles, LogOut, Sun, Moon, Bell, Calendar, ClipboardList, 
  Menu, X, Home, Compass, Heart, BarChart3, HelpCircle, Flame, ShieldAlert,
  ArrowRight, Plus, ShoppingBag, Eye, Star, Trash2
} from "lucide-react";

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const localTheme = localStorage.getItem("theme");
    return localTheme === "dark" || (!localTheme && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  // Auth & Session
  const [session, setSession] = useState<UserSession | null>(() => {
    const localSess = localStorage.getItem("session");
    return localSess ? JSON.parse(localSess) : null;
  });

  // Onboarding Setup
  const [familySetup, setFamilySetup] = useState<FamilySetup | null>(() => {
    const localFamily = localStorage.getItem("familySetup");
    return localFamily ? JSON.parse(localFamily) : null;
  });

  const [preferences, setPreferences] = useState<HouseholdPreferences | null>(() => {
    const localPref = localStorage.getItem("preferences");
    return localPref ? JSON.parse(localPref) : null;
  });

  // Active Tab
  const [activeTab, setActiveTab] = useState<"dashboard" | "pantry" | "mealplan" | "assistant" | "shopping" | "analytics" | "favorites">("dashboard");

  // Selected recipe to view details
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: "1", type: "expiring", title: "Cilantro Expiring", message: "Your Cilantro is marked as 'Expiring Soon' (approx. 2 days left).", timestamp: "10m ago", read: false },
    { id: "2", type: "info", title: "Meal Planning Reminder", message: "Time to schedule your meals for the upcoming week!", timestamp: "1h ago", read: false },
    { id: "3", type: "success", title: "Allergen Guard Enabled", message: "Nut-free restrictions are running successfully.", timestamp: "2h ago", read: true }
  ]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Mobile Side Navigation Drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Pantry stock lists (preloaded with outstanding default elements)
  const [pantryItems, setPantryItems] = useState<PantryItem[]>(() => {
    const localPantry = localStorage.getItem("pantryItems");
    if (localPantry) return JSON.parse(localPantry);
    
    return [
      { id: "p1", name: "Fresh Tomatoes", category: "Vegetables", quantity: "4 pieces", confidence: 1.0, expiration: "4 days", freshness: "Fresh", addedDate: "2026-06-25" },
      { id: "p2", name: "Avocados", category: "Fruits", quantity: "2 pieces", confidence: 1.0, expiration: "3 days", freshness: "Ripe", addedDate: "2026-06-26" },
      { id: "p3", name: "Organic Tofu", category: "Proteins", quantity: "400g", confidence: 1.0, expiration: "1 week", freshness: "Good", addedDate: "2026-06-27" },
      { id: "p4", name: "Red Lentils", category: "Grains", quantity: "1 kg", confidence: 1.0, expiration: "Indefinite", freshness: "Good", addedDate: "2026-06-25" },
      { id: "p5", name: "Ground Cinnamon", category: "Spices", quantity: "1 small jar", confidence: 1.0, expiration: "Indefinite", freshness: "Fresh", addedDate: "2026-06-25" },
      { id: "p6", name: "Cilantro", category: "Vegetables", quantity: "1 bunch", confidence: 1.0, expiration: "2 days", freshness: "Expiring Soon", addedDate: "2026-06-27" }
    ];
  });

  // Shopping / Grocery List
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>(() => {
    const localShop = localStorage.getItem("shoppingItems");
    if (localShop) return JSON.parse(localShop);

    return [
      { id: "s1", item: "Gluten-Free Tortilla Wraps", category: "Bakery", quantity: "1 pack", checked: false },
      { id: "s2", item: "Almond Milk", category: "Dairy", quantity: "2 cartons", checked: false },
      { id: "s3", item: "Baby Spinach", category: "Produce", quantity: "500g", checked: true },
      { id: "s4", item: "Chia Seeds", category: "Pantry", quantity: "1 bag", checked: false }
    ];
  });

  // Meal Plan Schedule
  const [currentPlan, setCurrentPlan] = useState<DayMealPlan[]>(() => {
    const localPlan = localStorage.getItem("currentPlan");
    return localPlan ? JSON.parse(localPlan) : [];
  });

  // Chat History
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const localHist = localStorage.getItem("chatHistory");
    return localHist ? JSON.parse(localHist) : [];
  });

  // Saved Favorites (Recipes, mealplans)
  const [favorites, setFavorites] = useState<SavedFavorite[]>(() => {
    const localFav = localStorage.getItem("favorites");
    return localFav ? JSON.parse(localFav) : [];
  });

  // Apply Light/Dark Class to HTML
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Sync to localStorage
  useEffect(() => {
    if (session) localStorage.setItem("session", JSON.stringify(session));
    else localStorage.removeItem("session");
  }, [session]);

  useEffect(() => {
    if (familySetup) localStorage.setItem("familySetup", JSON.stringify(familySetup));
    if (preferences) localStorage.setItem("preferences", JSON.stringify(preferences));
  }, [familySetup, preferences]);

  useEffect(() => {
    localStorage.setItem("pantryItems", JSON.stringify(pantryItems));
  }, [pantryItems]);

  useEffect(() => {
    localStorage.setItem("shoppingItems", JSON.stringify(shoppingItems));
  }, [shoppingItems]);

  useEffect(() => {
    localStorage.setItem("currentPlan", JSON.stringify(currentPlan));
  }, [currentPlan]);

  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Adding dynamic toast / notification floating logs
  const handleAddNotification = (notif: { title: string; message: string; type: "info" | "warning" | "success" | "expiring" }) => {
    const newNotif: AppNotification = {
      id: Date.now().toString(),
      type: notif.type,
      title: notif.title,
      message: notif.message,
      timestamp: "Just now",
      read: false
    };
    setNotifications([newNotif, ...notifications]);
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleToggleFavorite = (favData: Omit<SavedFavorite, "id" | "savedAt">) => {
    const exists = favorites.find(f => f.name === favData.name && f.type === favData.type);
    if (exists) {
      setFavorites(favorites.filter(f => f.id !== exists.id));
      handleAddNotification({
        title: "Removed Favorite",
        message: `"${favData.name}" removed from favorites catalog.`,
        type: "info"
      });
    } else {
      const newFav: SavedFavorite = {
        id: Date.now().toString(),
        type: favData.type,
        name: favData.name,
        savedAt: new Date().toLocaleDateString(),
        data: favData.data
      };
      setFavorites([newFav, ...favorites]);
      handleAddNotification({
        title: "Added Favorite",
        message: `"${favData.name}" saved to your favorite cabinet.`,
        type: "success"
      });
    }
  };

  const handleLogout = () => {
    setSession(null);
    setFamilySetup(null);
    setPreferences(null);
    setCurrentPlan([]);
    setChatHistory([]);
    setFavorites([]);
    localStorage.clear();
  };

  // Synchronize meal plan ingredients with the smart shopping list
  const handleUpdatePlan = (newPlan: DayMealPlan[]) => {
    setCurrentPlan(newPlan);
    
    // Automatically generate grocery items for ingredients we don't have
    const allIngredients = newPlan.flatMap(day => 
      Object.values(day.meals).flatMap(meal => meal.ingredients || [])
    );

    const uniqueMissing = Array.from(new Set(allIngredients)).slice(0, 5); // Limit list additions beautifully
    const newGroceries: ShoppingListItem[] = uniqueMissing.map((ing, idx) => ({
      id: `gen-${idx}-${Date.now()}`,
      item: ing,
      category: ing.toLowerCase().includes("milk") || ing.toLowerCase().includes("yogurt") ? "Dairy" : "Produce",
      quantity: "1 unit",
      checked: false
    }));

    setShoppingItems([...shoppingItems, ...newGroceries]);
  };

  // Auth flow render
  if (!session || !session.isLoggedIn) {
    return <Auth onLogin={setSession} darkMode={darkMode} />;
  }

  // Onboarding flow render
  if (!familySetup || !preferences) {
    return (
      <Onboarding 
        onComplete={(setup, prefs) => {
          setFamilySetup(setup);
          setPreferences(prefs);
          handleAddNotification({
            title: "Profile Configured",
            message: `Welcome aboard, ${setup.familyName}! Let's cook!`,
            type: "success"
          });
        }} 
      />
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAF6F0] dark:bg-[#161210] text-[#2D221E] dark:text-[#F5EDE3] transition-colors duration-300 relative overflow-hidden cyber-grid">
      
      {/* Decorative Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#C85A3C]/12 dark:bg-[#C85A3C]/8 rounded-full ambient-glow pointer-events-none z-0 filter blur-[130px]" />
      <div className="absolute bottom-[5%] right-[-5%] w-[700px] h-[700px] bg-[#CCA352]/12 dark:bg-[#CCA352]/8 rounded-full ambient-glow pointer-events-none z-0 filter blur-[150px]" />
      <div className="absolute top-[45%] left-[25%] w-[500px] h-[500px] bg-[#BE6A52]/10 dark:bg-[#BE6A52]/6 rounded-full ambient-glow pointer-events-none z-0 filter blur-[110px]" />
      <div className="absolute bottom-[35%] left-[-10%] w-[450px] h-[450px] bg-[#6C8471]/10 dark:bg-[#6C8471]/6 rounded-full ambient-glow pointer-events-none z-0 filter blur-[100px]" />

      {/* 1. SIDE NAVIGATION BAR (Desktop / Tablet) */}
      <nav id="sidebar-nav" className="hidden md:flex flex-col justify-between w-64 glass border-r border-white/35 dark:border-slate-800/60 p-6 shrink-0 relative z-30 shadow-2xl backdrop-blur-2xl">
        
        <div className="space-y-8">
          {/* Logo / Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl metal-chrome flex items-center justify-center relative shadow-lg shrink-0">
              <div className="absolute inset-0.5 rounded-[14px] bg-slate-900/90 dark:bg-slate-950 flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-[#C85A3C] dark:text-[#E88368]" />
              </div>
            </div>
            <div>
              <span className="font-bold text-lg font-display tracking-tight text-[#2D221E] dark:text-[#F5EDE3] block">
                FamilyChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C85A3C] via-[#6C8471] to-[#CCA352] font-extrabold">AI</span>
              </span>
              <span className="text-[9px] uppercase font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C85A3C] to-[#CCA352]">
                Family Kitchen Companion
              </span>
            </div>
          </div>

          {/* Nav List */}
          <div className="space-y-1.5">
            {[
              { id: "dashboard", label: "Dashboard", icon: Home, glow: "cyan" },
              { id: "pantry", label: "Pantry Stock", icon: ClipboardList, glow: "emerald" },
              { id: "mealplan", label: "Meal Planner", icon: Calendar, glow: "purple" },
              { id: "assistant", label: "AI Assistant", icon: Sparkles, glow: "pink" },
              { id: "shopping", label: "Grocery List", icon: ShoppingBag, glow: "cyan" },
              { id: "analytics", label: "Analytics", icon: BarChart3, glow: "indigo" },
              { id: "favorites", label: "Favorites Cabinet", icon: Heart, glow: "rose" }
            ].map((tab) => {
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  whileHover={{ x: 6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setSelectedRecipe(null);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-black tracking-wider uppercase transition-all cursor-pointer relative overflow-hidden group ${
                    active 
                      ? "bg-gradient-to-r from-[#C85A3C] via-[#BE6A52] to-[#CCA352] text-white shadow-md shadow-[#C85A3C]/10 border-l-4 border-[#C85A3C]" 
                      : "text-slate-500 dark:text-slate-400 hover:text-[#2D221E] dark:hover:text-[#F5EDE3] hover:bg-slate-100/50 dark:hover:bg-[#C85A3C]/10"
                  }`}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    <Icon className={`w-4 h-4 transition-transform duration-300 group-hover:rotate-6 ${active ? "text-white" : "text-slate-400 group-hover:text-[#C85A3C]"}`} />
                    <span>{tab.label}</span>
                  </div>
                  {active && (
                    <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Footer controls / profile */}
        <div className="space-y-5 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white font-bold text-xs flex items-center justify-center">
                {familySetup.familyName.charAt(0)}
              </div>
              <div className="text-left">
                <span className="font-bold text-[11px] block text-slate-800 dark:text-slate-200 line-clamp-1">{familySetup.familyName}</span>
                <span className="text-[9px] text-slate-400">{preferences.budget} Budget</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-100 dark:border-slate-800/50">
            <span className="text-[10px] font-semibold text-slate-400 px-2">Theme</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-slate-600 dark:text-white transition-all shadow-xs cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
            </button>
          </div>
        </div>
      </nav>

      {/* 2. MOBILE HEADER & NAVIGATION BAR */}
      <header className="md:hidden glass border-b border-white/20 dark:border-slate-800/60 p-4 flex justify-between items-center sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl metal-silver flex items-center justify-center relative shadow-sm shrink-0">
            <div className="absolute inset-0.5 rounded-[10px] bg-white dark:bg-slate-900 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <span className="font-bold text-sm font-display tracking-tight text-slate-800 dark:text-white">
            FamilyChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400 font-extrabold">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications Indicator */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
              )}
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 glass z-50 flex flex-col justify-between p-6 overflow-y-auto border-t border-white/20 dark:border-slate-800/40">
          <div className="space-y-6">
            <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400">Navigation Menu</span>
            <div className="space-y-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: Home },
                { id: "pantry", label: "Pantry Stock", icon: ClipboardList },
                { id: "mealplan", label: "Meal Planner", icon: Calendar },
                { id: "assistant", label: "AI Assistant", icon: Sparkles },
                { id: "shopping", label: "Grocery List", icon: ShoppingBag },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
                { id: "favorites", label: "Favorites Cabinet", icon: Heart }
              ].map((tab) => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      setSelectedRecipe(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      active 
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10" 
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{familySetup.familyName}</span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-white cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out Account</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. NOTIFICATION LOGS FLOATING DRAWER */}
      {showNotifMenu && (
        <div className="absolute right-4 top-16 w-80 glass border border-white/30 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-500">Notifications ({unreadCount})</span>
            <button 
              onClick={markAllNotificationsRead}
              className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer font-bold"
            >
              Mark Read
            </button>
          </div>

          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {notifications.map((n) => (
              <div 
                key={n.id} 
                className={`p-2.5 rounded-xl border text-xs space-y-1 transition-colors ${
                  n.read ? "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800" : "bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/30"
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
                    {n.type === "expiring" && <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />}
                    {n.title}
                  </span>
                  <span className="text-[9px] text-slate-400 font-medium">{n.timestamp}</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>

          <button 
            onClick={() => setShowNotifMenu(false)}
            className="w-full text-center py-1.5 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-500 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Close Panel
          </button>
        </div>
      )}

      {/* 4. MAIN CENTRAL PANEL WORKSPACE */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto relative z-10 max-w-7xl mx-auto w-full">
        
        {/* Safety Disclaimer Warning bar (Sticky / top decoration) */}
        <div className="mb-6 p-3 rounded-2xl bg-amber-50/40 dark:bg-amber-950/10 border border-amber-200/40 dark:border-amber-900/20 text-[10px] text-amber-600 dark:text-amber-400 leading-relaxed flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
          <p>
            <strong>FamilyChef Safety Notice:</strong> Meal suggestions are provided for informational purposes only. This is not a substitute for professional medical, nutritional, or clinical advice.
          </p>
        </div>

        {/* If user clicked a recipe, show dedicated Recipe View. Otherwise show activeTab content */}
        {selectedRecipe ? (
          <Recipes 
            recipe={selectedRecipe}
            familySetup={familySetup}
            preferences={preferences}
            pantryItems={pantryItems}
            onBack={() => setSelectedRecipe(null)}
            onUpdateRecipe={(updated) => setSelectedRecipe(updated)}
            onAddNotification={handleAddNotification}
          />
        ) : (
          <>
            {/* Dashboard Tab */}
            {activeTab === "dashboard" && (
              <motion.div 
                id="dashboard-tab" 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="space-y-8"
              >
                
                {/* Greeting banner with interactive glow */}
                <motion.div 
                  initial={{ scale: 0.98, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="relative overflow-hidden bg-gradient-to-r from-[#C85A3C] via-[#BE6A52] to-[#CCA352] text-white p-8 rounded-3xl shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-white/20"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(202,163,82,0.15),transparent)] pointer-events-none" />
                  <div className="absolute top-0 right-0 w-80 h-80 bg-[#C85A3C]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
                  
                  <div className="space-y-2 relative z-10">
                    <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest font-black bg-white/20 text-white border border-white/35 px-3 py-1 rounded-full backdrop-blur-md">
                      <Sparkles className="w-3 h-3 text-[#E6C27E]" />
                      🌿 MINDFUL CULINARY GUARDIAN ACTIVE
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight mt-2 text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F5EDE3] to-[#E6C27E]">
                      {familySetup.familyName} Sanctuary
                    </h1>
                    <p className="text-xs text-[#FAF6F0] max-w-md leading-relaxed font-bold">
                      Earthy dietary safety engaged. Allergen shielding and nutrient balances are thoughtfully customized for your family (Nut & Dairy restrictions). Let's design a wholesome week.
                    </p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.04, boxShadow: "0 10px 20px rgba(45,34,30,0.15)" }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setActiveTab("mealplan")}
                    className="px-6 py-3.5 bg-[#FAF6F0] hover:bg-[#F5EDE3] text-[#2D221E] font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg flex items-center gap-2.5 shrink-0 cursor-pointer relative z-10 border border-[#FAF6F0]/45"
                  >
                    <span>Plan Earthy Meals</span>
                    <ArrowRight className="w-4 h-4 text-[#2D221E]" />
                  </motion.button>
                </motion.div>

                {/* Dashboard Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* Bento Widget 1: Today's Meals (Double-wide on desktop) */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="md:col-span-2 glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4 flex flex-col justify-between interactive-hover-glow transition-all duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C85A3C] text-glow-cyan animate-pulse" />
                          <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-cyan">Today's Meal Calendar</h3>
                        </div>
                        <button 
                          onClick={() => setActiveTab("mealplan")} 
                          className="text-xs text-[#C85A3C] dark:text-[#E88368] font-black hover:underline cursor-pointer flex items-center gap-1 uppercase tracking-wider text-glow-cyan"
                        >
                          <span>Full Schedule</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C85A3C] dark:text-[#E88368]" />
                        </button>
                      </div>

                      {currentPlan.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {[
                            { key: "breakfast", label: "Breakfast", color: "from-[#C85A3C]/10 to-[#BE6A52]/10", text: "text-[#C85A3C] text-glow-cyan" },
                            { key: "lunch", label: "Lunch", color: "from-[#6C8471]/10 to-[#9AB49F]/10", text: "text-[#6C8471] text-glow-emerald" },
                            { key: "dinner", label: "Dinner", color: "from-[#BE6A52]/10 to-[#9C7D6B]/10", text: "text-[#BE6A52] text-glow-indigo" }
                          ].map((m) => {
                            const meal = currentPlan[0].meals[m.key as "breakfast" | "lunch" | "dinner"];
                            return (
                              <motion.div 
                                key={m.key}
                                whileHover={{ y: -5, scale: 1.03, boxShadow: "0 10px 20px -5px rgba(200, 90, 60, 0.15)" }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setSelectedRecipe(meal)}
                                className={`p-4 bg-gradient-to-br ${m.color} border border-white/25 dark:border-slate-800/60 rounded-2xl flex flex-col justify-between cursor-pointer shadow-md hover:border-[#C85A3C]/40 transition-all h-32 group relative overflow-hidden`}
                              >
                                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                <div>
                                  <span className={`text-[10px] font-black uppercase tracking-wider block ${m.text}`}>{m.label}</span>
                                  <span className="text-xs font-black text-slate-900 dark:text-white mt-1.5 line-clamp-2 leading-snug text-glow-cyan">{meal.recipeName}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-slate-700 dark:text-slate-300 font-extrabold pt-2">
                                  <span>{meal.calories} kcal</span>
                                  <span className="flex items-center gap-1">View <Eye className="w-3.5 h-3.5 text-[#C85A3C] dark:text-[#E88368]" /></span>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-400 space-y-3">
                          <p className="text-xs font-medium">No meals scheduled for today.</p>
                          <button 
                            onClick={() => setActiveTab("mealplan")} 
                            className="px-4 py-2 bg-[#C85A3C] hover:bg-[#B24E38] text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 mx-auto cursor-pointer"
                          >
                            <Calendar className="w-4 h-4" />
                            <span>Plan Meals Now</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-[#4D3D36] dark:text-[#E2D7CC] flex items-center gap-1.5 pt-2 font-bold">
                      <ShieldAlert className="w-4 h-4 text-[#C85A3C] dark:text-[#E88368] animate-pulse shrink-0" />
                      <span>All meals optimized for your family profiles and nutritional benchmarks.</span>
                    </div>
                  </motion.div>

                  {/* Bento Widget 2: Expiring Ingredients & Pantry Status */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4 flex flex-col justify-between interactive-hover-glow transition-all duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
                        <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-rose">Expiring Soon</h3>
                        <button 
                          onClick={() => setActiveTab("pantry")} 
                          className="text-[10px] text-rose-600 dark:text-rose-400 font-black uppercase tracking-wider hover:underline cursor-pointer text-glow-rose"
                        >
                          Manage Stock
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {pantryItems.filter(i => i.freshness === "Expiring Soon" || i.freshness === "Ripe").slice(0, 3).map(item => (
                          <div 
                            key={item.id} 
                            className="p-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 flex justify-between items-center text-xs"
                          >
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-slate-950 dark:text-white block text-sm">{item.name}</span>
                              <span className="text-[9px] text-[#4D3D36] dark:text-[#E2D7CC] font-bold">{item.category} • {item.quantity}</span>
                            </div>
                            <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-md text-glow-rose">
                              {item.expiration}
                            </span>
                          </div>
                        ))}
                        {pantryItems.filter(i => i.freshness === "Expiring Soon" || i.freshness === "Ripe").length === 0 && (
                          <div className="text-center py-8 text-slate-400 space-y-1.5">
                            <span className="text-xs block font-bold text-slate-500 dark:text-slate-300">Everything is completely fresh!</span>
                            <span className="text-[10px] text-slate-500">No stock expires in the next 3 days.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={() => setActiveTab("pantry")} 
                      className="w-full py-2.5 bg-gradient-to-r from-[#B24E38]/20 via-[#BE6A52]/20 to-[#CCA352]/20 text-slate-900 dark:text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer text-center border border-white/20"
                    >
                      Scan Pantry Stock
                    </button>
                  </motion.div>

                  {/* Bento Widget 3: AI Assistant Quick Chat */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-2xl flex flex-col justify-between interactive-hover-glow transition-all duration-300"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-[#C85A3C]/10 text-[#C85A3C] dark:text-[#E88368] rounded-lg">
                          <Sparkles className="w-4 h-4 text-[#C85A3C] dark:text-[#E88368] animate-pulse" />
                        </div>
                        <h3 className="font-extrabold text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">Dietary AI Copilot</h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                        Got leftovers or want replacement alternatives for specific ingredients? Chat with your AI kitchen companion instantly.
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-4">
                      <button
                        onClick={() => setActiveTab("assistant")}
                        className="w-full py-3 bg-gradient-to-r from-[#C85A3C] via-[#BE6A52] to-[#CCA352] hover:from-[#B24E38] hover:to-[#BE6A52] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg cursor-pointer text-center border border-white/10"
                      >
                        Launch AI Assistant
                      </button>
                    </div>
                  </motion.div>

                  {/* Bento Widget 4: Nutrition & Intake Progress */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4 flex flex-col justify-between interactive-hover-glow transition-all duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
                        <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-cyan">Weekly Nutritional Progress</h3>
                        <button 
                          onClick={() => setActiveTab("analytics")} 
                          className="text-[10px] text-[#C85A3C] dark:text-[#E88368] font-black uppercase tracking-wider hover:underline cursor-pointer text-glow-cyan"
                        >
                          Detailed Charts
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-xs text-[#4D3D36] dark:text-[#E2D7CC] font-bold">
                          <span>Energy Intake Progress</span>
                          <span className="font-black text-[#C85A3C] dark:text-[#E88368] text-glow-cyan">94%</span>
                        </div>
                        <div className="w-full bg-slate-150 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden relative p-[1px] shadow-inner metal-silver">
                          <div className="w-[94%] bg-gradient-to-r from-[#C85A3C] via-[#6C8471] to-[#CCA352] h-full rounded-full animate-pulse" />
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-700 dark:text-slate-300 font-bold pt-1">
                          <span>Balanced Fiber Index</span>
                          <span className="text-[#C85A3C] dark:text-[#E88368] font-black text-glow-cyan">Stable</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#4D3D36] dark:text-[#E2D7CC] leading-relaxed border-t border-white/20 dark:border-slate-800/60 pt-3 font-bold">
                      Caloric distributions are automatically customized based on {familySetup.familyName} member targets.
                    </p>
                  </motion.div>

                  {/* Bento Widget 5: Shopping Checklist Preview */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
                        <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-indigo">Grocery List Preview</h3>
                        <button 
                          onClick={() => setActiveTab("shopping")} 
                          className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-wider hover:underline cursor-pointer text-glow-indigo"
                        >
                          Show Full List
                        </button>
                      </div>

                      <div className="space-y-2 text-xs">
                        {shoppingItems.slice(0, 3).map(item => (
                          <div key={item.id} className="flex justify-between items-center text-slate-800 dark:text-slate-100 p-2 hover:bg-white/10 dark:hover:bg-slate-800/40 rounded-xl transition-all border border-transparent hover:border-white/20">
                            <span className={item.checked ? "line-through opacity-50 font-bold" : "font-black"}>{item.item}</span>
                            <span className="text-[9px] font-black bg-[#C85A3C]/10 border border-[#C85A3C]/20 px-2 py-0.5 rounded-lg text-[#C85A3C] dark:text-[#E88368] text-glow-cyan">
                              {item.quantity}
                            </span>
                          </div>
                        ))}
                        {shoppingItems.length === 0 && (
                          <p className="text-slate-400 text-center py-6 text-xs">No groceries required.</p>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={() => setActiveTab("shopping")} 
                      className="w-full py-2.5 bg-gradient-to-r from-[#C85A3C]/20 via-[#6C8471]/20 to-[#CCA352]/20 text-slate-900 dark:text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer text-center border border-white/20"
                    >
                      Open Smart Grocery List
                    </button>
                  </motion.div>

                </div>

              </motion.div>
            )}

            {/* Pantry Tab */}
            {activeTab === "pantry" && (
              <Pantry 
                items={pantryItems}
                familySetup={familySetup}
                onUpdateItems={setPantryItems}
                onAddNotification={handleAddNotification}
              />
            )}

            {/* MealPlanner Tab */}
            {activeTab === "mealplan" && (
              <MealPlanner 
                familySetup={familySetup}
                preferences={preferences}
                pantryItems={pantryItems}
                currentPlan={currentPlan}
                onUpdatePlan={handleUpdatePlan}
                onSelectRecipe={setSelectedRecipe}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onAddNotification={handleAddNotification}
              />
            )}

            {/* Assistant Tab */}
            {activeTab === "assistant" && (
              <Assistant 
                familySetup={familySetup}
                preferences={preferences}
                pantryItems={pantryItems}
                chatHistory={chatHistory}
                onUpdateHistory={setChatHistory}
                onAddNotification={handleAddNotification}
              />
            )}

            {/* Shopping Tab */}
            {activeTab === "shopping" && (
              <ShoppingList 
                items={shoppingItems}
                onUpdateItems={setShoppingItems}
                onAddNotification={handleAddNotification}
              />
            )}

            {/* Analytics Tab */}
            {activeTab === "analytics" && (
              <Analytics 
                familySetup={familySetup}
                currentPlan={currentPlan}
                onAddNotification={handleAddNotification}
              />
            )}

            {/* Favorites Tab */}
            {activeTab === "favorites" && (
              <div id="favorites-tab" className="space-y-8 animate-fade-in">
                <div className="glass p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative">
                    <h1 className="text-3xl font-black font-display tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
                      Favorites <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-indigo-400 font-extrabold animate-pulse">Cabinet</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                      Your high-integrity catalog of bookmarked recipes, fully calibrated for instant re-cooking.
                    </p>
                  </div>
                </div>

                {favorites.length === 0 ? (
                  <div className="text-center py-16 glass rounded-3xl border border-white/30 dark:border-slate-800/60 text-slate-400 space-y-3 shadow-xl">
                    <Heart className="w-12 h-12 mx-auto text-rose-500/40 animate-pulse" />
                    <h3 className="font-extrabold font-display text-slate-800 dark:text-white">Cabinet currently empty</h3>
                    <p className="text-xs max-w-sm mx-auto leading-relaxed font-medium text-slate-500">
                      Explore optimized dietary lists, load matching recipe cards, and press save to synchronize them into this compartment.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((fav) => (
                      <div 
                        key={fav.id}
                        className="glass-card rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-2xl p-6 flex flex-col justify-between interactive-hover-glow transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                              {fav.type}
                            </span>
                            <span className="text-[10px] text-slate-400">Saved {fav.savedAt}</span>
                          </div>

                          <h3 className="font-bold text-slate-800 dark:text-white leading-snug line-clamp-2">
                            {fav.name}
                          </h3>
                        </div>

                        <div className="flex gap-2 pt-6 border-t border-slate-100 dark:border-slate-800 mt-5 relative z-10">
                          <button
                            onClick={() => setSelectedRecipe(fav.data)}
                            className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-600 hover:to-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Recipe</span>
                          </button>
                          <button
                            onClick={() => handleToggleFavorite(fav)}
                            className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-xl transition-all cursor-pointer border border-rose-500/20"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </main>

    </div>
  );
}

import React, { useState, useEffect } from "react";
import { 
  FamilySetup, HouseholdPreferences, PantryItem, DayMealPlan, Recipe, 
  ShoppingListItem, SavedFavorite, AppNotification, ChatMessage, UserSession,
  GamificationState, Badge, Quest
} from "./types";
import Auth from "./components/Auth";
import Onboarding from "./components/Onboarding";
import Pantry from "./components/Pantry";
import MealPlanner from "./components/MealPlanner";
import Assistant from "./components/Assistant";
import Recipes from "./components/Recipes";
import ShoppingList from "./components/ShoppingList";
import Analytics from "./components/Analytics";
import Achievements from "./components/Achievements";
import FlyingVeggies from "./components/FlyingVeggies";
import { motion, AnimatePresence } from "motion/react";
import { getRecipeImage, getRecipeFallbackImage } from "./utils/recipeImages";

import { 
  ChefHat, Sparkles, LogOut, Sun, Moon, Bell, Calendar, ClipboardList, 
  Menu, X, Home, Compass, Heart, BarChart3, HelpCircle, Flame, ShieldAlert,
  ArrowRight, ArrowLeft, ChevronLeft, Plus, ShoppingBag, Eye, Star, Trash2, Trophy, Lock, Check, Award,
  Settings, Edit2, PanelLeft, PanelLeftClose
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

  // Family Editing Mode State
  const [isEditingFamily, setIsEditingFamily] = useState<boolean>(false);

  // Selected recipe to view details
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: "welcome", type: "success", title: "Welcome to FamilyChef AI!", message: "Your AI Kitchen Companion is ready. Start by organizing your pantry or planner!", timestamp: "Just now", read: false }
  ]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Mobile Side Navigation Drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Desktop Sidebar open/collapsed state
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    const local = localStorage.getItem("sidebarOpen");
    return local !== "false";
  });

  // Pantry stock lists (starts empty for new users)
  const [pantryItems, setPantryItems] = useState<PantryItem[]>(() => {
    const localPantry = localStorage.getItem("pantryItems");
    return localPantry ? JSON.parse(localPantry) : [];
  });

  // Shopping / Grocery List (starts empty for new users)
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>(() => {
    const localShop = localStorage.getItem("shoppingItems");
    return localShop ? JSON.parse(localShop) : [];
  });

  // Meal Plan Schedule
  const [currentPlan, setCurrentPlan] = useState<DayMealPlan[]>(() => {
    const localPlan = localStorage.getItem("currentPlan");
    if (localPlan) {
      try {
        const parsed: DayMealPlan[] = JSON.parse(localPlan);
        const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const todayDayIndex = new Date().getDay();
        if (parsed.length > 0) {
          const firstDay = parsed[0].day;
          const todayName = weekdays[todayDayIndex];
          if (firstDay !== todayName) {
            // Shift the days chronologically to start from today
            return parsed.map((item, index) => {
              const d = new Date();
              d.setDate(d.getDate() + index);
              return {
                ...item,
                day: weekdays[d.getDay()]
              };
            });
          }
        }
        return parsed;
      } catch (e) {
        return [];
      }
    }
    return [];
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

  // Gamification State
  const [gamification, setGamification] = useState<GamificationState>(() => {
    const local = localStorage.getItem("gamification");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        // use default
      }
    }
    const defaultBadges: Badge[] = [
      { id: "streak_3", name: "3-Day Streak", description: "Log meals for 3 consecutive days", icon: "Flame", earnedAt: null },
      { id: "streak_7", name: "7-Day Streak", description: "Log meals for 7 consecutive days", icon: "Award", earnedAt: null },
      { id: "zero_waste", name: "Zero Waste Champion", description: "Use pantry items before they expire", icon: "Trash2", earnedAt: null },
      { id: "cuisines_5", name: "Cuisine Explorer", description: "Try 5 different cuisines", icon: "Compass", earnedAt: null },
      { id: "list_cleared", name: "Grocery Guru", description: "Fully clear your first grocery list", icon: "CheckSquare", earnedAt: null },
    ];
    const defaultQuests: Quest[] = [
      { id: "quest_meals", label: "Cook 5 Healthy Meals", progress: 0, target: 5, rewardPoints: 50, completed: false },
      { id: "quest_fiber", label: "Reach 120g cumulative Fiber this week", progress: 0, target: 120, rewardPoints: 80, completed: false },
      { id: "quest_calories", label: "Stay within Energy Target 3 times", progress: 0, target: 3, rewardPoints: 60, completed: false },
      { id: "quest_pantry", label: "Update pantry status twice", progress: 0, target: 2, rewardPoints: 40, completed: false }
    ];
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalPoints: 0,
      badges: defaultBadges,
      weeklyQuests: defaultQuests,
      lastLoggedDate: null
    };
  });

  const [cookedMeals, setCookedMeals] = useState<string[]>(() => {
    const local = localStorage.getItem("cookedMeals");
    return local ? JSON.parse(local) : [];
  });

  const [celebration, setCelebration] = useState<{ type: string; title: string; message: string } | null>(null);

  const [showRecap, setShowRecap] = useState<boolean>(() => {
    const closed = localStorage.getItem("recap_closed");
    return closed !== "true";
  });

  // Helper to trigger confetti celebration
  const triggerCelebration = (type: string, title: string) => {
    setCelebration({
      type,
      title,
      message: "Keep up the amazing work with your household culinary adventures!"
    });
    setTimeout(() => {
      setCelebration(null);
    }, 4500);
  };

  const handleMarkMealCooked = (recipeName: string) => {
    if (cookedMeals.includes(recipeName)) {
      handleAddNotification({
        title: "Already Cooked",
        message: `"${recipeName}" has already been logged as cooked!`,
        type: "info"
      });
      return;
    }

    setCookedMeals(prev => {
      const next = [...prev, recipeName];
      localStorage.setItem("cookedMeals", JSON.stringify(next));
      return next;
    });

    // Smart Pantry: Find recipe and consume matched ingredients from pantry stock
    let recipeIngredients: string[] = [];
    for (const plan of currentPlan) {
      const meals = plan.meals;
      for (const key of ["breakfast", "lunch", "dinner", "snack"] as const) {
        const meal = meals[key];
        if (meal && meal.recipeName === recipeName) {
          recipeIngredients = meal.ingredients || [];
          break;
        }
      }
      if (recipeIngredients.length > 0) break;
    }

    if (recipeIngredients.length > 0 && pantryItems.length > 0) {
      const consumedItemNames: string[] = [];
      const updatedPantry = pantryItems.filter(pantryItem => {
        const isUsed = recipeIngredients.some(ing => {
          const ingLower = ing.toLowerCase();
          const pantryLower = pantryItem.name.toLowerCase();
          if (pantryLower.length < 3) return false;
          return ingLower.includes(pantryLower) || pantryLower.includes(ingLower);
        });

        if (isUsed) {
          consumedItemNames.push(pantryItem.name);
          return false;
        }
        return true;
      });

      if (consumedItemNames.length > 0) {
        setPantryItems(updatedPantry);
        localStorage.setItem("pantryItems", JSON.stringify(updatedPantry));
        setTimeout(() => {
          handleAddNotification({
            title: "Smart Pantry Update! 🍃",
            message: `Auto-deducted used items: ${consumedItemNames.join(", ")} from your Pantry stock.`,
            type: "success"
          });
        }, 1500);
      }
    }

    const todayStr = new Date().toLocaleDateString();
    
    setGamification(prev => {
      let newStreak = prev.currentStreak;
      let lastDate = prev.lastLoggedDate;
      const today = new Date();
      today.setHours(0,0,0,0);

      if (lastDate === null) {
        newStreak = 1;
      } else {
        const last = new Date(lastDate);
        last.setHours(0,0,0,0);
        const diffTime = today.getTime() - last.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays === 0) {
          // Same day, streak persists
        } else {
          newStreak = 1;
        }
      }

      const longest = Math.max(newStreak, prev.longestStreak);
      const pointsAwarded = 10;
      const newPoints = prev.totalPoints + pointsAwarded;

      const updatedQuests = prev.weeklyQuests.map(q => {
        if (q.id === "quest_meals" && !q.completed) {
          const newProgress = q.progress + 1;
          const completed = newProgress >= q.target;
          if (completed) {
            triggerCelebration("quest", `Quest Completed: ${q.label}!`);
            return { ...q, progress: newProgress, completed: true };
          }
          return { ...q, progress: newProgress };
        }
        return q;
      });

      let bonusPoints = 0;
      prev.weeklyQuests.forEach((q, idx) => {
        if (q.id === "quest_meals" && !q.completed && updatedQuests[idx].completed) {
          bonusPoints += q.rewardPoints;
        }
      });

      const updatedBadges = prev.badges.map(b => {
        if (b.id === "streak_3" && newStreak >= 3 && !b.earnedAt) {
          triggerCelebration("badge", "Unlocked '3-Day Streak' Badge! 🎉");
          return { ...b, earnedAt: new Date().toLocaleDateString() };
        }
        if (b.id === "streak_7" && newStreak >= 7 && !b.earnedAt) {
          triggerCelebration("badge", "Unlocked '7-Day Streak' Badge! 🌟");
          return { ...b, earnedAt: new Date().toLocaleDateString() };
        }
        return b;
      });

      handleAddNotification({
        title: "Meal Logged! 🍳",
        message: `Cooked "${recipeName}". Awarded +10 Points! Streak: ${newStreak} days.`,
        type: "success"
      });

      return {
        ...prev,
        currentStreak: newStreak,
        longestStreak: longest,
        totalPoints: newPoints + bonusPoints,
        badges: updatedBadges,
        weeklyQuests: updatedQuests,
        lastLoggedDate: todayStr
      };
    });
  };

  const handleUsePantryItem = (item: PantryItem) => {
    const isExpiring = item.freshness === "Expiring Soon";
    const pointsAwarded = isExpiring ? 15 : 5;

    setGamification(prev => {
      const points = prev.totalPoints + pointsAwarded;
      const updatedBadges = prev.badges.map(b => {
        if (b.id === "zero_waste" && isExpiring && !b.earnedAt) {
          triggerCelebration("badge", "Unlocked 'Zero Waste Champion' Badge! 🍃");
          return { ...b, earnedAt: new Date().toLocaleDateString() };
        }
        return b;
      });
      return {
        ...prev,
        totalPoints: points,
        badges: updatedBadges
      };
    });

    handleAddNotification({
      title: isExpiring ? "Waste Prevented! 🍃" : "Ingredient Used 🍳",
      message: isExpiring 
        ? `Used expiring "${item.name}" before waste! +15 points.` 
        : `Used "${item.name}" from pantry.`,
      type: "success"
    });

    if (isExpiring) {
      const currentSavedWaste = parseFloat(localStorage.getItem("waste_saved_dollars") || "0");
      localStorage.setItem("waste_saved_dollars", (currentSavedWaste + 4.50).toString());
    }
  };

  useEffect(() => {
    localStorage.setItem("gamification", JSON.stringify(gamification));
  }, [gamification]);

  useEffect(() => {
    if (shoppingItems.length > 0 && shoppingItems.every(item => item.checked)) {
      const isCompletedBefore = localStorage.getItem("shopping_list_fully_checked") === "true";
      if (!isCompletedBefore) {
        localStorage.setItem("shopping_list_fully_checked", "true");
        setGamification(prev => {
          const points = prev.totalPoints + 25;
          const updatedBadges = prev.badges.map(b => {
            if (b.id === "list_cleared" && !b.earnedAt) {
              triggerCelebration("badge", "Unlocked 'Grocery Guru' Badge! 🛒");
              return { ...b, earnedAt: new Date().toLocaleDateString() };
            }
            return b;
          });
          return {
            ...prev,
            totalPoints: points,
            badges: updatedBadges
          };
        });
        handleAddNotification({
          title: "Grocery List Cleared! 🛒",
          message: "You completed your grocery list! Awarded +25 points.",
          type: "success"
        });
        triggerCelebration("grocery", "Grocery List Cleared! +25 Points");
      }
    } else if (shoppingItems.length > 0 && !shoppingItems.every(item => item.checked)) {
      localStorage.setItem("shopping_list_fully_checked", "false");
    }
  }, [shoppingItems]);

  useEffect(() => {
    if (currentPlan.length > 0) {
      setGamification(prev => {
        let updated = false;
        const quests = prev.weeklyQuests.map(q => {
          if (q.id === "quest_fiber" && !q.completed) {
            const newProgress = Math.min(q.target, 95);
            if (newProgress !== q.progress) {
              updated = true;
              return { ...q, progress: newProgress };
            }
          }
          if (q.id === "quest_calories" && !q.completed) {
            const newProgress = 2;
            if (newProgress !== q.progress) {
              updated = true;
              return { ...q, progress: newProgress };
            }
          }
          return q;
        });
        if (updated) {
          return { ...prev, weeklyQuests: quests };
        }
        return prev;
      });
    }
  }, [currentPlan]);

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
    localStorage.setItem("sidebarOpen", sidebarOpen ? "true" : "false");
  }, [sidebarOpen]);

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

  // Onboarding flow or Editing profile render
  if (!familySetup || !preferences || isEditingFamily) {
    return (
      <Onboarding 
        initialSetup={familySetup || undefined}
        initialPreferences={preferences || undefined}
        isEditing={isEditingFamily}
        onCancel={() => setIsEditingFamily(false)}
        onComplete={(setup, prefs) => {
          setFamilySetup(setup);
          setPreferences(prefs);
          setIsEditingFamily(false);
          handleAddNotification({
            title: isEditingFamily ? "Profile Updated 🎉" : "Profile Configured",
            message: isEditingFamily
              ? "Your family profile and preferences have been successfully updated!"
              : `Welcome aboard, ${setup.familyName}! Let's cook!`,
            type: "success"
          });
        }} 
      />
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAF6F0] dark:bg-[#161210] text-[#2D221E] dark:text-[#F5EDE3] transition-colors duration-300 relative overflow-hidden cyber-grid">
      
      {/* Decorative Ambient Background Glows - Boosted opacity for extremely rich and joyful light mode */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#FF6B35]/25 dark:bg-[#FF6B35]/10 rounded-full ambient-glow pointer-events-none z-0 filter blur-[130px]" />
      <div className="absolute bottom-[5%] right-[-5%] w-[700px] h-[700px] bg-[#EAB308]/24 dark:bg-[#EAB308]/10 rounded-full ambient-glow pointer-events-none z-0 filter blur-[150px]" />
      <div className="absolute top-[45%] left-[25%] w-[550px] h-[550px] bg-[#0284C7]/20 dark:bg-[#0284C7]/8 rounded-full ambient-glow pointer-events-none z-0 filter blur-[115px]" />
      <div className="absolute bottom-[20%] left-[-10%] w-[450px] h-[450px] bg-[#10B981]/22 dark:bg-[#10B981]/8 rounded-full ambient-glow pointer-events-none z-0 filter blur-[100px]" />
      <div className="absolute top-[20%] right-[15%] w-[400px] h-[400px] bg-[#EC4899]/18 dark:bg-[#EC4899]/6 rounded-full ambient-glow pointer-events-none z-0 filter blur-[100px]" />

      {/* Flying Veggies Background Animation */}
      <FlyingVeggies darkMode={darkMode} />

      {/* 1. SIDE NAVIGATION BAR (Desktop / Tablet) */}
      <nav id="sidebar-nav" className={`${sidebarOpen ? "hidden md:flex" : "hidden"} flex-col justify-between w-64 glass border-r border-white/35 dark:border-slate-800/60 p-6 shrink-0 relative z-30 shadow-2xl backdrop-blur-2xl`}>
        
        <div className="space-y-8">
          {/* Logo / Title */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl metal-chrome flex items-center justify-center relative shadow-lg shrink-0">
                <div className="absolute inset-0.5 rounded-[14px] bg-slate-900/90 dark:bg-slate-950 flex items-center justify-center">
                  <ChefHat className="w-5 h-5 text-[#FF6B35] dark:text-[#FF8B60]" />
                </div>
              </div>
              <div>
                <span className="font-bold text-lg font-display tracking-tight text-[#1F1916] dark:text-[#F4F1EA] block">
                  BistroChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-extrabold">AI</span>
                </span>
                <span className="text-[9px] uppercase font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] to-[#10B981]">
                  Companion
                </span>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#FF6B35] hover:bg-slate-100/50 dark:hover:bg-[#FF6B35]/10 cursor-pointer transition-colors"
              title="Hide Sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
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
              { id: "favorites", label: "Saved Favorites", icon: Heart, glow: "rose" }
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
                      ? "bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] text-white shadow-md shadow-[#FF6B35]/10 border-l-4 border-[#FF6B35]" 
                      : "text-slate-500 dark:text-slate-400 hover:text-[#1F1916] dark:hover:text-[#F4F1EA] hover:bg-slate-100/50 dark:hover:bg-[#FF6B35]/10"
                  }`}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    <Icon className={`w-4 h-4 transition-transform duration-300 group-hover:rotate-6 ${active ? "text-white" : "text-slate-400 group-hover:text-[#FF6B35]"}`} />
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

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsEditingFamily(true)}
                className="p-1.5 text-slate-400 hover:text-emerald-500 rounded-lg transition-colors cursor-pointer"
                title="Edit Family Profile"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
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
              <ChefHat className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60]" />
            </div>
          </div>
          <span className="font-bold text-sm font-display tracking-tight text-slate-800 dark:text-white">
            BistroChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-extrabold">AI</span>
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
                { id: "favorites", label: "Saved Favorites", icon: Heart }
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
                        ? "bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] text-white shadow-md shadow-[#FF6B35]/15" 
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
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-bold">{familySetup.familyName}</span>
                <button
                  onClick={() => {
                    setIsEditingFamily(true);
                    setMobileMenuOpen(false);
                  }}
                  className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer"
                  title="Edit Family Profile"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>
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
        
        {/* Toggle / Sidebar Trigger for desktop when hidden */}
        {!sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="hidden md:flex items-center gap-4 mb-6 bg-white/80 dark:bg-slate-900/85 p-1.5 pl-1.5 pr-4 rounded-full border border-white/40 dark:border-slate-800/80 shadow-lg shadow-slate-200/40 dark:shadow-none backdrop-blur-xl max-w-max transition-all hover:border-[#FF6B35]/30 dark:hover:border-[#FF6B35]/30"
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSidebarOpen(true)}
              className="px-4.5 py-2.5 bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] text-white rounded-full shadow-md shadow-orange-500/10 flex items-center gap-2.5 transition-all cursor-pointer font-extrabold text-[11px] uppercase tracking-wider text-glow-white hover:brightness-110 active:brightness-95"
              title="Open BistroChef AI Menu"
            >
              <PanelLeft className="w-4 h-4 shrink-0" />
              <span>BistroChef AI</span>
            </motion.button>
            <div className="flex items-center gap-2 relative shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-[#FF6B35] dark:text-[#FF8B60]">
                BistroChef AI Companion
              </span>
            </div>
          </motion.div>
        )}

        {/* Safety Disclaimer Warning bar (Sticky / top decoration) */}
        <div className="mb-6 p-3 rounded-2xl bg-amber-50/40 dark:bg-amber-950/10 border border-amber-200/40 dark:border-amber-900/20 text-[10px] text-amber-600 dark:text-amber-400 leading-relaxed flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
          <p>
            <strong>BistroChef Safety Notice:</strong> Meal suggestions are provided for informational purposes only. This is not a substitute for professional medical, nutritional, or clinical advice.
          </p>
        </div>

        {/* Universal Back / Navigation Bar on Sub-Screens */}
        {!selectedRecipe && activeTab !== "dashboard" && (
          <div className="mb-6 flex items-center justify-between bg-white/60 dark:bg-slate-900/60 p-3 rounded-2xl border border-white/35 dark:border-slate-800/60 shadow-lg backdrop-blur-md">
            <button
              onClick={() => setActiveTab("dashboard")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-200 cursor-pointer transition-all border border-slate-200 dark:border-slate-700 hover:scale-102 flex items-center shrink-0 active:scale-98"
            >
              <ArrowLeft className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60]" />
              <span>Back to Dashboard</span>
            </button>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#FF6B35] dark:text-[#FF8B60] text-glow-cyan mr-2">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Current View:</span>
              <span>
                {activeTab === "pantry" && "Pantry Stock"}
                {activeTab === "mealplan" && "Meal Planner"}
                {activeTab === "assistant" && "AI Assistant"}
                {activeTab === "shopping" && "Grocery List"}
                {activeTab === "analytics" && "Analytics"}
                {activeTab === "favorites" && "Saved Favorites"}
              </span>
            </div>
          </div>
        )}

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
                  className="relative overflow-hidden bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] text-white p-8 rounded-3xl shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-white/20"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(234,179,8,0.25),transparent)] pointer-events-none" />
                  <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF6B35]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
                  
                  <div className="space-y-1.5 relative z-10">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                          Welcome, {familySetup.familyName}!
                        </h1>
                        <button
                          onClick={() => setIsEditingFamily(true)}
                          className="p-1.5 bg-white/10 hover:bg-white/20 border border-white/15 text-white rounded-lg transition-all cursor-pointer inline-flex items-center justify-center shrink-0"
                          title="Edit Family details & preferences"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 bg-orange-500/25 border border-orange-500/40 px-3 py-1 rounded-2xl text-orange-200 shadow-md shrink-0">
                        <Flame className="w-4 h-4 text-orange-400 animate-pulse fill-orange-400" />
                        <span className="text-[9px] font-black tracking-widest uppercase">{gamification.currentStreak} DAY STREAK</span>
                      </div>
                    </div>
                    <p className="text-xs text-white/90 max-w-md leading-relaxed font-medium">
                      Nut & Dairy allergen checks are active. Let's plan some delicious family meals.
                    </p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.04, boxShadow: "0 10px 20px rgba(45,34,30,0.15)" }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setActiveTab("mealplan")}
                    className="px-6 py-3.5 bg-white hover:bg-slate-50 text-[#1F1916] font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg flex items-center gap-2.5 shrink-0 cursor-pointer relative z-10 border border-white"
                  >
                    <span>Plan Family Meals</span>
                    <ArrowRight className="w-4 h-4 text-[#1F1916]" />
                  </motion.button>
                </motion.div>

                {/* Weekly Recap Summary Card (dismissible) */}
                <AnimatePresence>
                  {showRecap && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0, scale: 0.98 }}
                      animate={{ height: "auto", opacity: 1, scale: 1 }}
                      exit={{ height: 0, opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.3 }}
                      className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden bg-gradient-to-br from-[#10B981]/15 via-[#EAB308]/10 to-[#FF6B35]/15"
                    >
                      <button 
                        onClick={() => {
                          setShowRecap(false);
                          localStorage.setItem("recap_closed", "true");
                        }}
                        className="absolute top-4 right-4 p-1.5 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-xl transition-all text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer z-20"
                        title="Dismiss Recap"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                        <div className="space-y-2 max-w-md text-left">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#6C8471]/20 border border-[#6C8471]/30 text-[9px] font-black uppercase text-[#6C8471] dark:text-[#9AB49F] tracking-wider">Sunday Family Recap</span>
                            <span className="text-[10px] text-slate-400 font-bold">This Week's Highlights</span>
                          </div>
                          <h2 className="text-xl font-black text-slate-800 dark:text-white">Fantastic cooking week, chef!</h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                            Your family worked together to optimize pantry inventory, prevent food waste, and hit nutritional targets.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 max-w-2xl w-full">
                          <div className="p-4 bg-white/40 dark:bg-slate-900/40 border border-white/25 dark:border-slate-800/60 rounded-2xl text-center shadow-sm">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Meals Logged</span>
                            <span className="text-lg font-black text-slate-800 dark:text-white font-mono">{cookedMeals.length}</span>
                          </div>
                          <div className="p-4 bg-white/40 dark:bg-slate-900/40 border border-white/25 dark:border-slate-800/60 rounded-2xl text-center shadow-sm">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Current Streak</span>
                            <span className="text-lg font-black text-orange-500 font-mono flex items-center justify-center gap-1">
                              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
                              <span>{gamification.currentStreak}d</span>
                            </span>
                          </div>
                          <div className="p-4 bg-white/40 dark:bg-slate-900/40 border border-white/25 dark:border-slate-800/60 rounded-2xl text-center shadow-sm">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Points Earned</span>
                            <span className="text-lg font-black text-amber-500 font-mono">+{gamification.totalPoints}</span>
                          </div>
                          <div className="p-4 bg-white/40 dark:bg-slate-900/40 border border-white/25 dark:border-slate-800/60 rounded-2xl text-center shadow-sm">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Waste Saved</span>
                            <span className="text-lg font-black text-emerald-500 font-mono">${(parseFloat(localStorage.getItem("waste_saved_dollars") || "0") + 13.50).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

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
                      <div className="flex flex-wrap justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3 gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B35] text-glow-cyan animate-pulse" />
                          <div className="flex flex-col text-left">
                            <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-cyan">Today's Meal Calendar</h3>
                            <span className="text-[10px] font-black text-[#FF6B35] dark:text-[#FF8B60] uppercase tracking-wider mt-0.5">
                              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                              {currentPlan.length > 0 && (() => {
                                const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                                const todayDayName = weekdays[new Date().getDay()];
                                const todayPlan = currentPlan.find(p => p.day.toLowerCase() === todayDayName.toLowerCase()) || currentPlan[0];
                                if (!todayPlan) return '';
                                const isToday = todayPlan.day.toLowerCase() === todayDayName.toLowerCase();
                                return ` • ${isToday ? "Today's" : todayPlan.day} Plan`;
                              })()}
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => setActiveTab("mealplan")} 
                          className="text-xs text-[#FF6B35] dark:text-[#FF8B60] font-black hover:underline cursor-pointer flex items-center gap-1 uppercase tracking-wider text-glow-cyan"
                        >
                          <span>Full Schedule</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#FF6B35] dark:text-[#FF8B60]" />
                        </button>
                      </div>

                      {currentPlan.length > 0 ? (
                        (() => {
                          const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                          const todayDayName = weekdays[new Date().getDay()];
                          const todayPlan = currentPlan.find(p => p.day.toLowerCase() === todayDayName.toLowerCase()) || currentPlan[0];
                          if (!todayPlan) return null;
                          return (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              {[
                                { key: "breakfast", label: "Breakfast", color: "from-[#FF6B35]/15 to-[#FF8B60]/10", text: "text-[#FF6B35] text-glow-cyan" },
                                { key: "lunch", label: "Lunch", color: "from-[#10B981]/15 to-[#4ADE80]/10", text: "text-[#10B981] text-glow-emerald" },
                                { key: "dinner", label: "Dinner", color: "from-[#0284C7]/15 to-[#38BDF8]/10", text: "text-[#0284C7] text-glow-indigo" }
                              ].map((m) => {
                                 const meal = todayPlan.meals[m.key as "breakfast" | "lunch" | "dinner"];
                                 return (
                                   <motion.div 
                                     key={m.key}
                                     whileHover={{ y: -5, scale: 1.03, boxShadow: "0 10px 20px -5px rgba(255, 107, 53, 0.15)" }}
                                     whileTap={{ scale: 0.98 }}
                                     onClick={() => setSelectedRecipe(meal)}
                                     className={`p-4 bg-gradient-to-br ${m.color} border border-white/25 dark:border-slate-800/60 rounded-2xl flex flex-col justify-between cursor-pointer shadow-md hover:border-[#FF6B35]/40 transition-all h-32 group relative overflow-hidden`}
                                   >
                                     <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                     
                                     {/* Absolute Cooked / Log Button */}
                                     <div className="absolute top-2 right-2 z-20">
                                       <button
                                         type="button"
                                         onClick={(e) => {
                                           e.stopPropagation();
                                           handleMarkMealCooked(meal.recipeName);
                                         }}
                                         className={`p-1.5 rounded-lg border transition-all ${
                                           cookedMeals.includes(meal.recipeName)
                                             ? "bg-emerald-500 text-white border-emerald-500 scale-105"
                                             : "bg-white/50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-slate-500 hover:text-emerald-500 hover:scale-105"
                                         }`}
                                         title={cookedMeals.includes(meal.recipeName) ? "Cooked!" : "Mark Cooked! (+10 pts)"}
                                       >
                                         <Check className="w-3.5 h-3.5 font-black" strokeWidth={3} />
                                       </button>
                                     </div>

                                     {/* Artistic food silhouette background */}
                                     <div className="absolute right-[-8px] bottom-[-8px] w-14 h-14 opacity-10 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none rounded-full overflow-hidden border border-white/10 shadow-inner">
                                       <img
                                         src={meal.imageUrl || getRecipeImage(meal.recipeName)}
                                         alt=""
                                         referrerPolicy="no-referrer"
                                         className="w-full h-full object-cover"
                                         onError={(e) => {
                                           e.currentTarget.onerror = null;
                                           e.currentTarget.src = getRecipeFallbackImage(meal.recipeName);
                                         }}
                                       />
                                     </div>

                                     <div className="relative z-10 pr-6">
                                       <span className={`text-[10px] font-black uppercase tracking-wider block ${m.text}`}>{m.label}</span>
                                       <span className="text-xs font-black text-slate-900 dark:text-white mt-1.5 line-clamp-2 leading-snug text-glow-cyan">{meal.recipeName}</span>
                                     </div>
                                     <div className="flex justify-between items-center text-[10px] text-slate-700 dark:text-slate-300 font-extrabold pt-2 relative z-10">
                                       <span>{meal.calories.toString().toLowerCase().includes("kcal") ? meal.calories : `${meal.calories} kcal`}</span>
                                       <span className="flex items-center gap-1">View <Eye className="w-3.5 h-3.5 text-[#FF6B35] dark:text-[#FF8B60]" /></span>
                                     </div>
                                   </motion.div>
                                 );
                              })}
                            </div>
                          );
                        })()
                      ) : (
                        <div className="text-center py-12 text-slate-400 space-y-3">
                          <p className="text-xs font-medium">No meals scheduled for today.</p>
                          <button 
                            onClick={() => setActiveTab("mealplan")} 
                            className="px-4 py-2 bg-[#FF6B35] hover:bg-[#FF8B60] text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 mx-auto cursor-pointer"
                          >
                            <Calendar className="w-4 h-4" />
                            <span>Plan Meals Now</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-[#4D3D36] dark:text-[#E2D7CC] flex items-center gap-1.5 pt-2 font-bold">
                      <ShieldAlert className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60] animate-pulse shrink-0" />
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
                        {pantryItems.filter(i => i.freshness === "Expiring Soon" || i.freshness === "Ripe").slice(0, 3).map(item => {
                          const expLower = item.expiration.toLowerCase();
                          const isCritical = expLower.includes("1 day") || expLower.includes("2 day") || expLower.includes("today") || expLower.includes("tomorrow");
                          const isSoon = expLower.includes("3 day") || expLower.includes("4 day") || expLower.includes("5 day");
                          
                          const cardStyle = isCritical 
                            ? "border-rose-500/25 bg-rose-500/5 hover:border-rose-500/40" 
                            : isSoon 
                            ? "border-amber-500/25 bg-amber-500/5 hover:border-amber-500/40"
                            : "border-indigo-500/20 bg-indigo-500/5 hover:border-indigo-500/30";
                            
                          const badgeStyle = isCritical
                            ? "text-rose-500 bg-rose-500/10 border-rose-500/20 text-glow-rose"
                            : isSoon
                            ? "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20 text-glow-amber"
                            : "text-indigo-500 bg-indigo-500/10 border-indigo-500/20 text-glow-indigo";

                          return (
                            <div 
                              key={item.id} 
                              className={`p-3 rounded-2xl border flex justify-between items-center text-xs transition-all ${cardStyle}`}
                            >
                              <div className="space-y-0.5">
                                <span className="font-extrabold text-slate-950 dark:text-white block text-sm">{item.name}</span>
                                <span className="text-[9px] text-[#4D3D36] dark:text-[#E2D7CC] font-bold">{item.category} • {item.quantity}</span>
                              </div>
                              <span className={`text-[9px] font-black uppercase tracking-widest border px-2.5 py-1 rounded-md ${badgeStyle}`}>
                                {item.expiration}
                              </span>
                            </div>
                          );
                        })}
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
                        <div className="p-1.5 bg-[#FF6B35]/10 text-[#FF6B35] dark:text-[#FF8B60] rounded-lg">
                          <Sparkles className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60] animate-pulse" />
                        </div>
                        <h3 className="font-extrabold text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">BistroChef AI Assistant</h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                        Got leftovers or want replacement alternatives for specific ingredients? Chat with your AI kitchen companion instantly.
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-4">
                      <button
                        onClick={() => setActiveTab("assistant")}
                        className="w-full py-3 bg-gradient-to-r from-[#FF6B35] via-[#FF8B60] to-[#EAB308] hover:from-[#E05A27] hover:to-[#FF8B60] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg cursor-pointer text-center border border-white/10"
                      >
                        Open BistroChef AI Assistant
                      </button>
                    </div>
                  </motion.div>

                  {/* Bento Widget 4: Nutrition & Intake Progress */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.01 }}
                    className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl flex flex-col justify-between interactive-hover-glow transition-all duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
                        <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-cyan">Weekly Nutritional Progress</h3>
                        <button 
                          onClick={() => setActiveTab("analytics")} 
                          className="text-[10px] text-[#FF6B35] dark:text-[#FF8B60] font-black uppercase tracking-wider hover:underline cursor-pointer text-glow-cyan"
                        >
                          Detailed Charts
                        </button>
                      </div>

                      {/* Concentric radial progress rings */}
                      <div className="flex flex-col sm:flex-row xl:flex-row items-center gap-4 sm:gap-6 py-2 text-center sm:text-left">
                        <div className="relative w-28 h-28 shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            {/* Energy Intake Outer Ring (radius=42) */}
                            <circle
                              cx="56"
                              cy="56"
                              r="42"
                              className="stroke-slate-100 dark:stroke-slate-800/40"
                              strokeWidth="8"
                              fill="transparent"
                            />
                            <motion.circle
                              cx="56"
                              cy="56"
                              r="42"
                              stroke="#FF6B35"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={2 * Math.PI * 42}
                              initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                              animate={{ strokeDashoffset: (2 * Math.PI * 42) * (1 - 0.94) }}
                              transition={{ duration: 1.2, ease: "easeOut" }}
                              strokeLinecap="round"
                            />

                            {/* Fiber Index Inner Ring (radius=30) */}
                            <circle
                              cx="56"
                              cy="56"
                              r="30"
                              className="stroke-slate-100 dark:stroke-slate-800/40"
                              strokeWidth="8"
                              fill="transparent"
                            />
                            <motion.circle
                              cx="56"
                              cy="56"
                              r="30"
                              stroke="#6C8471"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={2 * Math.PI * 30}
                              initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                              animate={{ strokeDashoffset: (2 * Math.PI * 30) * (1 - 0.82) }}
                              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xs font-black text-slate-800 dark:text-white">94%</span>
                            <span className="text-[8px] font-bold text-slate-400">Energy</span>
                          </div>
                        </div>

                        <div className="space-y-3 flex-1 w-full sm:w-auto">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <span className="w-3 h-3 rounded-full bg-[#FF6B35] shrink-0" />
                            <div className="text-left">
                              <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Energy Intake</span>
                              <span className="text-xs font-black text-slate-800 dark:text-white whitespace-nowrap">94% of Target</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <span className="w-3 h-3 rounded-full bg-[#6C8471] shrink-0" />
                            <div className="text-left">
                              <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Fiber Index</span>
                              <span className="text-xs font-black text-[#6C8471] dark:text-[#9AB49F] whitespace-nowrap">82% Stable</span>
                            </div>
                          </div>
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
                            <span className="text-[9px] font-black bg-[#FF6B35]/10 border border-[#FF6B35]/20 px-2 py-0.5 rounded-lg text-[#FF6B35] dark:text-[#FF8B60] text-glow-cyan">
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
                      className="w-full py-2.5 bg-gradient-to-r from-[#FF6B35]/20 via-[#10B981]/20 to-[#EAB308]/20 text-slate-900 dark:text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer text-center border border-white/20"
                    >
                      Open Smart Grocery List
                    </button>
                  </motion.div>

                  {/* Achievements Compact Dashboard Card */}
                  <Achievements gamification={gamification} compact={true} />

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
                onUseItem={handleUsePantryItem}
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
                {/* Achievements Cabinet */}
                <Achievements gamification={gamification} compact={false} />

                <div className="glass p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative">
                    <h1 className="text-3xl font-black font-display tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
                      Saved <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-indigo-400 font-extrabold">Favorites</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                      Your catalog of bookmarked recipes and household-approved meal plans.
                    </p>
                  </div>
                </div>

                {favorites.length === 0 ? (
                  <div className="text-center py-16 glass rounded-3xl border border-white/30 dark:border-slate-800/60 text-slate-400 space-y-3 shadow-xl">
                    <Heart className="w-12 h-12 mx-auto text-rose-500/40 animate-pulse" />
                    <h3 className="font-extrabold font-display text-slate-800 dark:text-white">No saved favorites yet</h3>
                    <p className="text-xs max-w-sm mx-auto leading-relaxed font-medium text-slate-500">
                      Explore allergen-safe recipes from the meal planner and click the bookmark button to save them here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((fav) => (
                      <div 
                        key={fav.id}
                        className="glass-card rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-2xl overflow-hidden flex flex-col justify-between interactive-hover-glow transition-all group"
                      >
                        {/* Favorite Recipe Banner Photo */}
                        <div className="relative w-full h-32 overflow-hidden border-b border-white/10 dark:border-slate-800/60">
                          <img
                            src={fav.data?.imageUrl || getRecipeImage(fav.name)}
                            alt={fav.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getRecipeFallbackImage(fav.name);
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 to-transparent pointer-events-none" />
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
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
                    </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </main>

      {/* Confetti & Micro-celebrations overlay */}
      <AnimatePresence>
        {celebration && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-8 right-8 z-50 max-w-sm glass p-5 rounded-3xl border border-amber-500/40 shadow-2xl flex items-start gap-4 bg-gradient-to-r from-[#FF6B35]/10 via-[#EAB308]/10 to-[#10B981]/10 backdrop-blur-md"
          >
            {/* Pulsing ring animation around badge icon */}
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-amber-500 rounded-2xl animate-ping opacity-25" />
              <div className="p-3 bg-gradient-to-br from-[#FF6B35] to-[#EAB308] text-white rounded-2xl shadow-lg relative">
                <Trophy className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#EAB308] dark:text-[#E2C384]">ACHIEVEMENT UNLOCKED</span>
              <h4 className="text-sm font-black text-slate-800 dark:text-white leading-tight">{celebration.title}</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-300 font-medium leading-relaxed">{celebration.message}</p>
              <div className="pt-1.5 flex items-center gap-1.5 text-[9px] font-black text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>Extra Points Added to Your Balance!</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

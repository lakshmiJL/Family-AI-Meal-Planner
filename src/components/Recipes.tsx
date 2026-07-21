import React, { useState, useEffect, useRef } from "react";
import { Recipe, FamilySetup, HouseholdPreferences, PantryItem } from "../types";
import { getRecipeImage, getRecipeFallbackImage } from "../utils/recipeImages";
import { 
  Clock, Flame, DollarSign, Award, ChevronLeft, Printer, RefreshCw, 
  Sparkles, Check, CheckSquare, Coffee, Share2, HelpCircle,
  Timer, Play, Pause, RotateCcw, Volume2, VolumeX, AlertTriangle, ArrowRightLeft
} from "lucide-react";

const ALLERGEN_SUBSTITUTES: Record<string, { replacement: string; caloriesDiff: string; note: string }> = {
  "milk": { replacement: "Coconut Milk or Oat Milk", caloriesDiff: "-20 kcal", note: "Provides a rich, creamy dairy-free base." },
  "cream": { replacement: "Coconut Cream or Cashew Puree", caloriesDiff: "-15 kcal", note: "Delivers similar velvet thickness." },
  "butter": { replacement: "Coconut Oil or Extra Virgin Olive Oil", caloriesDiff: "+0 kcal", note: "Heart-healthy mono fats." },
  "paneer": { replacement: "Extra-Firm Organic Tofu", caloriesDiff: "-40 kcal", note: "Adds plant protein, lower sat fats." },
  "chicken": { replacement: "Tofu or Chickpeas", caloriesDiff: "-80 kcal", note: "Excellent high-fiber vegan option." },
  "cheese": { replacement: "Nutritional Yeast or Vegan Cheese", caloriesDiff: "-30 kcal", note: "Savory cheesy note with B-vitamins." },
  "yogurt": { replacement: "Coconut Yogurt or Almond Yogurt", caloriesDiff: "-10 kcal", note: "Probiotic active non-dairy replacement." },
  "peanut": { replacement: "Sunflower Seed Butter or Pumpkin Seeds", caloriesDiff: "-5 kcal", note: "Nut-free alternative with similar rich fat." },
  "cashew": { replacement: "Roasted Sunflower Seeds or Oats", caloriesDiff: "-25 kcal", note: "Provides thickening power without tree-nut risks." },
  "wheat": { replacement: "Gluten-Free Flour blend or Almond flour", caloriesDiff: "-10 kcal", note: "Light and digestible alternative." }
};

// Fallback measurement mapper to dynamically provide realistic quantities/measurements for ingredients
const getFallbackMeasurement = (name: string): { quantity: string, unit: string } => {
  const lower = name.toLowerCase();
  
  if (lower.includes("oat") || lower.includes("quinoa") || lower.includes("rice") || lower.includes("lentil") || lower.includes("chickpea") || lower.includes("bean")) {
    return { quantity: "1", unit: "cup" };
  }
  if (lower.includes("milk") || lower.includes("water") || lower.includes("broth") || lower.includes("sauce") || lower.includes("puree") || lower.includes("juice") || lower.includes("cream")) {
    return { quantity: "1", unit: "cup" };
  }
  if (lower.includes("spinach") || lower.includes("lettuce") || lower.includes("greens") || lower.includes("kale") || lower.includes("floret") || lower.includes("broccoli") || lower.includes("berry") || lower.includes("blueberry") || lower.includes("strawberry") || lower.includes("raspberry")) {
    return { quantity: "1", unit: "cup" };
  }
  if (lower.includes("avocado") || lower.includes("banana") || lower.includes("apple") || lower.includes("mango") || lower.includes("lemon") || lower.includes("lime") || lower.includes("eggplant") || lower.includes("zucchini") || lower.includes("pepper")) {
    return { quantity: "1", unit: "piece" };
  }
  if (lower.includes("bread") || lower.includes("toast") || lower.includes("slice") || lower.includes("lasagna sheet")) {
    return { quantity: "2", unit: "slices" };
  }
  if (lower.includes("egg") && !lower.includes("eggplant")) {
    return { quantity: "2", unit: "pieces" };
  }
  if (lower.includes("butter") || lower.includes("oil") || lower.includes("tahini") || lower.includes("honey") || lower.includes("syrup") || lower.includes("paste") || lower.includes("yogurt")) {
    return { quantity: "1", unit: "tbsp" };
  }
  if (lower.includes("salt") || lower.includes("pepper") || lower.includes("cinnamon") || lower.includes("nutmeg") || lower.includes("powder") || lower.includes("extract") || lower.includes("seed") || lower.includes("thyme") || lower.includes("garlic") || lower.includes("ginger") || lower.includes("dill")) {
    return { quantity: "1", unit: "tsp" };
  }
  if (lower.includes("steak") || lower.includes("fillet") || lower.includes("breast") || lower.includes("salmon") || lower.includes("chicken") || lower.includes("cod") || lower.includes("tofu") || lower.includes("paneer")) {
    return { quantity: "150", unit: "g" };
  }
  if (lower.includes("feta") || lower.includes("ricotta") || lower.includes("mozzarella") || lower.includes("cheese")) {
    return { quantity: "50", unit: "g" };
  }
  if (lower.includes("nut") || lower.includes("almond") || lower.includes("walnut") || lower.includes("cashew")) {
    return { quantity: "1", unit: "handful" };
  }
  
  return { quantity: "1", unit: "portion" };
};

// Parses ingredient string into quantity, unit, and name parts
const parseIngredient = (ing: string) => {
  const lower = ing.toLowerCase();
  // Match leading numbers (including decimals, fractions like 1/2, or vulgar fractions)
  const regex = /^([\d\/\.\s\-½⅓¼¾]+)\s*(grams?|g|kg|ml|l|oz|lbs?|cups?|tbsps?|tsps?|pieces?|cloves?|can|box|package|carton|bunch|clamshell|tub|slices?|g)?\s+(.*)$/i;
  const match = ing.match(regex);
  
  if (match) {
    return {
      quantity: match[1].trim(),
      unit: match[2] ? match[2].trim() : "",
      name: match[3].trim()
    };
  }
  
  const fallback = getFallbackMeasurement(ing);
  return {
    quantity: fallback.quantity,
    unit: fallback.unit,
    name: ing
  };
};

// Formats scaled decimals and common culinary fractions beautifully
const formatScaledValue = (val: number): string => {
  if (val <= 0) return "";
  const eps = 0.05;
  if (Math.abs(val - 0.25) < eps) return "¼";
  if (Math.abs(val - 0.33) < eps) return "⅓";
  if (Math.abs(val - 0.5) < eps) return "½";
  if (Math.abs(val - 0.75) < eps) return "¾";
  
  if (val % 1 === 0) return val.toString();
  return val.toFixed(1).replace(/\.0$/, "");
};

// Computes the scaled quantity string
const getScaledQuantityStr = (quantity: string, unit: string, factor: number): string => {
  if (!quantity) return "";
  
  let baseNum = 0;
  if (quantity.includes("½")) baseNum = 0.5;
  else if (quantity.includes("⅓")) baseNum = 0.33;
  else if (quantity.includes("¼")) baseNum = 0.25;
  else if (quantity.includes("¾")) baseNum = 0.75;
  else if (quantity.includes("/")) {
    const parts = quantity.split("/");
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den)) baseNum = num / den;
    }
  } else {
    baseNum = parseFloat(quantity);
  }
  
  if (isNaN(baseNum) || baseNum <= 0) return `${quantity} ${unit}`.trim();
  
  const scaled = baseNum * factor;
  return `${formatScaledValue(scaled)} ${unit}`.trim();
};

// Maps an ingredient name to its primary macronutrient category
const mapIngredientToMacro = (name: string) => {
  const lower = name.toLowerCase();
  
  if (
    lower.includes("chicken") || lower.includes("tofu") || lower.includes("fish") || 
    lower.includes("beef") || lower.includes("salmon") || lower.includes("tuna") || 
    lower.includes("paneer") || lower.includes("shrimp") || lower.includes("pork") || 
    lower.includes("steak") || lower.includes("lentil") || lower.includes("egg") || 
    lower.includes("turkey") || lower.includes("protein") || lower.includes("whey") ||
    lower.includes("chickpea") || lower.includes("bean") || lower.includes("meat") ||
    lower.includes("lamb")
  ) {
    return {
      macro: "Protein",
      color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/20",
      contribution: "Primary protein source"
    };
  } else if (
    lower.includes("oat") || lower.includes("quinoa") || lower.includes("rice") || 
    lower.includes("bread") || lower.includes("sourdough") || lower.includes("banana") || 
    lower.includes("potato") || lower.includes("sweet potato") || lower.includes("yam") ||
    lower.includes("honey") || lower.includes("maple") || lower.includes("syrup") || 
    lower.includes("apple") || lower.includes("berry") || lower.includes("flour") || 
    lower.includes("pasta") || lower.includes("spaghetti") || lower.includes("tortilla") || 
    lower.includes("corn") || lower.includes("granola") || lower.includes("couscous")
  ) {
    return {
      macro: "Carbs",
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20",
      contribution: "Primary energy source"
    };
  } else if (
    lower.includes("oil") || lower.includes("butter") || lower.includes("ghee") || 
    lower.includes("avocado") || lower.includes("nut") || lower.includes("almond") || 
    lower.includes("cashew") || lower.includes("peanut") || lower.includes("seed") || 
    lower.includes("chia") || lower.includes("flax") || lower.includes("heavy cream") || 
    lower.includes("cheese") || lower.includes("mayo")
  ) {
    return {
      macro: "Fat",
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20",
      contribution: "Healthy lipid profile"
    };
  } else {
    return {
      macro: "Fiber",
      color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/20",
      contribution: "Vitamins, fiber & microns"
    };
  }
};

interface RecipesProps {
  recipe: Recipe;
  familySetup: FamilySetup;
  preferences: HouseholdPreferences;
  pantryItems: PantryItem[];
  onBack: () => void;
  onUpdateRecipe: (updated: Recipe) => void;
  onAddNotification: (notif: { title: string; message: string; type: "info" | "warning" | "success" | "expiring" }) => void;
}

export default function Recipes({
  recipe,
  familySetup,
  preferences,
  pantryItems,
  onBack,
  onUpdateRecipe,
  onAddNotification
}: RecipesProps) {
  const [customInstructions, setCustomInstructions] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  // Timer States
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerInitialSeconds, setTimerInitialSeconds] = useState<number>(0);
  const [timerIsRunning, setTimerIsRunning] = useState<boolean>(false);
  const [timerSoundEnabled, setTimerSoundEnabled] = useState<boolean>(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Allergen states and custom ingredient list (permits dynamic replacements)
  const [customIngredients, setCustomIngredients] = useState<string[]>(recipe.ingredients);
  const [swappedIndexes, setSwappedIndexes] = useState<Record<number, string>>({});
  
  // Dynamic portion scaling state (defaulting to recipe servings or total family member count)
  const [selectedServings, setSelectedServings] = useState<number>(
    recipe.servings || familySetup.members.length || 4
  );

  // Re-sync components if recipe changes
  useEffect(() => {
    setCustomIngredients(recipe.ingredients);
    setSwappedIndexes({});
    setSelectedServings(recipe.servings || familySetup.members.length || 4);
  }, [recipe]);

  const handleCustomizeRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInstructions.trim() || loading) return;

    setLoading(true);
    onAddNotification({
      title: "Customizing Recipe",
      message: `Gemini AI adapting "${recipe.recipeName}" to your preferences...`,
      type: "info"
    });

    try {
      const response = await fetch("/api/gemini/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeName: recipe.recipeName,
          familyProfile: familySetup,
          householdPreferences: preferences,
          availablePantry: pantryItems,
          customInstructions: customInstructions
        })
      });

      const result = await response.json();
      if (result.success && result.recipe) {
        onUpdateRecipe(result.recipe);
        setCustomInstructions("");
        setCheckedSteps([]);
        onAddNotification({
          title: "Recipe Re-styled",
          message: `Successfully adapted recipe with your instructions.`,
          type: "success"
        });
      } else {
        throw new Error(result.error || "Failed customizer request");
      }
    } catch (err: any) {
      console.error("Recipe customizer error:", err);
      // Fallback local substitution
      onAddNotification({
        title: "Mock Modification",
        message: "Applied quick ingredient substitute filter locally.",
        type: "info"
      });
      // Simulate simple customization
      const simulated: Recipe = {
        ...recipe,
        recipeName: `${recipe.recipeName} (Customized)`,
        description: `Adapted recipe incorporating: "${customInstructions}". ${recipe.description}`,
        ingredients: [
          ...recipe.ingredients.map(ing => ing.includes("milk") || ing.includes("Milk") ? `${ing} (Replace with coconut or almond milk)` : ing)
        ]
      };
      onUpdateRecipe(simulated);
      setCustomInstructions("");
    } finally {
      setLoading(false);
    }
  };

  // Synthesizes a high quality warm beep/alarm sequence
  const playTimerBeep = (isFinished: boolean = false) => {
    if (!timerSoundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (!isFinished) {
        // Simple tick
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else {
        // Complete melody chime when done
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
          gain.gain.setValueAtTime(0.04, ctx.currentTime + idx * 0.12);
          gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.2);
          osc.start(ctx.currentTime + idx * 0.12);
          osc.stop(ctx.currentTime + idx * 0.12 + 0.2);
        });
      }
    } catch (e) {
      console.log("Web Audio not supported", e);
    }
  };

  // Timer Tick Effect
  useEffect(() => {
    if (timerIsRunning && timerSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerIsRunning(false);
            playTimerBeep(true);
            onAddNotification({
              title: "⏰ Timer Finished!",
              message: `The timer for "${recipe.recipeName}" is done! Time to check your food.`,
              type: "success"
            });
            return 0;
          }
          // Optionally play a subtle tick sound every 10 seconds
          if (prev % 10 === 0) {
            playTimerBeep(false);
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timerIsRunning, timerSeconds]);

  const handleStartTimer = (seconds: number) => {
    setTimerSeconds(seconds);
    setTimerInitialSeconds(seconds);
    setTimerIsRunning(true);
    onAddNotification({
      title: "⏱️ Timer Started",
      message: `Active companion countdown set for ${Math.floor(seconds / 60)} min ${seconds % 60} sec.`,
      type: "info"
    });
  };

  const handlePauseResume = () => {
    setTimerIsRunning(!timerIsRunning);
    playTimerBeep(false);
  };

  const handleResetTimer = () => {
    setTimerIsRunning(false);
    setTimerSeconds(0);
    setTimerInitialSeconds(0);
    playTimerBeep(false);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handlePrint = () => {
    window.print();
  };

  // Allergen scanning & smart swap functions
  const getIngredientAllergen = (ing: string) => {
    const allergyList = Array.from(new Set(familySetup.members.flatMap(m => m.allergies)));
    const matchedAllergy = allergyList.find(allergy => {
      const lowerIng = ing.toLowerCase();
      const lowerAllergy = allergy.toLowerCase();
      if (lowerAllergy === "nuts" || lowerAllergy === "nut") {
        return lowerIng.includes("nut") || lowerIng.includes("almond") || lowerIng.includes("cashew") || lowerIng.includes("pistachio") || lowerIng.includes("walnut");
      }
      if (lowerAllergy === "dairy" || lowerAllergy === "milk") {
        return lowerIng.includes("milk") || lowerIng.includes("cream") || lowerIng.includes("butter") || lowerIng.includes("cheese") || lowerIng.includes("yogurt") || lowerIng.includes("paneer") || lowerIng.includes("ghee");
      }
      if (lowerAllergy === "gluten" || lowerAllergy === "wheat") {
        return lowerIng.includes("wheat") || lowerIng.includes("gluten") || lowerIng.includes("flour") || lowerIng.includes("semolina") || lowerIng.includes("maida");
      }
      return lowerIng.includes(lowerAllergy);
    });
    return matchedAllergy || null;
  };

  const findReplacement = (ing: string): { key: string; replacement: string; caloriesDiff: string; note: string } | null => {
    const lower = ing.toLowerCase();
    for (const key of Object.keys(ALLERGEN_SUBSTITUTES)) {
      if (lower.includes(key)) {
        return { key, ...ALLERGEN_SUBSTITUTES[key] };
      }
    }
    return null;
  };

  const handleSwapIngredient = (idx: number, originalIng: string) => {
    const swapData = findReplacement(originalIng);
    if (!swapData) {
      onAddNotification({
        title: "No Replacement Found",
        message: `We couldn't find a direct allergen alternative for "${originalIng}" in our database.`,
        type: "warning"
      });
      return;
    }

    const replacementItem = swapData.replacement;
    const regex = new RegExp(swapData.key, "gi");
    const newIng = originalIng.replace(regex, replacementItem);

    const updated = [...customIngredients];
    updated[idx] = newIng;
    setCustomIngredients(updated);
    setSwappedIndexes(prev => ({ ...prev, [idx]: originalIng }));

    onAddNotification({
      title: "Smart Swap Activated 🔄",
      message: `Swapped "${swapData.key}" with "${replacementItem}". Nutrients adjusted (${swapData.caloriesDiff}).`,
      type: "success"
    });
  };

  const toggleStep = (idx: number) => {
    if (checkedSteps.includes(idx)) {
      setCheckedSteps(checkedSteps.filter(s => s !== idx));
    } else {
      setCheckedSteps([...checkedSteps, idx]);
    }
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    onAddNotification({
      title: "Link Copied",
      message: "Recipe share link copied to clipboard.",
      type: "success"
    });
  };

  // Helper to extract minutes from instruction step text
  const extractMinutes = (text: string): number | null => {
    const lower = text.toLowerCase();
    
    if (lower.includes("hour") || lower.includes("hr")) {
      const match = lower.match(/(\d+)\s*(hour|hr)/);
      if (match) {
        return parseInt(match[1]) * 60;
      }
    }

    const rangeMatch = lower.match(/(\d+)\s*-\s*(\d+)\s*(min|minute)/);
    if (rangeMatch) {
      return parseInt(rangeMatch[1]);
    }

    const singleMatch = lower.match(/(\d+)\s*(min|minute)/);
    if (singleMatch) {
      return parseInt(singleMatch[1]);
    }

    return null;
  };

  const baseServings = recipe.servings || familySetup.members.length || 4;
  const scaleFactor = selectedServings / baseServings;

  return (
    <div id="recipe-view" className="space-y-8 animate-fade-in print:bg-white print:p-8">
      
      {/* Back button and Print/Share */}
      <div className="flex justify-between items-center glass p-4 rounded-2xl border border-white/35 dark:border-slate-800/60 print:hidden shadow-2xl relative overflow-hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-slate-700 hover:text-slate-900 dark:text-cyan-300 dark:hover:text-white transition-all cursor-pointer text-glow-cyan"
        >
          <ChevronLeft className="w-4 h-4 text-cyan-400" />
          <span>Go Back</span>
        </button>

        <div className="flex gap-2">
          <button
            onClick={handleShare}
            className="p-2.5 glass hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-cyan-300 rounded-xl transition-all cursor-pointer border border-white/40 dark:border-slate-700/40"
            title="Copy share link"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrint}
            className="p-2.5 glass hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-cyan-300 rounded-xl transition-all cursor-pointer border border-white/40 dark:border-slate-700/40"
            title="Print recipe card"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Hand: Recipe Core Details, Stats & Customize */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden neon-border-cyber">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Dish Cover Image */}
            <div className="relative w-full h-48 rounded-2xl overflow-hidden mb-5 border border-white/25 dark:border-slate-800/80 shadow-md group">
              <img
                src={recipe.imageUrl || getRecipeImage(recipe.recipeName)}
                alt={recipe.recipeName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getRecipeFallbackImage(recipe.recipeName);
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
              {recipe.difficulty && (
                <span className="absolute bottom-3 left-3 text-[9px] font-black uppercase tracking-wider bg-slate-950/85 backdrop-blur-md text-white border border-white/10 px-2 py-0.5 rounded-md">
                  {recipe.difficulty}
                </span>
              )}
            </div>

            <div className="space-y-1.5 mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] text-glow-cyan">
                Culinary Insights
              </span>
              <h2 className="text-xl font-black font-display text-slate-900 dark:text-white leading-snug text-glow-cyan">
                {recipe.recipeName}
              </h2>
              <p className="text-xs text-[#4D3D36] dark:text-[#E2D7CC]/95 leading-relaxed font-bold">
                {recipe.description || "A nutritious, balanced, family-friendly dinner custom generated by FamilyChef."}
              </p>
            </div>

            {/* Grid stats */}
            <div className="grid grid-cols-2 gap-3.5 mb-6">
              <div className="p-3 rounded-2xl glass border border-white/30 dark:border-slate-800/60">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block uppercase tracking-wider">Prep Time</span>
                <span className="text-xs font-black font-display flex items-center gap-1 text-slate-900 dark:text-white mt-1">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>{recipe.prepTime || "10 mins"}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl glass border border-white/30 dark:border-slate-800/60">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block uppercase tracking-wider">Cook Time</span>
                <span className="text-xs font-black font-display flex items-center gap-1 text-slate-900 dark:text-white mt-1">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>{recipe.cookTime || "15 mins"}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl glass border border-white/30 dark:border-slate-800/60">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block uppercase tracking-wider">Calories</span>
                <span className="text-xs font-black font-display flex items-center gap-1 text-slate-900 dark:text-white mt-1 text-glow-amber">
                  <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
                  <span>{recipe.calories || recipe.nutritionHighlights?.calories || "320 kcal"}</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl glass border border-white/30 dark:border-slate-800/60">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block uppercase tracking-wider">Est. Cost</span>
                <span className="text-xs font-black font-display flex items-center gap-1 text-slate-900 dark:text-white mt-1 text-glow-emerald">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>{recipe.costEstimate || "Economy"}</span>
                </span>
              </div>
            </div>

            {/* Nutrition summaries */}
            <div className="border-t border-white/20 dark:border-slate-800/60 pt-5 space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-cyan-300">Nutrients per serving</h4>
              
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-2 rounded-xl text-glow-indigo">
                  <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-300 block">{recipe.nutritionHighlights?.protein || "12g"}</span>
                  <span className="text-[9px] text-slate-600 dark:text-slate-400 block mt-0.5 font-bold uppercase tracking-wide">Protein</span>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl text-glow-emerald">
                  <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-300 block">{recipe.nutritionHighlights?.carbs || "45g"}</span>
                  <span className="text-[9px] text-slate-600 dark:text-slate-400 block mt-0.5 font-bold uppercase tracking-wide">Carbs</span>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-xl text-glow-amber">
                  <span className="text-[10px] font-black text-amber-600 dark:text-amber-300 block">{recipe.nutritionHighlights?.fat || "8g"}</span>
                  <span className="text-[9px] text-slate-600 dark:text-slate-400 block mt-0.5 font-bold uppercase tracking-wide">Fat</span>
                </div>
                <div className="bg-cyan-500/10 border border-cyan-500/20 p-2 rounded-xl text-glow-cyan">
                  <span className="text-[10px] font-black text-cyan-600 dark:text-cyan-300 block">{recipe.nutritionHighlights?.fiber || "6g"}</span>
                  <span className="text-[9px] text-slate-600 dark:text-slate-400 block mt-0.5 font-bold uppercase tracking-wide">Fiber</span>
                </div>
              </div>
            </div>

          </div>

          {/* AI Recipe Customizer Card */}
          <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl print:hidden relative overflow-hidden neon-border-cyber">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-3 relative z-10">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              <h3 className="font-extrabold font-display text-slate-900 dark:text-white uppercase tracking-wider text-sm text-glow-cyan">Adapt Recipe</h3>
            </div>

            <p className="text-xs text-slate-700 dark:text-cyan-200/95 leading-relaxed mb-4 font-bold relative z-10">
              Ask AI to substitute a specific ingredient, scale the recipe for guests, or convert it to be entirely gluten-free or low-sodium.
            </p>

            <form onSubmit={handleCustomizeRecipe} className="space-y-3 relative z-10">
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g. Replace heavy dairy cream with coconut cream. Adjust spice level to be kid-friendly."
                rows={3}
                className="w-full p-3.5 text-xs rounded-2xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] text-slate-900 dark:text-white placeholder:text-slate-400 font-bold"
              />
              <button
                type="submit"
                disabled={loading || !customInstructions.trim()}
                className="w-full py-3 bg-gradient-to-r from-[#FF6B35] via-[#FF8B60] to-[#EAB308] hover:from-[#E05A27] hover:to-[#FF8B60] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border border-white/10"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{loading ? "Re-modeling..." : "Re-generate adapted Recipe"}</span>
              </button>
            </form>
          </div>

          {/* Active Kitchen Companion Timer Card */}
          <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl print:hidden relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <Timer className={`w-5 h-5 text-cyan-400 ${timerIsRunning ? "animate-spin" : "animate-pulse"}`} />
                <h3 className="font-extrabold font-display text-slate-900 dark:text-white uppercase tracking-wider text-sm text-glow-cyan">Kitchen Timer</h3>
              </div>
              <button
                type="button"
                onClick={() => setTimerSoundEnabled(!timerSoundEnabled)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors"
                title={timerSoundEnabled ? "Mute alert sounds" : "Enable alert sounds"}
              >
                {timerSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </div>

            {timerSeconds > 0 ? (
              <div className="space-y-4 text-center relative z-10">
                {/* Live Countdown Display */}
                <div className="py-2">
                  <div className="text-4xl font-extrabold font-mono text-[#FF6B35] dark:text-[#FF8B60] tracking-tight drop-shadow-sm text-glow-orange">
                    {formatTimer(timerSeconds)}
                  </div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                    {timerIsRunning ? "Timer active - cooking in progress" : "Timer paused"}
                  </span>
                </div>

                {/* Linear Progress Bar */}
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 via-[#FF6B35] to-amber-400 transition-all duration-1000"
                    style={{ width: `${timerInitialSeconds > 0 ? (timerSeconds / timerInitialSeconds) * 100 : 0}%` }}
                  />
                </div>

                {/* Timer Controls */}
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={handlePauseResume}
                    className={`px-4 py-2 rounded-xl font-bold uppercase tracking-wider text-[10px] text-white transition-all shadow-md flex items-center gap-1.5 border border-white/10 cursor-pointer ${
                      timerIsRunning 
                        ? "bg-amber-500 hover:bg-amber-600" 
                        : "bg-emerald-500 hover:bg-emerald-600"
                    }`}
                  >
                    {timerIsRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerIsRunning ? "Pause" : "Resume"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 font-bold uppercase tracking-wider text-[10px] text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 border border-white/5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 relative z-10">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-bold">
                  Select a preset below or click a cooking step stopwatch to instantly start a live timer.
                </p>
                
                {/* Preset Grid */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "1 Min", secs: 60 },
                    { label: "3 Min", secs: 180 },
                    { label: "5 Min", secs: 300 },
                    { label: "10 Min", secs: 600 }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleStartTimer(preset.secs)}
                      className="py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-[#FF6B35]/10 hover:text-[#FF6B35] border border-slate-200 dark:border-slate-700/60 font-bold text-[10px] text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Custom Timer Input Option */}
                <div className="flex gap-2">
                  {[15, 20, 25, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => handleStartTimer(mins * 60)}
                      className="flex-1 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-[#FF6B35]/10 hover:text-[#FF6B35] border border-slate-200 dark:border-slate-800/40 text-[9px] font-black tracking-wide text-slate-600 dark:text-slate-400 transition-all cursor-pointer"
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Hand: Ingredients and Instructions list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Ingredients list with Calibrated Portions & Macro Level Mapping */}
          <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <h3 className="font-extrabold font-display text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider text-sm text-glow-cyan">
                <Coffee className="w-5 h-5 text-cyan-400 animate-pulse" />
                <span>Required Ingredients</span>
              </h3>

              {/* Servings control calibrated directly to macro output */}
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-xs shrink-0 self-stretch md:self-auto justify-between md:justify-start">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 block sm:inline">
                  Adjust Servings:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedServings(prev => Math.max(1, prev - 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-850 dark:text-white font-extrabold text-sm transition-colors cursor-pointer"
                    title="Decrease portions"
                  >
                    -
                  </button>
                  <span className="text-xs font-black font-display text-slate-900 dark:text-white min-w-[20px] text-center">
                    {selectedServings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedServings(prev => Math.min(20, prev + 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-850 dark:text-white font-extrabold text-sm transition-colors cursor-pointer"
                    title="Increase portions"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Portions & Macro Calibration Indicator */}
            <div className="bg-[#1e293b]/5 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-700/50 p-4 rounded-2xl mb-5 space-y-3">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                <div>
                  <span className="text-[10px] font-black text-[#FF6B35] dark:text-orange-400 uppercase tracking-widest block">Portion Control & Calibration</span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-350 font-bold mt-0.5">Scale quantities to automatically adjust macro target thresholds.</p>
                </div>
                <span className="text-[9px] font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20 shrink-0">
                  Scaling Factor: {scaleFactor.toFixed(2)}x
                </span>
              </div>

              {/* Dynamic Macro Level calibration */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">Scaled Macro Nutrient Intake (Total)</span>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 p-1.5 rounded-xl">
                    <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-300 block">
                      {Math.round(parseInt(recipe.nutritionHighlights?.protein || "0") * scaleFactor)}g
                    </span>
                    <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wide font-bold">Protein</span>
                  </div>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-1.5 rounded-xl">
                    <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-300 block">
                      {Math.round(parseInt(recipe.nutritionHighlights?.carbs || "0") * scaleFactor)}g
                    </span>
                    <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wide font-bold">Carbs</span>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 p-1.5 rounded-xl">
                    <span className="text-[11px] font-black text-amber-600 dark:text-amber-300 block">
                      {Math.round(parseInt(recipe.nutritionHighlights?.fat || "0") * scaleFactor)}g
                    </span>
                    <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wide font-bold">Fat</span>
                  </div>
                  <div className="bg-orange-500/10 border border-orange-500/20 p-1.5 rounded-xl text-glow-orange">
                    <span className="text-[11px] font-black text-orange-600 dark:text-orange-300 block">
                      {Math.round(parseInt(recipe.calories || recipe.nutritionHighlights?.calories || "350") * scaleFactor)}
                    </span>
                    <span className="text-[8px] text-slate-500 dark:text-slate-400 block uppercase tracking-wide font-bold">Kcal</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {customIngredients.map((ing, idx) => {
                const allergen = getIngredientAllergen(ing);
                const isSwapped = swappedIndexes[idx] !== undefined;
                const swapData = findReplacement(ing);

                const { quantity, unit, name } = parseIngredient(ing);
                const scaledQtyStr = getScaledQuantityStr(quantity, unit, scaleFactor);
                const macroInfo = mapIngredientToMacro(name);

                return (
                  <div 
                    key={idx} 
                    className={`p-3.5 rounded-2xl glass border text-xs flex flex-col justify-between gap-2.5 transition-all duration-300 ${
                      isSwapped 
                        ? "border-emerald-500/40 bg-emerald-500/5" 
                        : allergen 
                          ? "border-amber-500/40 bg-amber-500/5 animate-pulse-subtle" 
                          : macroInfo.macro === "Protein"
                            ? "border-indigo-500/15 dark:border-indigo-500/10 bg-indigo-500/2"
                            : macroInfo.macro === "Carbs"
                              ? "border-emerald-500/15 dark:border-emerald-500/10 bg-emerald-500/2"
                              : macroInfo.macro === "Fat"
                                ? "border-amber-500/15 dark:border-amber-500/10 bg-amber-500/2"
                                : "border-white/20 dark:border-slate-800/80"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                        isSwapped 
                          ? "bg-emerald-400 text-glow-emerald" 
                          : allergen 
                            ? "bg-amber-400 text-glow-amber animate-pulse" 
                            : macroInfo.macro === "Protein"
                              ? "bg-indigo-400 text-glow-indigo"
                              : macroInfo.macro === "Carbs"
                                ? "bg-emerald-400 text-glow-emerald"
                                : macroInfo.macro === "Fat"
                                  ? "bg-amber-400 text-glow-amber"
                                  : "bg-cyan-400 text-glow-cyan"
                      }`} />
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          {scaledQtyStr && (
                            <span className="font-extrabold text-slate-850 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700/50 text-[10px] uppercase tracking-wide">
                              {scaledQtyStr}
                            </span>
                          )}
                          <span className={`font-extrabold text-slate-900 dark:text-slate-100 leading-snug ${isSwapped ? "text-emerald-600 dark:text-emerald-300" : ""}`}>
                            {name}
                          </span>
                        </div>
                        
                        {/* Macro Mapping Pill */}
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${macroInfo.color}`}>
                            {macroInfo.macro}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400">
                            {macroInfo.contribution}
                          </span>
                        </div>
                        
                        {isSwapped && (
                          <span className="text-[9px] font-bold text-slate-500 block pt-1">
                            Originally contained: <span className="line-through">{swappedIndexes[idx]}</span>
                          </span>
                        )}

                        {allergen && !isSwapped && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 mt-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Family Allergy Warning: {allergen}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {allergen && swapData && !isSwapped && (
                      <button
                        type="button"
                        onClick={() => handleSwapIngredient(idx, ing)}
                        className="w-full mt-1.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-700 dark:text-amber-300 rounded-xl transition-all font-black uppercase tracking-wider text-[9px] flex items-center justify-center gap-1 cursor-pointer"
                        title={swapData.note}
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>Swap with Safe {swapData.replacement}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cooking Instructions */}
          <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden">
            <h3 className="font-extrabold font-display text-slate-900 dark:text-white mb-5 flex items-center gap-2 uppercase tracking-wider text-sm text-glow-cyan">
              <CheckSquare className="w-5 h-5 text-cyan-400 animate-pulse" />
              <span>Step-by-Step Cooking Guide</span>
            </h3>

            <div className="space-y-4">
              {recipe.instructions.map((step, idx) => {
                const done = checkedSteps.includes(idx);
                const minutesText = extractMinutes(step);
                
                return (
                  <div 
                    key={idx} 
                    onClick={() => toggleStep(idx)}
                    className={`flex gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                      done 
                        ? "bg-cyan-500/10 border-cyan-500/30 opacity-70" 
                        : "glass hover:bg-white/10 dark:hover:bg-slate-800/35 border-white/20 dark:border-slate-800/60"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center shrink-0 transition-all ${
                      done 
                        ? "bg-cyan-500 text-white text-glow-cyan" 
                        : "bg-slate-900/10 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-white/20"
                    }`}>
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>

                    <div className="flex-1">
                      <p className={`text-xs font-bold leading-relaxed transition-all ${
                        done ? "text-slate-500 line-through" : "text-slate-800 dark:text-slate-100"
                      }`}>
                        {step}
                      </p>

                      {minutesText && !done && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartTimer(minutesText * 60);
                          }}
                          className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-700 dark:text-cyan-300 text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm text-glow-cyan"
                        >
                          <Timer className="w-3 h-3 text-cyan-400 animate-pulse" />
                          <span>Start {minutesText}m Timer</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

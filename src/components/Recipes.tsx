import React, { useState } from "react";
import { Recipe, FamilySetup, HouseholdPreferences, PantryItem } from "../types";
import { 
  Clock, Flame, DollarSign, Award, ChevronLeft, Printer, RefreshCw, 
  Sparkles, Check, CheckSquare, Coffee, Share2, HelpCircle 
} from "lucide-react";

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

  const handlePrint = () => {
    window.print();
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

  return (
    <div id="recipe-view" className="space-y-8 animate-fade-in print:bg-white print:p-8">
      
      {/* Back button and Print/Share */}
      <div className="flex justify-between items-center glass p-4 rounded-2xl border border-white/35 dark:border-slate-800/60 print:hidden shadow-2xl relative overflow-hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-slate-700 hover:text-slate-900 dark:text-cyan-300 dark:hover:text-white transition-all cursor-pointer text-glow-cyan"
        >
          <ChevronLeft className="w-4 h-4 text-cyan-400" />
          <span>Back to Planner</span>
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

            <div className="space-y-1.5 mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C85A3C] via-[#6C8471] to-[#CCA352] text-glow-cyan">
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
                className="w-full p-3.5 text-xs rounded-2xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#C85A3C] text-slate-900 dark:text-white placeholder:text-slate-400 font-bold"
              />
              <button
                type="submit"
                disabled={loading || !customInstructions.trim()}
                className="w-full py-3 bg-gradient-to-r from-[#C85A3C] via-[#BE6A52] to-[#CCA352] hover:from-[#B24E38] hover:to-[#BE6A52] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border border-white/10"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{loading ? "Re-modeling..." : "Re-generate adapted Recipe"}</span>
              </button>
            </form>
          </div>

        </div>

        {/* Right Hand: Ingredients and Instructions list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Ingredients list */}
          <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden">
            <h3 className="font-extrabold font-display text-slate-900 dark:text-white mb-4 flex items-center gap-2 uppercase tracking-wider text-sm text-glow-cyan">
              <Coffee className="w-5 h-5 text-cyan-400 animate-pulse" />
              <span>Required Ingredients</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recipe.ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl glass border border-white/20 dark:border-slate-800 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 text-glow-cyan shrink-0 animate-pulse" />
                  <span className="font-extrabold text-slate-900 dark:text-slate-100">{ing}</span>
                </div>
              ))}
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

                    <p className={`text-xs font-bold leading-relaxed transition-all ${
                      done ? "text-slate-500 line-through" : "text-slate-800 dark:text-slate-100"
                    }`}>
                      {step}
                    </p>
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

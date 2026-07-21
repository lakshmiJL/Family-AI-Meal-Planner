import React, { useState } from "react";
import { FamilySetup, HouseholdPreferences, FamilyMember, BudgetLevel, CookingTimeLimit } from "../types";
import { 
  Users, UserPlus, Trash2, Check, ChevronRight, ChevronLeft, Sparkles, 
  Flame, Heart, UtensilsCrossed, AlertTriangle, HelpCircle, DollarSign, Clock, ListPlus, Edit2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface OnboardingProps {
  onComplete: (setup: FamilySetup, preferences: HouseholdPreferences) => void;
  initialSetup?: FamilySetup;
  initialPreferences?: HouseholdPreferences;
  isEditing?: boolean;
  onCancel?: () => void;
}

export default function Onboarding({ 
  onComplete, 
  initialSetup, 
  initialPreferences, 
  isEditing = false, 
  onCancel 
}: OnboardingProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 State
  const [familyName, setFamilyName] = useState(initialSetup?.familyName ?? "");
  const [memberCount, setMemberCount] = useState<string>(initialSetup?.memberCount ?? "");

  // Step 2 State (List of Members)
  const [members, setMembers] = useState<FamilyMember[]>(() => {
    if (initialSetup?.members && initialSetup.members.length > 0) {
      return initialSetup.members;
    }
    return [];
  });

  // Temporary single member form state to add more
  const [tempName, setTempName] = useState("");
  const [tempAge, setTempAge] = useState<number>(25);
  const [tempGender, setTempGender] = useState("Female");
  const [tempDiet, setTempDiet] = useState<"Vegetarian" | "Vegan" | "Non-Vegetarian" | "Eggetarian">("Vegetarian");
  const [tempAllergies, setTempAllergies] = useState<string[]>([]);
  const [tempHealth, setTempHealth] = useState<string[]>([]);
  const [tempFavorites, setTempFavorites] = useState("");
  const [tempAvoids, setTempAvoids] = useState("");
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  // Step 3 State
  const [budget, setBudget] = useState<BudgetLevel>(initialPreferences?.budget ?? "Standard");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>(initialPreferences?.cuisines ?? ["Italian (Tuscan)", "French (Bistro)", "Spanish (Tapas)"]);
  const [maxCookingTime, setMaxCookingTime] = useState<CookingTimeLimit>(initialPreferences?.maxCookingTime ?? "Under 30 mins");
  const [equipment, setEquipment] = useState<string[]>(initialPreferences?.equipment ?? ["Hob", "Oven", "Mixer"]);

  // Option lists
  const dietaryOptions = ["Vegetarian", "Vegan", "Non-Vegetarian", "Eggetarian"];
  const commonAllergies = ["Nuts", "Dairy", "Gluten", "Shellfish", "Soy", "Eggs", "Sesame"];
  const healthOptions = ["Low sugar", "Low sodium", "High protein", "High fiber", "Keto friendly", "Heart healthy"];
  
  const getAllergiesForDiet = (diet: string) => {
    if (diet === "Vegan") {
      return commonAllergies.filter(al => al !== "Dairy" && al !== "Eggs" && al !== "Shellfish");
    }
    if (diet === "Vegetarian") {
      return commonAllergies.filter(al => al !== "Shellfish");
    }
    return commonAllergies;
  };
  
  const cuisineOptions = [
    "Italian (Tuscan)", "French (Bistro)", "Spanish (Tapas)", "Greek Mediterranean", "German Rustic", 
    "Continental", "Swiss Alpine", "British Pub Style", "Scandinavian Modern"
  ];
  const equipmentOptions = [
    "Hob", "Oven", "Air Fryer", "Microwave", "Dutch Oven / Cocotte", "Blender", "Toaster"
  ];

  const handleAddOrUpdateMember = () => {
    if (!tempName.trim()) return;

    if (editingMemberId) {
      // Update existing member
      setMembers(members.map(m => m.id === editingMemberId ? {
        ...m,
        name: tempName,
        age: tempAge,
        gender: tempGender,
        dietaryPreference: tempDiet,
        allergies: tempAllergies,
        healthConsiderations: tempHealth,
        favoriteFoods: tempFavorites,
        avoidFoods: tempAvoids
      } : m));
      setEditingMemberId(null);
    } else {
      // Add new member
      const newMember: FamilyMember = {
        id: Date.now().toString(),
        name: tempName,
        age: tempAge,
        gender: tempGender,
        dietaryPreference: tempDiet,
        allergies: tempAllergies,
        healthConsiderations: tempHealth,
        favoriteFoods: tempFavorites,
        avoidFoods: tempAvoids
      };
      setMembers([...members, newMember]);
    }

    // Reset temp state
    setTempName("");
    setTempAge(25);
    setTempGender("Female");
    setTempDiet("Vegetarian");
    setTempAllergies([]);
    setTempHealth([]);
    setTempFavorites("");
    setTempAvoids("");
  };

  const handleStartEditMember = (m: FamilyMember) => {
    setEditingMemberId(m.id);
    setTempName(m.name);
    setTempAge(m.age);
    setTempGender(m.gender || "Female");
    setTempDiet(m.dietaryPreference as any);
    setTempAllergies(m.allergies);
    setTempHealth(m.healthConsiderations);
    setTempFavorites(m.favoriteFoods || "");
    setTempAvoids(m.avoidFoods || "");
  };

  const handleCancelEdit = () => {
    setEditingMemberId(null);
    setTempName("");
    setTempAge(25);
    setTempGender("Female");
    setTempDiet("Vegetarian");
    setTempAllergies([]);
    setTempHealth([]);
    setTempFavorites("");
    setTempAvoids("");
  };

  const handleRemoveMember = (id: string) => {
    if (editingMemberId === id) {
      handleCancelEdit();
    }
    setMembers(members.filter(m => m.id !== id));
  };

  const toggleAllergy = (allergy: string) => {
    if (tempAllergies.includes(allergy)) {
      setTempAllergies(tempAllergies.filter(a => a !== allergy));
    } else {
      setTempAllergies([...tempAllergies, allergy]);
    }
  };

  const toggleHealth = (option: string) => {
    if (tempHealth.includes(option)) {
      setTempHealth(tempHealth.filter(h => h !== option));
    } else {
      setTempHealth([...tempHealth, option]);
    }
  };

  const toggleCuisine = (cuisine: string) => {
    if (selectedCuisines.includes(cuisine)) {
      setSelectedCuisines(selectedCuisines.filter(c => c !== cuisine));
    } else {
      setSelectedCuisines([...selectedCuisines, cuisine]);
    }
  };

  const toggleEquipment = (eq: string) => {
    if (equipment.includes(eq)) {
      setEquipment(equipment.filter(e => e !== eq));
    } else {
      setEquipment([...equipment, eq]);
    }
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      // Complete Onboarding
      onComplete(
        {
          familyName: familyName.trim() || "My Family",
          memberCount: members.length.toString(),
          members: members
        },
        {
          budget,
          cuisines: selectedCuisines,
          maxCookingTime,
          equipment
        }
      );
    }
  };

  return (
    <div id="onboarding-root" className="min-h-screen py-8 px-4 sm:px-6 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
      {/* Container card */}
      <div id="onboarding-card" className="w-full max-w-3xl glass-card rounded-3xl shadow-2xl p-6 sm:p-10 relative overflow-hidden transition-all duration-300 neon-border-cyber">
        
        {/* Glow lights */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Steps header indicator */}
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse text-glow-cyan" />
            <span className="text-xs font-black uppercase tracking-widest text-cyan-500 dark:text-cyan-300 font-display text-glow-cyan">
              {isEditing ? "Edit Family Profile" : "Onboarding Setup"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s} 
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    s === step ? "w-8 bg-cyan-400 text-glow-cyan" : s < step ? "w-3 bg-cyan-600 dark:bg-cyan-800" : "w-2 bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              ))}
            </div>
            {isEditing && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-rose-500 hover:text-rose-500 text-xs text-slate-500 dark:text-slate-400 transition-all font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Step Content */}
        {step === 1 && (
          <motion.div 
            id="onboarding-step-1" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6 relative z-10"
          >
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-slate-900 dark:text-white">
                Let's set up your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-extrabold">Family Kitchen</span>
              </h2>
              <p className="text-slate-700 dark:text-[#E2D7CC] text-sm leading-relaxed font-bold">
                BistroChef AI plans meals based on the exact structure and preferences of your household. Give your kitchen profile a warm name!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-800 dark:text-[#E2D7CC]">
                  Family Name or Kitchen Title
                </label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#FF6B35] dark:text-[#FF8B60]" />
                  <input
                    type="text"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="e.g. Rossi Family"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl glass border border-white/45 dark:border-slate-700/60 focus:ring-2 focus:ring-[#FF6B35] focus:outline-none text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  We'll customize your dashboard greeting with this name.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-800 dark:text-[#E2D7CC]">
                  Number of Members
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {["1", "2", "3", "4", "5+"].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setMemberCount(count)}
                      className={`py-3 rounded-xl font-black text-sm transition-all border ${
                        memberCount === count 
                          ? "bg-gradient-to-r from-[#FF6B35] to-[#EAB308] text-white border-white/25 shadow-lg" 
                          : "glass hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border-white/45 dark:border-slate-700/40 cursor-pointer"
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  We will add detail cards for each member in the next step.
                </p>
              </div>
            </div>

            {/* Premium feature preview / decoration banner */}
            <div className="mt-8 p-5 rounded-2xl glass border border-white/35 dark:border-slate-850/60 flex items-start gap-3 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl shrink-0 border border-indigo-500/20">
                <Flame className="w-5 h-5 animate-pulse text-glow-indigo" />
              </div>
              <div className="space-y-1 relative z-10">
                <h4 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white text-glow-cyan">Smart Nutritional Guidance</h4>
                <p className="text-xs text-slate-700 dark:text-slate-100 leading-relaxed font-bold">
                  Our advanced AI profiles balance calories, dietary fibers, and macronutrients across your family setup so kids get proper fiber and parents receive protein-rich optimizations.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            id="onboarding-step-2" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6 relative z-10"
          >
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-800 dark:text-white">
                Add <span className="text-emerald-500">Family Members</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Provide dietary specifications for each household member so our meal engine avoids allergy items and caters to individual health goals.
              </p>
            </div>

            {/* List of current members */}
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {members.map((m, index) => (
                <div 
                  key={m.id} 
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                    editingMemberId === m.id
                      ? "border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/10 shadow-md"
                      : "bg-slate-50 dark:bg-slate-800/40 border-slate-200/50 dark:border-slate-700/50 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        {m.name} 
                        <span className="text-xs font-normal text-slate-400 bg-slate-200/60 dark:bg-slate-700 px-1.5 py-0.5 rounded-md">
                          Age {m.age}
                        </span>
                        {editingMemberId === m.id && (
                          <span className="text-[10px] bg-amber-500 text-white font-black px-1.5 py-0.5 rounded uppercase">editing</span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-1 mt-0.5 items-center">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">{m.dietaryPreference}</span>
                        {m.allergies.length > 0 && (
                          <span className="text-rose-600 dark:text-rose-400 font-medium">⚠️ Allergies: {m.allergies.join(", ")}</span>
                        )}
                        {m.healthConsiderations.length > 0 && (
                          <span className="text-indigo-600 dark:text-indigo-400">📊 {m.healthConsiderations.join(", ")}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => handleStartEditMember(m)}
                      className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/20 rounded-xl transition-colors cursor-pointer"
                      title="Edit member details"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleRemoveMember(m.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors cursor-pointer"
                      title="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {members.length === 0 && (
                <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-slate-400 text-sm">
                  No members added yet. Add at least one family member below.
                </div>
              )}
            </div>

            {/* Quick Member Add Form */}
            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-700/60 space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {editingMemberId ? (
                  <>
                    <Edit2 className="w-4 h-4 text-amber-500" />
                    <span>Edit Member Profile: <span className="text-amber-600 dark:text-amber-400">{tempName || "Untitled"}</span></span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 text-emerald-500" />
                    <span>Add Member Form</span>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Name</label>
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="e.g. Emily"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Age</label>
                  <input
                    type="number"
                    value={tempAge}
                    onChange={(e) => setTempAge(parseInt(e.target.value) || 1)}
                    min="1"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Diet Preference</label>
                  <select
                    value={tempDiet}
                    onChange={(e: any) => {
                      const newDiet = e.target.value;
                      setTempDiet(newDiet);
                      const validAllergies = getAllergiesForDiet(newDiet);
                      setTempAllergies(prev => prev.filter(al => validAllergies.includes(al)));
                    }}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white"
                  >
                    {dietaryOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Allergies Multiselect */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  <span>Food Allergies</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {getAllergiesForDiet(tempDiet).map((al) => {
                    const active = tempAllergies.includes(al);
                    return (
                      <button
                        key={al}
                        type="button"
                        onClick={() => toggleAllergy(al)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                          active 
                            ? "bg-rose-500 border-rose-500 text-white shadow-sm" 
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                        }`}
                      >
                        {al}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Health Considerations */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Dietary & Health-Related Considerations</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {healthOptions.map((hc) => {
                    const active = tempHealth.includes(hc);
                    return (
                      <button
                        key={hc}
                        type="button"
                        onClick={() => toggleHealth(hc)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                          active 
                            ? "bg-indigo-500 border-indigo-500 text-white shadow-sm" 
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                        }`}
                      >
                        {hc}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Favorite Foods (comma separated)</label>
                  <input
                    type="text"
                    value={tempFavorites}
                    onChange={(e) => setTempFavorites(e.target.value)}
                    placeholder="e.g. Pasta, Dosa, Mango"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Foods to Avoid</label>
                  <input
                    type="text"
                    value={tempAvoids}
                    onChange={(e) => setTempAvoids(e.target.value)}
                    placeholder="e.g. Mushroom, Spicy sauces"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                {editingMemberId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-sm transition-all cursor-pointer border border-slate-300 dark:border-slate-700"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddOrUpdateMember}
                  disabled={!tempName.trim()}
                  className={`py-2.5 text-white font-extrabold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                    editingMemberId 
                      ? "flex-1 bg-amber-500 hover:bg-amber-600" 
                      : "w-full bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {editingMemberId ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  <span>{editingMemberId ? "Update Member Profile" : "Save and Add Member"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            id="onboarding-step-3" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6 relative z-10"
          >
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-800 dark:text-white">
                Household <span className="text-emerald-500">Preferences</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Configure your general pantry budget constraints, preferred cooking duration, kitchen gear, and family cuisines.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Budget */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  <span>Meal Plan Budget Level</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Economy", "Standard", "Premium"] as BudgetLevel[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setBudget(level)}
                      className={`py-3 rounded-xl text-sm font-medium transition-all border ${
                        budget === level 
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cooking Time */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  <span>Target Prep/Cooking Time</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Under 15 mins", "Under 30 mins", "Under 1 hour"] as CookingTimeLimit[]).map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setMaxCookingTime(time)}
                      className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all border ${
                        maxCookingTime === time 
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Cuisine preferences */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <UtensilsCrossed className="w-4 h-4 text-emerald-500" />
                <span>Preferred Family Cuisines</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {cuisineOptions.map((cuisine) => {
                  const active = selectedCuisines.includes(cuisine);
                  return (
                    <button
                      key={cuisine}
                      type="button"
                      onClick={() => toggleCuisine(cuisine)}
                      className={`text-xs px-3 py-2 rounded-xl border font-medium transition-all flex items-center gap-1 ${
                        active 
                          ? "bg-indigo-500 border-indigo-500 text-white shadow-sm" 
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{cuisine}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kitchen equipment */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <ListPlus className="w-4 h-4 text-emerald-500" />
                <span>Available Kitchen Equipment</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {equipmentOptions.map((eq) => {
                  const active = equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggleEquipment(eq)}
                      className={`text-xs px-3 py-2 rounded-xl border font-medium transition-all flex items-center gap-1.5 ${
                        active 
                          ? "bg-teal-500 border-teal-500 text-white shadow-sm" 
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${active ? "bg-white" : "bg-teal-500"}`} />
                      <span>{eq}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Form controls (Prev & Next buttons) */}
        <div className="mt-8 pt-6 border-t border-white/20 dark:border-slate-800/60 flex justify-between items-center relative z-10">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s - 1) as any)}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-[#E2D7CC]/80 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer text-glow-cyan"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={(step === 1 && (!familyName.trim() || !memberCount)) || (step === 2 && members.length === 0)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] via-[#FF8B60] to-[#EAB308] hover:from-[#E05A27] hover:to-[#FF8B60] text-white font-black uppercase tracking-widest text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50 border border-white/10"
          >
            <span>{step === 3 ? "Complete Profile" : "Continue"}</span>
            <ChevronRight className="w-4 h-4 animate-pulse" />
          </button>
        </div>

      </div>
    </div>
  );
}

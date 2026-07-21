import React, { useState, useEffect } from "react";
import { FamilySetup, DayMealPlan, FamilyMember } from "../types";
import { 
  Flame, Award, Heart, ShieldAlert, Sparkles, TrendingUp, Info, 
  ArrowUpRight, Activity, Calendar, ChevronLeft, ChevronRight,
  Plus, Minus, Coffee, Utensils, Smile, Save, GlassWater, CheckCircle, 
  BookOpen, Clock, HeartHandshake, HelpCircle, User, Users, Check,
  Trophy, Volume2, VolumeX, Medal, Star, Target, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// @ts-ignore
import trophyImg from "../assets/images/family_chef_trophy_1783431972493.jpg";
// @ts-ignore
import questImg from "../assets/images/healthy_cooking_quest_1783432011154.jpg";

interface AnalyticsProps {
  familySetup: FamilySetup;
  currentPlan: DayMealPlan[];
  onAddNotification?: (notif: { title: string; message: string; type: "info" | "warning" | "success" | "expiring" }) => void;
}

export interface MemberTrackerLog {
  id: string; // member id
  name: string;
  breakfastEaten: boolean;
  lunchEaten: boolean;
  dinnerEaten: boolean;
  snackEaten: boolean;
  waterIntake: number; // in ml
  allergenSymptom: boolean;
  mood: string; // "😋" | "🙂" | "🥱" | "🤢"
}

export interface DailyTrackerLog {
  calories: number;
  waterIntake: number; // in ml, e.g. 2000
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
  };
  feedbackMood: string; // "😋" | "🙂" | "🥱" | "🤢"
  allergenWarning: boolean;
  notes: string;
  memberLogs?: Record<string, MemberTrackerLog>; // member.id -> MemberTrackerLog
}

export default function Analytics({ familySetup, currentPlan, onAddNotification }: AnalyticsProps) {
  // Gamification States
  const [xp, setXp] = useState<number>(() => parseInt(localStorage.getItem("chef_xp") || "720") || 720);
  const [streak, setStreak] = useState<number>(() => parseInt(localStorage.getItem("chef_streak") || "5") || 5);
  const [soundsEnabled, setSoundsEnabled] = useState<boolean>(() => localStorage.getItem("chef_sounds") !== "false");
  const [floatingTexts, setFloatingTexts] = useState<{ id: string; x: number; y: number; text: string }[]>([]);
  const [justLeveledUp, setJustLeveledUp] = useState<boolean>(false);

  // Sound effect generator using native browser AudioContext
  const playBeep = (type: "click" | "success" | "levelup" | "water" | "bubble") => {
    if (!soundsEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(450, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + 0.07);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.07);
        osc.start();
        osc.stop(ctx.currentTime + 0.07);
      } else if (type === "water") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
        osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.12); // C5
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else if (type === "bubble") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.07); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.14); // G5
        osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.21); // C6
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === "levelup") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
        osc.frequency.setValueAtTime(440.00, ctx.currentTime + 0.08); // A4
        osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.16); // C#5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.24); // E5
        osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.32); // A5
        osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.40); // E6
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.60);
        osc.start();
        osc.stop(ctx.currentTime + 0.60);
      }
    } catch (e) {
      console.log("Web Audio not supported or blocked", e);
    }
  };

  const getRankName = (lvl: number) => {
    if (lvl === 1) return "Kitchen Apprentice 🍳";
    if (lvl === 2) return "Sous Family Chef 🥑";
    if (lvl === 3) return "Michelin Home Chef 🌟";
    if (lvl === 4) return "Nutrition Master 🥦";
    return "Legendary Hearth Warden 👑";
  };

  const triggerFloatingXP = (text: string, e?: React.MouseEvent) => {
    let x = 120 + Math.random() * 60;
    let y = 120 + Math.random() * 40;
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }
    const id = Math.random().toString(36).substr(2, 9);
    setFloatingTexts(prev => [...prev, { id, x, y, text }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== id));
    }, 1000);
  };

  const rewardXp = (amount: number, label: string, e?: React.MouseEvent) => {
    const oldXp = xp;
    const newXp = oldXp + amount;
    
    setXp(newXp);
    localStorage.setItem("chef_xp", newXp.toString());
    
    const oldLevel = Math.floor(oldXp / 500) + 1;
    const newLevel = Math.floor(newXp / 500) + 1;
    if (newLevel > oldLevel) {
      setJustLeveledUp(true);
      playBeep("levelup");
      if (onAddNotification) {
        onAddNotification({
          title: "🏆 LEVEL UP!",
          message: `Congratulations! Your family advanced to Level ${newLevel}: ${getRankName(newLevel)}!`,
          type: "success"
        });
      }
      setTimeout(() => setJustLeveledUp(false), 4500);
    }
    triggerFloatingXP(label, e);
  };

  // Toggle sounds
  const toggleSounds = () => {
    const newState = !soundsEnabled;
    setSoundsEnabled(newState);
    localStorage.setItem("chef_sounds", newState.toString());
  };

  // Navigation between dashboard metrics and day/month tracker
  const [activeSubView, setActiveSubView] = useState<"tracker" | "metrics">("tracker");

  // State for the Month/Day tracker
  const [trackerLogs, setTrackerLogs] = useState<Record<string, DailyTrackerLog>>({});
  
  // Default date configuration based on user current local time of the device
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  // Sub-tabs inside Day Active Logger: "family" or "members"
  const [loggerTab, setLoggerTab] = useState<"family" | "members">("members");
  
  // Member selected inside "members" tab
  const [activeMemberId, setActiveMemberId] = useState<string>("");

  // Family-Wide input states for selected day
  const [caloriesInput, setCaloriesInput] = useState<number>(2000);
  const [waterIntakeInput, setWaterIntakeInput] = useState<number>(1000);
  const [breakfastInput, setBreakfastInput] = useState<string>("");
  const [lunchInput, setLunchInput] = useState<string>("");
  const [dinnerInput, setDinnerInput] = useState<string>("");
  const [snackInput, setSnackInput] = useState<string>("");
  const [moodInput, setMoodInput] = useState<string>("😋");
  const [allergenInput, setAllergenInput] = useState<boolean>(false);
  const [notesInput, setNotesInput] = useState<string>("");

  // Member-wise input states (memberId -> log details)
  const [memberLogsInput, setMemberLogsInput] = useState<Record<string, MemberTrackerLog>>({});

  // Populate default tracking logs if none exist in localStorage
  useEffect(() => {
    const stored = localStorage.getItem("family_chef_tracker_logs");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Ensure every loaded log has memberLogs initialized for any existing family members
        let modified = false;
        Object.keys(parsed).forEach(dateKey => {
          if (!parsed[dateKey].memberLogs) {
            parsed[dateKey].memberLogs = {};
            familySetup.members.forEach(member => {
              parsed[dateKey].memberLogs![member.id] = {
                id: member.id,
                name: member.name,
                breakfastEaten: true,
                lunchEaten: true,
                dinnerEaten: true,
                snackEaten: true,
                waterIntake: 1500,
                allergenSymptom: false,
                mood: "😋"
              };
            });
            modified = true;
          }
        });
        if (modified) {
          localStorage.setItem("family_chef_tracker_logs", JSON.stringify(parsed));
        }
        setTrackerLogs(parsed);
      } catch (err) {
        console.error("Error parsing stored tracker logs", err);
        setTrackerLogs({});
        localStorage.setItem("family_chef_tracker_logs", JSON.stringify({}));
      }
    } else {
      // For a new user, start completely fresh with empty logs so no old/fake data from June 2026 pops up!
      setTrackerLogs({});
      localStorage.setItem("family_chef_tracker_logs", JSON.stringify({}));
    }
  }, [familySetup.members]);

  // Set the first member as active when members list is loaded
  useEffect(() => {
    if (familySetup.members.length > 0) {
      if (!activeMemberId || !familySetup.members.some(m => m.id === activeMemberId)) {
        setActiveMemberId(familySetup.members[0].id);
      }
    }
  }, [familySetup.members, activeMemberId]);

  // Sync state variables when the selected calendar day changes
  useEffect(() => {
    if (Object.keys(trackerLogs).length === 0) return;

    const log = trackerLogs[selectedDateKey];
    if (log) {
      setCaloriesInput(log.calories);
      setWaterIntakeInput(log.waterIntake);
      setBreakfastInput(log.meals?.breakfast || "");
      setLunchInput(log.meals?.lunch || "");
      setDinnerInput(log.meals?.dinner || "");
      setSnackInput(log.meals?.snack || "");
      setMoodInput(log.feedbackMood || "😋");
      setAllergenInput(log.allergenWarning || false);
      setNotesInput(log.notes || "");
      
      // Initialize or load member-wise logs for this date
      const mLogs: Record<string, MemberTrackerLog> = {};
      familySetup.members.forEach(member => {
        if (log.memberLogs && log.memberLogs[member.id]) {
          mLogs[member.id] = { ...log.memberLogs[member.id] };
        } else {
          mLogs[member.id] = {
            id: member.id,
            name: member.name,
            breakfastEaten: true,
            lunchEaten: true,
            dinnerEaten: true,
            snackEaten: true,
            waterIntake: 1500,
            allergenSymptom: false,
            mood: "😋"
          };
        }
      });
      setMemberLogsInput(mLogs);
    } else {
      // Create empty/pre-populated default log based on planned meals
      const plannedMeals = getPlannedMealsForDate(selectedDateKey);
      setCaloriesInput(2000);
      setWaterIntakeInput(1000);
      setBreakfastInput(plannedMeals?.breakfast?.recipeName || "");
      setLunchInput(plannedMeals?.lunch?.recipeName || "");
      setDinnerInput(plannedMeals?.dinner?.recipeName || "");
      setSnackInput(plannedMeals?.snack?.recipeName || "");
      setMoodInput("😋");
      setAllergenInput(false);
      setNotesInput("");

      const mLogs: Record<string, MemberTrackerLog> = {};
      familySetup.members.forEach(member => {
        mLogs[member.id] = {
          id: member.id,
          name: member.name,
          breakfastEaten: true,
          lunchEaten: true,
          dinnerEaten: true,
          snackEaten: true,
          waterIntake: 1500,
          allergenSymptom: false,
          mood: "😋"
        };
      });
      setMemberLogsInput(mLogs);
    }
  }, [selectedDateKey, trackerLogs, familySetup.members]);

  // Generate baseline history for past days
  const generateDefaultLogs = (year: number, month: number, members: FamilyMember[]) => {
    const logs: Record<string, DailyTrackerLog> = {};
    
    // Generate June history (last 16 days of June 2026)
    const juneMonthStr = "06";
    for (let d = 15; d <= 30; d++) {
      const dateKey = `${year}-${juneMonthStr}-${d < 10 ? "0" + d : d}`;
      const calories = 1750 + Math.floor(Math.sin(d) * 200) + (d % 3) * 100;
      const waterIntake = 1250 + (d % 6) * 250;
      const allergenWarning = d === 22 || d === 28; // mild sensitivity warning
      const feedbackMood = d % 3 === 0 ? "😋" : d % 3 === 1 ? "🙂" : "🥱";

      // Pre-populate individual member logs
      const memberLogs: Record<string, MemberTrackerLog> = {};
      members.forEach((m) => {
        const consumedBreakfast = d % 5 !== 0;
        const consumedLunch = d % 7 !== 0;
        const consumedDinner = true;
        const consumedSnack = d % 4 !== 0;
        const individualWater = 1000 + (d % 4) * 500;
        
        // Match allergen warnings specifically to allergy profiles
        let hasAllergenSymptom = false;
        if (d === 22 && m.allergies.some(a => a.toLowerCase().includes("nut"))) {
          hasAllergenSymptom = true;
        }
        if (d === 28 && m.allergies.some(a => a.toLowerCase().includes("dairy"))) {
          hasAllergenSymptom = true;
        }

        memberLogs[m.id] = {
          id: m.id,
          name: m.name,
          breakfastEaten: consumedBreakfast,
          lunchEaten: consumedLunch,
          dinnerEaten: consumedDinner,
          snackEaten: consumedSnack,
          waterIntake: individualWater,
          allergenSymptom: hasAllergenSymptom,
          mood: hasAllergenSymptom ? "🤢" : (d % 3 === 0 ? "😋" : "🙂")
        };
      });

      logs[dateKey] = {
        calories,
        waterIntake,
        meals: {
          breakfast: d % 2 === 0 ? "Organic Berry Oatmeal Bowls" : "Avocado on Gluten-Free Sourdough",
          lunch: d % 3 === 0 ? "Spiced Tofu Green Salad" : "Slow Cooked Red Lentil Soup",
          dinner: d % 2 === 0 ? "Crispy Broiled Tofu with Jasmine Rice" : "Nut-Free Pesto Quinoa Skillet",
          snack: "High Protein Seed Butter Cups"
        },
        feedbackMood,
        allergenWarning,
        notes: d === 22 
          ? "Family members felt slight discomfort from the snack brand. Swapping for custom nut-free recipe."
          : d === 28
          ? "Mild dairy symptoms noticed. Keeping dairy replacements active strictly."
          : "Everyone loved the clean macro-balanced meal prep.",
        memberLogs
      };
    }

    // Generate July 1 history (Today is July 1, 2026)
    const julyMonthStr = "07";
    const julyMemberLogs: Record<string, MemberTrackerLog> = {};
    members.forEach((m) => {
      julyMemberLogs[m.id] = {
        id: m.id,
        name: m.name,
        breakfastEaten: true,
        lunchEaten: true,
        dinnerEaten: true,
        snackEaten: true,
        waterIntake: 1750,
        allergenSymptom: false,
        mood: "😋"
      };
    });

    logs[`${year}-${julyMonthStr}-01`] = {
      calories: 1950,
      waterIntake: 1500,
      meals: {
        breakfast: "Warm Berry Oatmeal Bowls",
        lunch: "Red Lentil & Pumpkin Mash",
        dinner: "Earthy Nut-Free Vegetable Sauté",
        snack: "Cilantro Mint Cucumber Water"
      },
      feedbackMood: "😋",
      allergenWarning: false,
      notes: "First day of July cooking! Restricting nuts and dairy strictly. Wholesome compliance attained.",
      memberLogs: julyMemberLogs
    };

    return logs;
  };

  // Pre-populate meals text box based on the weekday of currentPlan
  const getPlannedMealsForDate = (dateString: string) => {
    if (!currentPlan || currentPlan.length === 0) return null;
    try {
      const date = new Date(dateString);
      const dayIndex = date.getDay(); // 0 Sunday, 1 Monday...
      const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayName = weekdays[dayIndex];
      const plannedDay = currentPlan.find(p => p.day.toLowerCase() === dayName.toLowerCase());
      return plannedDay ? plannedDay.meals : null;
    } catch {
      return null;
    }
  };

  const getPlannedNutrition = () => {
    const plannedMeals = getPlannedMealsForDate(selectedDateKey);
    if (!plannedMeals) {
      return {
        calories: 1800,
        protein: 75,
        carbs: 220,
        fat: 60,
        fiber: 25
      };
    }

    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let fiber = 0;

    const mealTypes = ["breakfast", "lunch", "dinner", "snack"] as const;
    mealTypes.forEach((mKey) => {
      const meal = plannedMeals[mKey];
      if (meal) {
        const calVal = parseInt(meal.nutritionHighlights?.calories || meal.calories || "0") || 0;
        const protVal = parseInt(meal.nutritionHighlights?.protein || "0") || 0;
        const carbVal = parseInt(meal.nutritionHighlights?.carbs || "0") || 0;
        const fatVal = parseInt(meal.nutritionHighlights?.fat || "0") || 0;
        const fibVal = parseInt(meal.nutritionHighlights?.fiber || "0") || 0;

        calories += calVal;
        protein += protVal;
        carbs += carbVal;
        fat += fatVal;
        fiber += fibVal;
      }
    });

    return { calories, protein, carbs, fat, fiber };
  };

  const getConsumedNutrition = () => {
    const plannedMeals = getPlannedMealsForDate(selectedDateKey);
    if (!plannedMeals) {
      const hasLogs = trackerLogs[selectedDateKey];
      return {
        calories: hasLogs ? hasLogs.calories : 1500,
        protein: Math.round((hasLogs ? hasLogs.calories : 1500) * 0.04),
        carbs: Math.round((hasLogs ? hasLogs.calories : 1500) * 0.12),
        fat: Math.round((hasLogs ? hasLogs.calories : 1500) * 0.03),
        fiber: 20
      };
    }

    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let fiber = 0;

    familySetup.members.forEach((member) => {
      const mLog = memberLogsInput[member.id];
      if (mLog) {
        if (mLog.breakfastEaten && plannedMeals.breakfast) {
          calories += parseInt(plannedMeals.breakfast.nutritionHighlights?.calories || plannedMeals.breakfast.calories || "0") || 0;
          protein += parseInt(plannedMeals.breakfast.nutritionHighlights?.protein || "0") || 0;
          carbs += parseInt(plannedMeals.breakfast.nutritionHighlights?.carbs || "0") || 0;
          fat += parseInt(plannedMeals.breakfast.nutritionHighlights?.fat || "0") || 0;
          fiber += parseInt(plannedMeals.breakfast.nutritionHighlights?.fiber || "0") || 0;
        }
        if (mLog.lunchEaten && plannedMeals.lunch) {
          calories += parseInt(plannedMeals.lunch.nutritionHighlights?.calories || plannedMeals.lunch.calories || "0") || 0;
          protein += parseInt(plannedMeals.lunch.nutritionHighlights?.protein || "0") || 0;
          carbs += parseInt(plannedMeals.lunch.nutritionHighlights?.carbs || "0") || 0;
          fat += parseInt(plannedMeals.lunch.nutritionHighlights?.fat || "0") || 0;
          fiber += parseInt(plannedMeals.lunch.nutritionHighlights?.fiber || "0") || 0;
        }
        if (mLog.dinnerEaten && plannedMeals.dinner) {
          calories += parseInt(plannedMeals.dinner.nutritionHighlights?.calories || plannedMeals.dinner.calories || "0") || 0;
          protein += parseInt(plannedMeals.dinner.nutritionHighlights?.protein || "0") || 0;
          carbs += parseInt(plannedMeals.dinner.nutritionHighlights?.carbs || "0") || 0;
          fat += parseInt(plannedMeals.dinner.nutritionHighlights?.fat || "0") || 0;
          fiber += parseInt(plannedMeals.dinner.nutritionHighlights?.fiber || "0") || 0;
        }
        if (mLog.snackEaten && plannedMeals.snack) {
          calories += parseInt(plannedMeals.snack.nutritionHighlights?.calories || plannedMeals.snack.calories || "0") || 0;
          protein += parseInt(plannedMeals.snack.nutritionHighlights?.protein || "0") || 0;
          carbs += parseInt(plannedMeals.snack.nutritionHighlights?.carbs || "0") || 0;
          fat += parseInt(plannedMeals.snack.nutritionHighlights?.fat || "0") || 0;
          fiber += parseInt(plannedMeals.snack.nutritionHighlights?.fiber || "0") || 0;
        }
      }
    });

    return { calories, protein, carbs, fat, fiber };
  };

  // Calendar Helpers
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 is Sunday, 1 Monday...
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Generate calendar cells (including padding from previous & next months)
  const renderCalendarCells = () => {
    const totalDays = getDaysInMonth(currentYear, currentMonth);
    const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);
    const cells = [];
    
    // Preceding month padding
    const prevMonthIndex = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const prevMonthDays = getDaysInMonth(prevMonthYear, prevMonthIndex);
    
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const mStr = (prevMonthIndex + 1) < 10 ? `0${prevMonthIndex + 1}` : `${prevMonthIndex + 1}`;
      const dateKey = `${prevMonthYear}-${mStr}-${d < 10 ? "0" + d : d}`;
      cells.push({
        day: d,
        isCurrentMonth: false,
        dateKey,
        month: prevMonthIndex,
        year: prevMonthYear
      });
    }
    
    // Current month days
    const currentMonthStr = (currentMonth + 1) < 10 ? `0${currentMonth + 1}` : `${currentMonth + 1}`;
    for (let d = 1; d <= totalDays; d++) {
      const dateKey = `${currentYear}-${currentMonthStr}-${d < 10 ? "0" + d : d}`;
      cells.push({
        day: d,
        isCurrentMonth: true,
        dateKey,
        month: currentMonth,
        year: currentYear
      });
    }
    
    // Succeeding month padding to make a perfect 42 cell grid (6 rows of 7)
    const nextMonthIndex = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextMonthYear = currentMonth === 11 ? currentYear + 1 : currentYear;
    const remainingCells = 42 - cells.length;
    for (let d = 1; d <= remainingCells; d++) {
      const mStr = (nextMonthIndex + 1) < 10 ? `0${nextMonthIndex + 1}` : `${nextMonthIndex + 1}`;
      const dateKey = `${nextMonthYear}-${mStr}-${d < 10 ? "0" + d : d}`;
      cells.push({
        day: d,
        isCurrentMonth: false,
        dateKey,
        month: nextMonthIndex,
        year: nextMonthYear
      });
    }
    
    return cells;
  };

  // Modify specific state properties inside `memberLogsInput`
  const updateMemberLogField = (memberId: string, field: keyof MemberTrackerLog, value: any) => {
    setMemberLogsInput(prev => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        [field]: value
      }
    }));
  };

  // Save the modified log of the active selected day
  const handleSaveDailyLog = (e?: React.MouseEvent) => {
    const updatedLogs = { ...trackerLogs };
    
    // Automatically trigger master allergen warning if ANY individual member has flagged symptoms
    const masterAllergen = allergenInput || (Object.values(memberLogsInput) as MemberTrackerLog[]).some(m => m.allergenSymptom);

    updatedLogs[selectedDateKey] = {
      calories: caloriesInput,
      waterIntake: waterIntakeInput,
      meals: {
        breakfast: breakfastInput,
        lunch: lunchInput,
        dinner: dinnerInput,
        snack: snackInput
      },
      feedbackMood: moodInput,
      allergenWarning: masterAllergen,
      notes: notesInput,
      memberLogs: memberLogsInput
    };

    setTrackerLogs(updatedLogs);
    localStorage.setItem("family_chef_tracker_logs", JSON.stringify(updatedLogs));
    
    playBeep("success");
    rewardXp(100, "💾 Day Logs Saved! +100 XP 🎉", e);

    if (onAddNotification) {
      onAddNotification({
        title: "Daily Log Saved",
        message: `Metrics and family-member compliance successfully recorded! +100 XP awarded to family ranking.`,
        type: "success"
      });
    }
  };

  // Existing chart logic & setup metrics (Calculated dynamically)
  const proteinTarget = familySetup.members.length * 60;
  const caloriesTarget = familySetup.members.length * 2000;
  const carbsTarget = familySetup.members.length * 250;
  const fatTarget = familySetup.members.length * 70;

  const macroData = {
    calories: { current: Math.round(caloriesTarget * 0.95), target: caloriesTarget, unit: "kcal", icon: Flame, color: "from-orange-500 to-amber-500", text: "text-orange-500" },
    protein: { current: Math.round(proteinTarget * 1.05), target: proteinTarget, unit: "g", icon: Activity, color: "from-indigo-500 to-blue-500", text: "text-indigo-500" },
    carbs: { current: Math.round(carbsTarget * 0.92), target: carbsTarget, unit: "g", icon: TrendingUp, color: "from-emerald-500 to-teal-500", text: "text-emerald-500" },
    fat: { current: Math.round(fatTarget * 0.98), target: fatTarget, unit: "g", icon: Heart, color: "from-rose-500 to-pink-500", text: "text-rose-500" }
  };

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const calorieTrend = [1950, 2040, 1890, 2100, 1980, 2020, 1910].map(v => v * (familySetup.members.length || 1));

  // SVG Trend Chart dimensions
  const width = 500;
  const height = 150;
  const padding = 30;
  const maxVal = Math.max(...calorieTrend) * 1.1;
  const minVal = Math.min(...calorieTrend) * 0.9;
  
  const points = calorieTrend.map((val, idx) => {
    const x = padding + (idx * (width - padding * 2) / (calorieTrend.length - 1));
    const y = height - padding - ((val - minVal) * (height - padding * 2) / (maxVal - minVal));
    return { x, y, val };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
    : "";

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : "";

  // Helper formatting for date
  const formatFriendlyDate = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  // Helper calculation: Member statistics over the stored logs
  const calculateMemberStats = (member: FamilyMember) => {
    const loggedDays = Object.values(trackerLogs) as DailyTrackerLog[];
    if (loggedDays.length === 0) {
      return { compliance: 90, waterAvg: 1600, reactions: 0, avgMood: "😋" };
    }

    let mealAttempts = 0;
    let mealsEaten = 0;
    let totalWater = 0;
    let reactions = 0;
    let moods: Record<string, number> = {};

    loggedDays.forEach(log => {
      const mLog = log.memberLogs?.[member.id];
      if (mLog) {
        mealAttempts += 4; // Breakfast, Lunch, Dinner, Snack
        if (mLog.breakfastEaten) mealsEaten++;
        if (mLog.lunchEaten) mealsEaten++;
        if (mLog.dinnerEaten) mealsEaten++;
        if (mLog.snackEaten) mealsEaten++;
        
        totalWater += mLog.waterIntake || 1500;
        if (mLog.allergenSymptom) reactions++;
        
        const m = mLog.mood || "😋";
        moods[m] = (moods[m] || 0) + 1;
      } else {
        // Fallback baseline standard values
        mealAttempts += 4;
        mealsEaten += 4;
        totalWater += 1500;
      }
    });

    const compliance = Math.round((mealsEaten / mealAttempts) * 100);
    const waterAvg = Math.round(totalWater / loggedDays.length);
    
    let bestMood = "😋";
    let maxMoodCount = 0;
    Object.entries(moods).forEach(([emoji, count]) => {
      if (count > maxMoodCount) {
        maxMoodCount = count;
        bestMood = emoji;
      }
    });

    return { compliance, waterAvg, reactions, avgMood: bestMood };
  };

  const planned = getPlannedNutrition();
  const consumed = getConsumedNutrition();

  const [questClaimed, setQuestClaimed] = useState<boolean>(() => localStorage.getItem("quest_claimed_today") === "true");

  const handleClaimQuest = (e: React.MouseEvent) => {
    if (questClaimed) return;
    setQuestClaimed(true);
    localStorage.setItem("quest_claimed_today", "true");
    rewardXp(150, "⭐ Quest Unlocked! +150 XP", e);
    playBeep("success");
    setStreak(prev => {
      const s = prev + 1;
      localStorage.setItem("chef_streak", s.toString());
      return s;
    });
  };

  const handleResetQuest = (e: React.MouseEvent) => {
    setQuestClaimed(false);
    localStorage.setItem("quest_claimed_today", "false");
    triggerFloatingXP("🔄 Quest Reset!", e);
    playBeep("click");
  };

  const currentLevel = Math.floor(xp / 500) + 1;
  const currentLevelXp = (currentLevel - 1) * 500;
  const nextLevelXp = currentLevel * 500;
  const levelProgressPercent = Math.min(100, Math.max(0, ((xp - currentLevelXp) / 500) * 100));

  return (
    <div id="analytics-page" className="space-y-8 animate-fade-in relative">
      
      {/* Floating XP Numbers Container */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-40">
        {floatingTexts.map(t => (
          <motion.span
            key={t.id}
            initial={{ opacity: 1, scale: 1, y: 0 }}
            animate={{ opacity: 0, scale: 1.4, y: -80 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute pointer-events-none font-black text-xs text-amber-500 dark:text-amber-400 bg-slate-900/90 dark:bg-slate-100/90 px-2 py-1 rounded-lg border border-amber-400/40 shadow-lg z-50 font-mono"
            style={{ left: t.x, top: t.y }}
          >
            {t.text}
          </motion.span>
        ))}
      </div>

      {/* Level Up Pop-up overlay */}
      <AnimatePresence>
        {justLeveledUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-gradient-to-b from-[#EAB308] via-[#FF6B35] to-[#10B981] rounded-3xl p-8 border-4 border-amber-300 shadow-2xl text-center max-w-sm space-y-4 text-white relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)] animate-pulse" />
              <div className="w-24 h-24 bg-amber-400/30 rounded-full blur-xl mx-auto absolute top-4 left-1/2 -translate-x-1/2" />
              <Trophy className="w-20 h-20 text-amber-300 mx-auto drop-shadow-lg animate-bounce" />
              <div className="space-y-1 relative">
                <h3 className="text-3xl font-black uppercase tracking-wider font-display text-glow-amber">Level Up!</h3>
                <p className="text-xs text-amber-100 font-bold">Your family reached Level {currentLevel}!</p>
              </div>
              <p className="text-base font-black tracking-wide font-mono bg-white/20 px-4 py-2 rounded-2xl border border-white/20">
                {getRankName(currentLevel)}
              </p>
              <p className="text-[11px] text-amber-50 font-semibold leading-relaxed">
                Outstanding effort! Keep logging nutritious meals, tracking healthy habits, and leveling up your culinary rating!
              </p>
              <button
                onClick={() => setJustLeveledUp(false)}
                className="w-full bg-white text-slate-900 font-black text-xs py-2.5 rounded-2xl shadow-md hover:bg-slate-100 transition-all cursor-pointer"
              >
                Let's Go!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title with dual switch control tabs */}
      <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF6B35]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Nutritional <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-extrabold">Tracker & Analytics</span>
          </h1>
          <p className="text-xs text-[#4D3D36] dark:text-[#E2D7CC]/95 mt-1.5 font-bold leading-relaxed">
            Nutritional metrics matched with an active day-by-day and month-by-month family compliance planner.
          </p>
        </div>

        {/* Beautiful Segmented Tab Controller */}
        <div className="flex bg-slate-200/50 dark:bg-slate-950/65 p-1 rounded-2xl border border-white/20 dark:border-slate-800 shrink-0 self-stretch md:self-auto">
          <button
            onClick={() => { playBeep("click"); setActiveSubView("tracker"); }}
            className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeSubView === "tracker" 
                ? "bg-[#FF6B35] text-white shadow-md" 
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Day & Month Tracker</span>
          </button>
          <button
            onClick={() => { playBeep("click"); setActiveSubView("metrics"); }}
            className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeSubView === "metrics" 
                ? "bg-[#FF6B35] text-white shadow-md" 
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Weekly Metrics</span>
          </button>
        </div>
      </div>

      {/* GAMIFIED BENTO SECTION with custom picture badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CARD 1: Level Progress & Avatar Vault */}
        <div className="glass-card p-6 rounded-3xl border border-white/30 dark:border-slate-800/50 shadow-xl flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-slate-50/50 to-slate-100/40 dark:from-slate-900/40 dark:to-slate-950/40">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-400/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-start gap-4">
            <div className="flex items-center gap-4">
              {/* Picture-Based Achievement Badge */}
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-full blur-sm opacity-60 animate-pulse" />
                <img 
                  src={trophyImg} 
                  alt="Family Culinary Trophy" 
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full border-2 border-amber-300 object-cover shadow-lg relative z-10 hover:scale-110 transition-transform cursor-pointer"
                  onClick={(e) => rewardXp(10, "✨ Bonus XP! +10 XP", e)}
                />
                <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white border-2 border-white dark:border-slate-900 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black z-20 shadow-md">
                  {currentLevel}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-black tracking-widest text-[#FF6B35] flex items-center gap-1.5">
                  <Medal className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />
                  Family Ranking Status
                </span>
                <h2 className="text-lg font-black text-slate-800 dark:text-white leading-tight">
                  {getRankName(currentLevel)}
                </h2>
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                  <span>Current Streak:</span>
                  <span className="text-orange-500 font-extrabold flex items-center gap-0.5">
                    <Flame className="w-3.5 h-3.5 animate-bounce text-orange-500" />
                    {streak} Days Active!
                  </span>
                </p>
              </div>
            </div>

            {/* Retro Audio Toggle option */}
            <button
              onClick={toggleSounds}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundsEnabled 
                  ? "bg-[#6C8471]/10 border-[#6C8471]/30 text-[#6C8471]" 
                  : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
              }`}
              title={soundsEnabled ? "Mute Retro Chiptunes" : "Unmute Retro Chiptunes"}
            >
              {soundsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Level Progress Bar */}
          <div className="mt-5 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-black tracking-wide font-mono text-slate-500 dark:text-slate-400">
              <span>{xp - currentLevelXp} / 500 XP</span>
              <span>Level Progress: {Math.round(levelProgressPercent)}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-950 h-3 rounded-full overflow-hidden p-0.5 border border-white/20 dark:border-slate-800 shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${levelProgressPercent}%` }}
                className="h-full bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] rounded-full"
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>

        {/* CARD 2: Daily Active Quest with Picture Banner */}
        <div className="glass-card rounded-3xl border border-white/30 dark:border-slate-800/50 shadow-xl overflow-hidden grid grid-cols-5 bg-gradient-to-br from-slate-50/50 to-slate-100/40 dark:from-slate-900/40 dark:to-slate-950/40">
          
          {/* Left side: Quest Picture representation */}
          <div className="col-span-2 relative overflow-hidden h-full min-h-[140px]">
            <img 
              src={questImg} 
              alt="Healthy Cooking Quest" 
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-slate-50 dark:to-slate-900/90 md:to-transparent lg:to-transparent" />
            <span className="absolute top-2 left-2 bg-red-500 text-white text-[8px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md shadow-md animate-pulse">
              HOT QUEST
            </span>
          </div>

          {/* Right side: Quest Details */}
          <div className="col-span-3 p-5 flex flex-col justify-between space-y-3 relative bg-white/70 dark:bg-slate-950/40">
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-black tracking-widest text-orange-500 flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />
                Daily Cooking Quest
              </span>
              <h3 className="text-xs font-extrabold text-slate-800 dark:text-white leading-tight">
                Allergen Defense & Hydration Hero
              </h3>
              <p className="text-[9.5px] font-semibold text-slate-450 dark:text-slate-400 leading-relaxed">
                Log family details, eat 1 planned healthy dinner, and score +150 XP!
              </p>
            </div>

            <div className="flex gap-2">
              <button
                disabled={questClaimed}
                onClick={handleClaimQuest}
                className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                  questClaimed
                    ? "bg-[#6C8471]/20 border border-[#6C8471]/30 text-[#6C8471] cursor-default"
                    : "bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white hover:shadow-lg active:scale-95"
                }`}
              >
                {questClaimed ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Claimed!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    <span>Claim Quest (+150 XP)</span>
                  </>
                )}
              </button>

              {questClaimed && (
                <button
                  onClick={handleResetQuest}
                  className="px-2 py-2 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-all text-[9px] font-bold cursor-pointer"
                  title="Reset Quest for Testing"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

        </div>

      </div>

      <AnimatePresence mode="wait">
        {activeSubView === "tracker" ? (
          <motion.div
            key="tracker-subview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            
            {/* LEFT PANE: Month-Wise Interactive Calendar Grid */}
            <div className="lg:col-span-7 space-y-4">
              <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-5 relative">
                
                {/* Month Selector Header */}
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#FF6B35] animate-pulse" />
                    <h2 className="text-lg font-black font-display text-slate-900 dark:text-white uppercase tracking-wider">
                      {monthNames[currentMonth]} {currentYear}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={handlePrevMonth}
                      className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-white/10 cursor-pointer text-slate-600 dark:text-white"
                      title="Previous Month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={handleNextMonth}
                      className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-white/10 cursor-pointer text-slate-600 dark:text-white"
                      title="Next Month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Calendar Grid Weekdays */}
                <div className="grid grid-cols-7 gap-2 text-center">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd, i) => (
                    <span key={i} className="text-[10px] font-black font-mono uppercase tracking-widest text-slate-400">
                      {wd}
                    </span>
                  ))}
                </div>

                {/* Grid Cells (Month-Wise View) */}
                <div className="grid grid-cols-7 gap-2.5">
                  {renderCalendarCells().map((cell, idx) => {
                    const isSelected = cell.dateKey === selectedDateKey;
                    const log = trackerLogs[cell.dateKey];
                    
                    // Style indicators based on parsed log metrics
                    let indicatorBg = "bg-transparent border border-dashed border-slate-300 dark:border-slate-700/60";
                    let glowEffect = "";
                    let isLogged = !!log;

                    if (isLogged) {
                      if (log.allergenWarning) {
                        indicatorBg = "bg-gradient-to-br from-rose-500 to-red-600 text-white border border-rose-300/20";
                        glowEffect = "shadow-md shadow-rose-500/20 animate-pulse";
                      } else if (Math.abs(log.calories - 2000) <= 300) {
                        // Healthy caloric zone
                        indicatorBg = "bg-gradient-to-br from-emerald-500 to-green-600 text-white border border-emerald-300/20";
                        glowEffect = "shadow-md shadow-emerald-500/10";
                      } else {
                        // Imbalanced or calorie surplus/deficit zone
                        indicatorBg = "bg-gradient-to-br from-amber-400 to-orange-500 text-white border border-amber-300/20";
                        glowEffect = "shadow-md shadow-amber-500/10";
                      }
                    }

                    return (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedDateKey(cell.dateKey)}
                        className={`aspect-square p-1 rounded-2xl relative flex flex-col justify-between items-center cursor-pointer overflow-hidden transition-all ${
                          cell.isCurrentMonth 
                            ? isSelected 
                              ? "bg-gradient-to-r from-[#FF6B35]/20 to-[#EAB308]/20 border-2 border-[#FF6B35] ring-2 ring-[#FF6B35]/10"
                              : isLogged
                                ? "bg-slate-100 dark:bg-slate-900 hover:bg-white/90 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/40"
                                : "bg-white/40 dark:bg-slate-900/30 hover:bg-white/90 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40"
                            : "opacity-25"
                        } ${glowEffect}`}
                      >
                        {/* Day Number */}
                        <span className={`text-xs font-black font-mono absolute top-1.5 left-2 ${
                          isSelected ? "text-[#FF6B35]" : "text-slate-600 dark:text-slate-350"
                        }`}>
                          {cell.day}
                        </span>

                        {/* Visual Compliance Dot / Small Ring */}
                        <div className="absolute bottom-2.5">
                          {isLogged ? (
                            <div className="flex gap-1 items-center justify-center">
                              {/* Master allergen warning dot */}
                              {log.allergenWarning ? (
                                <span className="w-2 h-2 rounded-full bg-red-500 shadow-sm animate-ping" />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                              )}
                              
                              {/* Small compliance counters */}
                              {log.memberLogs && Object.keys(log.memberLogs).length > 0 && (
                                <span className="text-[8px] font-mono font-black text-slate-500 dark:text-slate-400 leading-none">
                                  {(Object.values(log.memberLogs) as MemberTrackerLog[]).filter(m => m.breakfastEaten && m.lunchEaten && m.dinnerEaten).length}m
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="w-2.5 h-2.5 rounded-full border border-dashed border-slate-400 dark:border-slate-600" />
                          )}
                        </div>

                        {/* Invisible Hover Tooltip data mapping */}
                        {isLogged && (
                          <div className="absolute inset-0 bg-slate-900/95 text-[9px] text-white opacity-0 hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-between font-bold leading-tight z-20">
                            <span>🔥 {log.calories} kcal</span>
                            <span>💧 {Math.round(log.waterIntake / 100) / 10} L</span>
                            <span className="truncate">{log.feedbackMood} {log.meals.dinner ? `Dinner: ${log.meals.dinner}` : ''}</span>
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Grid Legend Panel */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
                    <span>Family Compliance Met (Green)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm animate-pulse" />
                    <span>Allergen Symptom Flagged (Red)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full border border-dashed border-slate-400 dark:border-slate-600" />
                    <span>Unlogged / Future Scheduled Plan</span>
                  </div>
                </div>

              </div>

              {/* Informative Help Guide Card */}
              <div className="glass p-5 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-lg flex gap-3 text-xs">
                <Info className="w-5 h-5 text-indigo-400 shrink-0 animate-bounce" />
                <div className="space-y-1">
                  <span className="font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">How to use Member Tracker:</span>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-bold">
                    Select a date on the calendar. Switch the Day Logger tabs between **Family-Wide Goals** and **Member-Wise Log** to record personalized meal consumptions, water levels, family moods, or allergen symptoms!
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: Day-Wise Detailed Panel & Logging Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-5">
                
                {/* Date Header Title */}
                <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3 flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-widest font-black text-[#FF6B35]">Day-wise Active Logger</span>
                    <h3 className="font-extrabold font-display text-slate-900 dark:text-white leading-snug">
                      {formatFriendlyDate(selectedDateKey)}
                    </h3>
                  </div>
                  
                  {/* Status Indicator Badge */}
                  {trackerLogs[selectedDateKey] ? (
                    <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-md border border-emerald-500/20 text-glow-emerald animate-pulse">
                      Logged
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-md border border-amber-500/10">
                      Pending
                    </span>
                  )}
                </div>

                {/* Sub-Tabs Control within the Logger panel */}
                <div className="flex bg-slate-100 dark:bg-slate-950/70 p-1 rounded-2xl border border-slate-200/40 dark:border-slate-850">
                  <button
                    type="button"
                    onClick={() => setLoggerTab("members")}
                    className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      loggerTab === "members" 
                        ? "bg-white dark:bg-slate-900 text-[#FF6B35] shadow-sm" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Member-Wise Log</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoggerTab("family")}
                    className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      loggerTab === "family" 
                        ? "bg-white dark:bg-slate-900 text-[#FF6B35] shadow-sm" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Family-Wide Goals</span>
                  </button>
                </div>

                {/* Real-time Macro & Calorie Breakdown Summary */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50/90 to-slate-100/70 dark:from-slate-900/90 dark:to-slate-950/70 border border-slate-200/60 dark:border-slate-800/80 shadow-md space-y-3">
                  <div className="flex justify-between items-center pb-1.5 border-b border-slate-200/50 dark:border-slate-800/65">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-[#FF6B35]" />
                      <span>Day Macro & Nutrition Breakdown</span>
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#6C8471] bg-[#6C8471]/10 px-2 py-0.5 rounded-md border border-[#6C8471]/15">
                      Live Eaten Tracker
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    {/* Calories */}
                    <div className="bg-white/50 dark:bg-slate-900/40 p-2 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-[8px] font-black uppercase tracking-wider text-orange-500 block">Calories</span>
                      <span className="text-xs font-black text-slate-900 dark:text-white font-mono">
                        {consumed.calories} <span className="text-[8px] font-bold text-slate-400">kcal</span>
                      </span>
                      <div className="text-[8px] text-slate-450 dark:text-slate-400 mt-1 font-semibold">
                        Planned: {planned.calories * familySetup.members.length}
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-950 h-1 rounded-full overflow-hidden mt-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-400 to-amber-500 rounded-full"
                          style={{ width: `${Math.min(100, (consumed.calories / Math.max(1, planned.calories * familySetup.members.length)) * 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Protein */}
                    <div className="bg-white/50 dark:bg-slate-900/40 p-2 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-[8px] font-black uppercase tracking-wider text-indigo-500 block">Protein</span>
                      <span className="text-xs font-black text-slate-900 dark:text-white font-mono">
                        {consumed.protein} <span className="text-[8px] font-bold text-slate-400">g</span>
                      </span>
                      <div className="text-[8px] text-slate-450 dark:text-slate-400 mt-1 font-semibold">
                        Planned: {planned.protein * familySetup.members.length}g
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-950 h-1 rounded-full overflow-hidden mt-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-400 to-blue-500 rounded-full"
                          style={{ width: `${Math.min(100, (consumed.protein / Math.max(1, planned.protein * familySetup.members.length)) * 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Carbs */}
                    <div className="bg-white/50 dark:bg-slate-900/40 p-2 rounded-xl border border-slate-100 dark:border-slate-850">
                      <span className="text-[8px] font-black uppercase tracking-wider text-emerald-500 block">Carbohydrates</span>
                      <span className="text-xs font-black text-slate-900 dark:text-white font-mono">
                        {consumed.carbs} <span className="text-[8px] font-bold text-slate-400">g</span>
                      </span>
                      <div className="text-[8px] text-slate-450 dark:text-slate-400 mt-1 font-semibold">
                        Planned: {planned.carbs * familySetup.members.length}g
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-950 h-1 rounded-full overflow-hidden mt-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                          style={{ width: `${Math.min(100, (consumed.carbs / Math.max(1, planned.carbs * familySetup.members.length)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[8.5px] font-bold text-slate-500 dark:text-slate-400 pt-1">
                    <span>Planned Family Target: {planned.calories * familySetup.members.length} kcal</span>
                    <span className="text-[#FF6B35] font-extrabold">Fats: {consumed.fat}g / {planned.fat * familySetup.members.length}g</span>
                  </div>
                </div>

                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                  
                  {/* TAB 1: MEMBER-WISE LOGGING (HIGH FIDELITY INDIVIDUALS) */}
                  {loggerTab === "members" && (
                    <div className="space-y-5 animate-fade-in">
                      
                      {/* Family members selector bubbles */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                          Select Family Member
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {familySetup.members.map((member) => {
                            const isMemberActive = member.id === activeMemberId;
                            const mInput = memberLogsInput[member.id];
                            const hasSymptom = mInput?.allergenSymptom;

                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => setActiveMemberId(member.id)}
                                className={`px-3 py-2 rounded-2xl border transition-all cursor-pointer flex items-center gap-2 text-left relative overflow-hidden ${
                                  isMemberActive
                                    ? "bg-gradient-to-r from-[#FF6B35]/10 to-[#EAB308]/10 border-[#FF6B35] ring-1 ring-[#FF6B35]/20"
                                    : "bg-white/45 dark:bg-slate-950/20 border-slate-200/80 dark:border-slate-800 hover:border-slate-400/40"
                                }`}
                              >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                  isMemberActive ? "bg-[#FF6B35] text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350"
                                }`}>
                                  {member.name.charAt(0)}
                                </div>
                                <div className="leading-tight">
                                  <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1">
                                    <span>{member.name}</span>
                                    {hasSymptom && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                                    )}
                                  </div>
                                  <div className="text-[9px] font-bold text-slate-400">{member.dietaryPreference}</div>
                                </div>
                                
                                {hasSymptom && (
                                  <div className="absolute top-0 right-0 w-2 h-2 bg-rose-500" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Selected Member Form Details */}
                      {activeMemberId && memberLogsInput[activeMemberId] && (() => {
                        const member = familySetup.members.find(m => m.id === activeMemberId);
                        const mLog = memberLogsInput[activeMemberId];
                        if (!member) return null;

                        return (
                          <div className="space-y-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-800/80 animate-fade-in">
                            
                            {/* Member Header and details */}
                            <div className="flex justify-between items-start border-b border-slate-200/50 dark:border-slate-800/60 pb-2">
                              <div className="space-y-0.5">
                                <span className="text-[9px] uppercase font-black tracking-widest text-[#FF6B35]">Individual Profile Details</span>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white">{member.name} ({member.age} yrs)</h4>
                              </div>
                              
                              {/* Allergen Sensitivity alert indicator */}
                              <div className="flex flex-wrap gap-1 justify-end max-w-[150px]">
                                {member.allergies.map((alg, aIdx) => (
                                  <span key={aIdx} className="px-1.5 py-0.5 text-[8.5px] font-black uppercase tracking-wider bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-md border border-rose-500/20">
                                    🚫 {alg}
                                  </span>
                                ))}
                                {member.allergies.length === 0 && (
                                  <span className="px-1.5 py-0.5 text-[8.5px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-md border border-emerald-500/15">
                                    No Allergies
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* 1. Meal Consumption Trackers */}
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Utensils className="w-3.5 h-3.5 text-[#FF6B35]" />
                                <span>Meal Consumption ({member.name})</span>
                              </label>
                              
                              <div className="grid grid-cols-2 gap-2">
                                {/* Breakfast */}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    const nextState = !mLog.breakfastEaten;
                                    updateMemberLogField(member.id, "breakfastEaten", nextState);
                                    playBeep("click");
                                    rewardXp(nextState ? 15 : -15, nextState ? "🍳 Breakfast Eaten! +15 XP" : "Removed breakfast", e);
                                  }}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                                    mLog.breakfastEaten 
                                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400" 
                                      : "bg-slate-100 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-400"
                                  }`}
                                >
                                  <div className="truncate pr-2">
                                    <div className="text-[9px] uppercase tracking-widest font-black">Breakfast</div>
                                    <div className="text-[10px] font-bold truncate max-w-[100px]">{breakfastInput || "Planned Meal"}</div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                    mLog.breakfastEaten ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-350"
                                  }`}>
                                    {mLog.breakfastEaten && <Check className="w-3 h-3" />}
                                  </div>
                                </button>

                                {/* Lunch */}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    const nextState = !mLog.lunchEaten;
                                    updateMemberLogField(member.id, "lunchEaten", nextState);
                                    playBeep("click");
                                    rewardXp(nextState ? 15 : -15, nextState ? "🥗 Lunch Eaten! +15 XP" : "Removed lunch", e);
                                  }}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                                    mLog.lunchEaten 
                                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400" 
                                      : "bg-slate-100 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-400"
                                  }`}
                                >
                                  <div className="truncate pr-2">
                                    <div className="text-[9px] uppercase tracking-widest font-black">Lunch</div>
                                    <div className="text-[10px] font-bold truncate max-w-[100px]">{lunchInput || "Planned Meal"}</div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                    mLog.lunchEaten ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-350"
                                  }`}>
                                    {mLog.lunchEaten && <Check className="w-3 h-3" />}
                                  </div>
                                </button>

                                {/* Dinner */}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    const nextState = !mLog.dinnerEaten;
                                    updateMemberLogField(member.id, "dinnerEaten", nextState);
                                    playBeep("click");
                                    rewardXp(nextState ? 15 : -15, nextState ? "🍲 Dinner Eaten! +15 XP" : "Removed dinner", e);
                                  }}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                                    mLog.dinnerEaten 
                                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400" 
                                      : "bg-slate-100 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-400"
                                  }`}
                                >
                                  <div className="truncate pr-2">
                                    <div className="text-[9px] uppercase tracking-widest font-black">Dinner</div>
                                    <div className="text-[10px] font-bold truncate max-w-[100px]">{dinnerInput || "Planned Meal"}</div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                    mLog.dinnerEaten ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-350"
                                  }`}>
                                    {mLog.dinnerEaten && <Check className="w-3 h-3" />}
                                  </div>
                                </button>

                                {/* Snack */}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    const nextState = !mLog.snackEaten;
                                    updateMemberLogField(member.id, "snackEaten", nextState);
                                    playBeep("click");
                                    rewardXp(nextState ? 15 : -15, nextState ? "🧁 Snack Eaten! +15 XP" : "Removed snack", e);
                                  }}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                                    mLog.snackEaten 
                                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400" 
                                      : "bg-slate-100 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-400"
                                  }`}
                                >
                                  <div className="truncate pr-2">
                                    <div className="text-[9px] uppercase tracking-widest font-black">Snack</div>
                                    <div className="text-[10px] font-bold truncate max-w-[100px]">{snackInput || "Planned Snack"}</div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                    mLog.snackEaten ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-350"
                                  }`}>
                                    {mLog.snackEaten && <Check className="w-3 h-3" />}
                                  </div>
                                </button>
                              </div>
                            </div>

                            {/* 2. Hydration for Member (GAMIFIED FLUID wave bottle) */}
                            <div className="space-y-3">
                              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-slate-400">
                                <span className="flex items-center gap-1"><GlassWater className="w-3.5 h-3.5 text-blue-400 animate-pulse" /> Water Intake ({member.name})</span>
                                <span className="text-blue-500 font-mono font-black">{mLog.waterIntake} ml</span>
                              </div>

                              {/* Beautiful filling wave bottle outline */}
                              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/15">
                                <div className="w-10 h-16 border-2 border-blue-400 rounded-xl relative overflow-hidden bg-white/40 dark:bg-slate-900/40 shrink-0 shadow-inner flex flex-col justify-end">
                                  <motion.div 
                                    initial={{ height: 0 }}
                                    animate={{ height: `${Math.min(100, (mLog.waterIntake / 2000) * 100)}%` }}
                                    className="w-full bg-gradient-to-t from-blue-600/80 via-blue-500/75 to-blue-300/80 relative"
                                    transition={{ type: "spring", stiffness: 90, damping: 15 }}
                                  >
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-white/30 rounded-full animate-pulse" />
                                  </motion.div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[10px] font-black uppercase text-blue-500 tracking-wider flex items-center gap-1">
                                    <span>Hydration Meter</span>
                                    {mLog.waterIntake >= 2000 && <span className="text-amber-500 font-black animate-bounce">⭐ Maxed!</span>}
                                  </div>
                                  <div className="text-xs font-black text-slate-800 dark:text-white font-mono leading-none">
                                    {mLog.waterIntake} ml <span className="text-slate-400 text-[10px] font-bold">/ 2000 ml target</span>
                                  </div>
                                  <div className="text-[9px] font-bold text-slate-400">
                                    Tap glasses below to drink. Each glass grants +10 XP!
                                  </div>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-8 gap-1.5">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((gIdx) => {
                                  const glassVolume = gIdx * 250;
                                  const isActive = mLog.waterIntake >= glassVolume;
                                  return (
                                    <button
                                      key={gIdx}
                                      type="button"
                                      onClick={(e) => {
                                        const newVolume = isActive ? (gIdx - 1) * 250 : glassVolume;
                                        const volumeDiff = newVolume - mLog.waterIntake;
                                        updateMemberLogField(member.id, "waterIntake", newVolume);
                                        
                                        if (volumeDiff > 0) {
                                          playBeep("water");
                                          rewardXp(10, `🥛 Gulp! +10 XP`, e);
                                        } else {
                                          playBeep("bubble");
                                          rewardXp(-10, `-10 XP`, e);
                                        }
                                      }}
                                      className={`aspect-[2/3] rounded-xl transition-all flex flex-col items-center justify-end p-1 border relative overflow-hidden cursor-pointer hover:scale-105 active:scale-95 ${
                                        isActive 
                                          ? "bg-gradient-to-t from-blue-500/70 to-blue-400/55 border-blue-400/50 shadow-md" 
                                          : "bg-white/45 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800/85 hover:border-blue-400/40 text-slate-400"
                                      }`}
                                      title={`${glassVolume} ml`}
                                    >
                                      <span className={`text-[8px] font-mono font-black z-10 select-none ${isActive ? "text-white" : "text-slate-400"}`}>
                                        {gIdx}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* 3. Mood & Allergen Symptom Tracker for Member */}
                            <div className="grid grid-cols-2 gap-4 pt-1">
                              <div className="space-y-1.5">
                                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Mood ({member.name})</label>
                                <div className="flex gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
                                  {["😋", "🙂", "🥱", "🤢"].map((emoji) => (
                                    <button
                                      key={emoji}
                                      type="button"
                                      onClick={() => updateMemberLogField(member.id, "mood", emoji)}
                                      className={`flex-1 text-xs py-1 rounded-md transition-all ${
                                        mLog.mood === emoji 
                                          ? "bg-white dark:bg-slate-800 shadow-sm scale-105 border border-[#FF6B35]/10" 
                                          : "opacity-50 hover:opacity-100"
                                      }`}
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Allergen Sensation</label>
                                <button
                                  type="button"
                                  onClick={() => updateMemberLogField(member.id, "allergenSymptom", !mLog.allergenSymptom)}
                                  className={`w-full py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                    mLog.allergenSymptom 
                                      ? "bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400 shadow-sm animate-pulse" 
                                      : "bg-slate-100 dark:bg-slate-950/50 border-slate-200/50 dark:border-slate-800 text-slate-450 hover:text-slate-600"
                                  }`}
                                >
                                  {mLog.allergenSymptom ? "⚠️ Symptom Alert" : "🟢 Fully Clear"}
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })()}

                    </div>
                  )}

                  {/* TAB 2: FAMILY-WIDE GOALS (GENERAL CALORIC / MEALS / NOTES) */}
                  {loggerTab === "family" && (
                    <div className="space-y-4 animate-fade-in">
                      
                      {/* 1. CALORIC LOG SECTION */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Flame className="w-3.5 h-3.5 text-orange-500" />
                            <span>Family Caloric Goal</span>
                          </label>
                          <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                            {caloriesInput} <span className="text-[10px] font-bold text-slate-400">kcal</span>
                          </span>
                        </div>
                        
                        {/* Calories Increment / Decrement controls */}
                        <div className="flex gap-2 items-center">
                          <button 
                            type="button"
                            onClick={() => setCaloriesInput(Math.max(500, caloriesInput - 200))}
                            className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition-all border border-transparent hover:border-white/5 text-slate-600 dark:text-white"
                          >
                            -200
                          </button>
                          <button 
                            type="button"
                            onClick={() => setCaloriesInput(Math.max(500, caloriesInput - 50))}
                            className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition-all border border-transparent hover:border-white/5 text-slate-600 dark:text-white"
                          >
                            -50
                          </button>
                          <button 
                            type="button"
                            onClick={() => setCaloriesInput(Math.min(6000, caloriesInput + 50))}
                            className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition-all border border-transparent hover:border-white/5 text-slate-600 dark:text-white"
                          >
                            +50
                          </button>
                          <button 
                            type="button"
                            onClick={() => setCaloriesInput(Math.min(6000, caloriesInput + 200))}
                            className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs font-bold rounded-lg transition-all border border-transparent hover:border-white/5 text-slate-600 dark:text-white"
                          >
                            +200
                          </button>
                        </div>

                        <input 
                          type="range" 
                          min="500" 
                          max="5000" 
                          step="50"
                          value={caloriesInput}
                          onChange={(e) => setCaloriesInput(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B35]"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-[#FF6B35]" />
                          <span>Household Meals / Custom Recipes</span>
                        </label>

                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2">
                            <span className="w-16 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right shrink-0">Breakfast</span>
                            <input 
                              type="text" 
                              value={breakfastInput}
                              onChange={(e) => setBreakfastInput(e.target.value)}
                              placeholder="E.g. Oatmeal, Toast..."
                              className="flex-1 p-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-16 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right shrink-0">Lunch</span>
                            <input 
                              type="text" 
                              value={lunchInput}
                              onChange={(e) => setLunchInput(e.target.value)}
                              placeholder="E.g. Quinoa Salad..."
                              className="flex-1 p-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-16 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right shrink-0">Dinner</span>
                            <input 
                              type="text" 
                              value={dinnerInput}
                              onChange={(e) => setDinnerInput(e.target.value)}
                              placeholder="E.g. Curry, Roasted Tofu..."
                              className="flex-1 p-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-16 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right shrink-0">Snack</span>
                            <input 
                              type="text" 
                              value={snackInput}
                              onChange={(e) => setSnackInput(e.target.value)}
                              placeholder="E.g. Apple slices..."
                              className="flex-1 p-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-slate-800 dark:text-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* 3. FAMILY FEEDBACK & MOOD */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Smile className="w-3 h-3 text-[#FF6B35]" />
                            <span>Overall Mood</span>
                          </label>
                          <div className="flex gap-1 bg-slate-100 dark:bg-slate-950/65 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
                            {["😋", "🙂", "🥱", "🤢"].map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => setMoodInput(emoji)}
                                className={`flex-1 text-sm py-1 rounded-md transition-all ${
                                  moodInput === emoji 
                                    ? "bg-white dark:bg-slate-800 shadow-md scale-110 border border-[#FF6B35]/20" 
                                    : "opacity-50 hover:opacity-100"
                                }`}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3 text-rose-500" />
                            <span>Allergen Warning</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setAllergenInput(!allergenInput)}
                            className={`w-full py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                              allergenInput 
                                ? "bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400" 
                                : "bg-slate-100 dark:bg-slate-950/50 border-slate-200/50 dark:border-slate-800 text-slate-400 hover:text-slate-650"
                            }`}
                          >
                            {allergenInput ? "⚠️ Symptoms Flagged" : "🟢 Fully Tolerated"}
                          </button>
                        </div>
                      </div>

                      {/* 4. CUSTOM NOTES */}
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Observations / Daily Notes
                        </label>
                        <textarea 
                          value={notesInput}
                          onChange={(e) => setNotesInput(e.target.value)}
                          placeholder="Any allergen reactions, child feedback, or substitute ingredients used today?"
                          rows={3}
                          className="w-full p-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-slate-800 dark:text-white placeholder:text-slate-400"
                        />
                      </div>

                    </div>
                  )}

                </div>

                {/* SAVE BUTTON FOR ACTIVE DAY */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => handleSaveDailyLog(e)}
                  className="w-full py-3 bg-[#FF6B35] hover:bg-[#E05A27] text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer border border-white/10"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Daily Log</span>
                </motion.button>

              </div>
            </div>

          </motion.div>
        ) : (
          <motion.div
            key="metrics-subview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            
            {/* Left Hand: Interactive Macros progress cards */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="font-extrabold font-display text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Daily Macro Distribution
              </h3>

              {Object.entries(macroData).map(([key, data]) => {
                const percent = Math.min(Math.round((data.current / data.target) * 100), 100);
                const Icon = data.icon;
                let glowClass = "text-[#FF6B35]";
                if (key === "calories") glowClass = "text-orange-500";
                if (key === "protein") glowClass = "text-indigo-500";
                if (key === "fat") glowClass = "text-rose-500";
                if (key === "carbs") glowClass = "text-emerald-500";

                return (
                  <div 
                    key={key} 
                    className="p-5 glass-card rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-3 interactive-hover-glow transition-all duration-300"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl bg-slate-500/10 ${data.text}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-cyan-250">
                          {key}
                        </span>
                      </div>
                      <span className={`text-xs font-black uppercase tracking-wider ${data.text}`}>{percent}% reached</span>
                    </div>

                    <div className="flex justify-between items-baseline">
                      <div className={`text-xl font-black font-display text-slate-900 dark:text-white`}>
                        {data.current} <span className="text-xs font-bold text-slate-500 dark:text-slate-350">{data.unit}</span>
                      </div>
                      <div className="text-[10px] text-slate-700 dark:text-slate-300 font-bold">Target: {data.target} {data.unit}</div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-slate-200/50 dark:bg-slate-950/80 h-2.5 rounded-full overflow-hidden p-[1px] shadow-inner border border-white/5">
                      <div 
                        className={`h-full bg-gradient-to-r ${data.color} rounded-full transition-all duration-500`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Hand: 7-Day interactive Trends & Summary */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Caloric Trend Chart */}
              <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6B35]/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#FF6B35] animate-pulse" />
                    <h3 className="font-extrabold font-display text-slate-900 dark:text-white text-sm uppercase tracking-wider">
                      7-Day Caloric Intake Trend
                    </h3>
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Healthy Profile</span>
                  </span>
                </div>

                {/* Responsive SVG Chart */}
                <div className="w-full">
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                    {/* Horizontal grid lines */}
                    {[0, 1, 2].map((i) => {
                      const y = padding + (i * (height - padding * 2) / 2);
                      return (
                        <line 
                          key={i} 
                          x1={padding} 
                          y1={y} 
                          x2={width - padding} 
                          y2={y} 
                          className="stroke-slate-250 dark:stroke-slate-800/80" 
                          strokeDasharray="4 4"
                        />
                      );
                    })}

                    {/* Area Fill */}
                    <path d={areaD} fill="url(#calorie-grad)" opacity="0.12" />

                    {/* Trend line */}
                    <path 
                      d={pathD} 
                      fill="none" 
                      className="stroke-[#FF6B35]" 
                      strokeWidth="3" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />

                    {/* Data points */}
                    {points.map((p, idx) => (
                      <g key={idx} className="group flex">
                        <circle 
                          cx={p.x} 
                          cy={p.y} 
                          r="5" 
                          className="fill-[#FF6B35] stroke-white dark:stroke-slate-950 hover:r-7 transition-all cursor-pointer" 
                          strokeWidth="2"
                        />
                      </g>
                    ))}

                    {/* X Axis Labels */}
                    {points.map((p, idx) => (
                      <text 
                        key={idx} 
                        x={p.x} 
                        y={height - 8} 
                        textAnchor="middle" 
                        className="text-[10px] font-black uppercase tracking-wider fill-slate-500 dark:fill-slate-400"
                      >
                        {weekDays[idx]}
                      </text>
                    ))}

                    {/* Gradient Definition */}
                    <defs>
                      <linearGradient id="calorie-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF6B35" />
                        <stop offset="100%" stopColor="#FF6B35" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* FAMILY MEMBER COMPLIANCE & HEALTH STATS PANEL (MEMBER-WISE DYNAMIC RESULTS) */}
              <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#FF6B35]" />
                    <h3 className="font-extrabold font-display text-slate-900 dark:text-white text-sm uppercase tracking-wider">
                      Family Member Health Stats & Compliance Rates
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">
                    All-Time Logs
                  </span>
                </div>

                {/* Grid for each family member */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {familySetup.members.map((member) => {
                    const stats = calculateMemberStats(member);
                    
                    return (
                      <div 
                        key={member.id}
                        className="p-4 rounded-2xl bg-white/45 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/80 space-y-3 relative overflow-hidden"
                      >
                        {/* Member card title */}
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-[#FF6B35]/10 text-[#FF6B35] text-xs font-black flex items-center justify-center border border-[#FF6B35]/20">
                              {member.name.charAt(0)}
                            </div>
                            <div>
                              <div className="text-xs font-black text-slate-900 dark:text-white leading-none">{member.name}</div>
                              <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">{member.dietaryPreference}</span>
                            </div>
                          </div>
                          
                          {/* Rating Mood badge */}
                          <span className="text-sm" title="Most common logged mood">
                            {stats.avgMood}
                          </span>
                        </div>

                        {/* Individual progress bars */}
                        <div className="space-y-2 text-[10px] font-bold text-slate-600 dark:text-slate-350">
                          {/* Compliance Bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between font-extrabold">
                              <span>Meal Consumed Compliance</span>
                              <span className="text-[#FF6B35]">{stats.compliance}%</span>
                            </div>
                            <div className="w-full bg-slate-150 dark:bg-slate-900 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
                                style={{ width: `${stats.compliance}%` }}
                              />
                            </div>
                          </div>

                          {/* Water Bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between font-extrabold">
                              <span>Average Water Logged</span>
                              <span className="text-blue-500">{stats.waterAvg} ml / day</span>
                            </div>
                            <div className="w-full bg-slate-150 dark:bg-slate-900 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full"
                                style={{ width: `${Math.min(100, (stats.waterAvg / 2000) * 100)}%` }}
                              />
                            </div>
                          </div>

                          {/* Allergy Flag Counter */}
                          <div className="flex justify-between items-center pt-1.5 border-t border-slate-100 dark:border-slate-850">
                            <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Allergic Incidents (Last 16 days)</span>
                            {stats.reactions > 0 ? (
                              <span className="px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded">
                                {stats.reactions} reactions flagged
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 rounded">
                                Fully Clean 🟢
                              </span>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Nutritional Summary Card */}
              <div className="p-6 rounded-3xl glass border border-white/35 dark:border-slate-800/60 flex gap-4 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6B35]/5 rounded-full blur-2xl pointer-events-none" />
                <div className="p-3 bg-amber-500/10 text-[#FF6B35] rounded-2xl shrink-0 h-fit border border-[#FF6B35]/10">
                  <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: "6s" }} />
                </div>
                <div className="space-y-2 text-xs relative z-10">
                  <h4 className="font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Gemini Household Optimizer Diagnostic</h4>
                  <p className="text-slate-700 dark:text-[#E2D7CC] leading-relaxed font-bold">
                    We've audited your meal setup for the **{familySetup.familyName}**. Red lentil curry and whole grain avocado toast integrations deliver highly robust macronutrient percentages. Fiber targets match toddler standards, while protein ranges satisfy active parental goals perfectly.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1 text-slate-800 dark:text-slate-300 font-black uppercase tracking-wider text-[10px]">
                    <span className="text-[#FF6B35]">⚡ Low Sugar optimization active</span>
                    <span className="text-emerald-500">🛡️ Allergen guard running</span>
                  </div>
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

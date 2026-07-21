import React from "react";
import { Badge, GamificationState } from "../types";
import { 
  Flame, Award, Trash2, Compass, CheckSquare, Lock, Trophy, Sparkles, Check 
} from "lucide-react";
import { motion } from "motion/react";

// Helper to map icon name strings to Lucide icon components
const getBadgeIcon = (iconName: string) => {
  switch (iconName) {
    case "Flame":
      return <Flame className="w-6 h-6 text-orange-500" />;
    case "Award":
      return <Award className="w-6 h-6 text-amber-500" />;
    case "Trash2":
      return <Trash2 className="w-6 h-6 text-[#FF6B35]" />;
    case "Compass":
      return <Compass className="w-6 h-6 text-emerald-500" />;
    case "CheckSquare":
      return <CheckSquare className="w-6 h-6 text-cyan-500" />;
    default:
      return <Trophy className="w-6 h-6 text-amber-500" />;
  }
};

interface AchievementsProps {
  gamification: GamificationState;
  compact?: boolean;
}

export default function Achievements({ gamification, compact = false }: AchievementsProps) {
  const earnedCount = gamification.badges.filter(b => b.earnedAt !== null).length;
  const totalBadges = gamification.badges.length;
  const percentCompleted = totalBadges > 0 ? Math.round((earnedCount / totalBadges) * 100) : 0;

  if (compact) {
    // Elegant, smaller dashboard card version
    return (
      <div className="glass-card p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl space-y-4 flex flex-col justify-between interactive-hover-glow transition-all duration-300">
        <div>
          <div className="flex justify-between items-center border-b border-white/20 dark:border-slate-800/60 pb-3 mb-3">
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white text-glow-cyan flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Family Badges</span>
            </h3>
            <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-xl font-extrabold uppercase tracking-widest">
              {earnedCount}/{totalBadges} Earned
            </span>
          </div>

          <div className="space-y-4">
            {/* Simple Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                <span>Milestones Completed</span>
                <span>{percentCompleted}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentCompleted}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] h-full rounded-full" 
                />
              </div>
            </div>

            {/* Badges strip */}
            <div className="grid grid-cols-5 gap-2.5 pt-1">
              {gamification.badges.map((badge) => {
                const isEarned = badge.earnedAt !== null;
                return (
                  <div 
                    key={badge.id} 
                    className="relative group"
                    title={`${badge.name}: ${badge.description} ${isEarned ? `(Earned ${badge.earnedAt})` : "(Locked)"}`}
                  >
                    <div 
                      className={`aspect-square rounded-2xl flex items-center justify-center border transition-all ${
                        isEarned 
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-500 scale-100 dark:bg-amber-500/10" 
                          : "bg-slate-100/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-40 scale-95"
                      }`}
                    >
                      {getBadgeIcon(badge.icon)}
                    </div>
                    
                    {!isEarned && (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-400 dark:text-slate-600 pointer-events-none">
                        <Lock className="w-3 h-3 absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full p-0.5" />
                      </div>
                    )}
                    
                    {/* Hover Card */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-900 dark:bg-slate-950 text-white text-[10px] rounded-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-2xl border border-white/10">
                      <p className="font-extrabold text-amber-400 uppercase tracking-wider">{badge.name}</p>
                      <p className="text-white/80 font-semibold mt-0.5 leading-relaxed">{badge.description}</p>
                      {isEarned ? (
                        <p className="text-emerald-400 font-extrabold mt-1 uppercase text-[8px] tracking-widest flex items-center gap-1">
                          <Check className="w-2.5 h-2.5" /> Earned {badge.earnedAt}
                        </p>
                      ) : (
                        <p className="text-slate-400 font-extrabold mt-1 uppercase text-[8px] tracking-widest flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> Locked
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold border-t border-white/20 dark:border-slate-800/60 pt-3 leading-relaxed">
          Level up your family's chef profile to unlock rare achievements.
        </p>
      </div>
    );
  }

  // Expanded, gorgeous Cabinet layout tab version
  return (
    <div id="expanded-achievements" className="space-y-6">
      <div className="glass p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="relative">
            <h2 className="text-2xl font-black font-display tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
              🏆 Chef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] to-[#EAB308] font-extrabold">Achievements Cabinet</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium leading-relaxed">
              Earn points, unlock master kitchen badges, and show off your meal-planning consistency.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20 px-5 py-3 rounded-2xl shrink-0">
            <div className="text-left">
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-500">Total Points</span>
              <div className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight flex items-center gap-1">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                <span>{gamification.totalPoints} PTS</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quest list */}
        <div className="md:col-span-1 glass-card p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-xl space-y-5">
          <h3 className="font-extrabold text-sm uppercase tracking-widest text-slate-800 dark:text-white border-b border-white/15 dark:border-slate-800 pb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FF6B35]" />
            <span>Weekly Active Quests</span>
          </h3>

          <div className="space-y-4">
            {gamification.weeklyQuests.map((quest) => (
              <div 
                key={quest.id}
                className={`p-4 rounded-2xl border transition-all ${
                  quest.completed 
                    ? "bg-emerald-500/10 border-emerald-500/30 opacity-75"
                    : "bg-white/10 dark:bg-slate-800/20 border-white/20 dark:border-slate-800/60"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className={`text-xs font-black ${quest.completed ? "line-through text-emerald-600 dark:text-emerald-400" : "text-slate-800 dark:text-white"}`}>
                      {quest.label}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-1">
                      Reward: <span className="text-amber-500">+{quest.rewardPoints} PTS</span>
                    </p>
                  </div>
                  {quest.completed ? (
                    <span className="text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-lg flex items-center gap-0.5 shrink-0">
                      <Check className="w-3 h-3" /> Done
                    </span>
                  ) : (
                    <span className="text-[9px] font-black uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-lg shrink-0">
                      Active
                    </span>
                  )}
                </div>

                <div className="mt-3.5 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-slate-500">
                    <span>Progress</span>
                    <span>{quest.progress} / {quest.target}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden relative">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${quest.completed ? "bg-emerald-500" : "bg-gradient-to-r from-[#FF6B35] to-[#EAB308]"}`}
                      style={{ width: `${Math.min(100, (quest.progress / quest.target) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Showcase Grid */}
        <div className="md:col-span-2 glass-card p-6 rounded-3xl border border-white/30 dark:border-slate-800/60 shadow-xl space-y-5">
          <h3 className="font-extrabold text-sm uppercase tracking-widest text-slate-800 dark:text-white border-b border-white/15 dark:border-slate-800 pb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500 animate-bounce" />
              <span>Badge Showcase</span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-widest">
              Completed {earnedCount} of {totalBadges} Badges
            </span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {gamification.badges.map((badge) => {
              const isEarned = badge.earnedAt !== null;
              return (
                <div 
                  key={badge.id}
                  className={`p-4 rounded-2xl border flex items-start gap-4 transition-all duration-300 ${
                    isEarned 
                      ? "bg-amber-500/5 dark:bg-amber-500/[0.03] border-amber-500/30 hover:border-amber-500/50 hover:shadow-lg" 
                      : "bg-slate-100/30 dark:bg-slate-800/10 border-slate-200 dark:border-slate-800/40 opacity-55"
                  }`}
                >
                  <div className="relative shrink-0">
                    <div 
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-transform duration-500 ${
                        isEarned 
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-500 rotate-0 hover:rotate-6 scale-100" 
                          : "bg-slate-100/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-400 scale-95"
                      }`}
                    >
                      {getBadgeIcon(badge.icon)}
                    </div>
                    {!isEarned && (
                      <div className="absolute -bottom-1 -right-1 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full p-1 shadow-md text-slate-400 dark:text-slate-500">
                        <Lock className="w-3 h-3" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h4 className={`text-xs font-black uppercase tracking-wider ${isEarned ? "text-amber-500" : "text-slate-500 dark:text-slate-400"}`}>
                      {badge.name}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                      {badge.description}
                    </p>
                    {isEarned ? (
                      <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500 dark:text-emerald-400 flex items-center gap-0.5 pt-1">
                        <Check className="w-2.5 h-2.5" /> Earned {badge.earnedAt}
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-0.5 pt-1">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

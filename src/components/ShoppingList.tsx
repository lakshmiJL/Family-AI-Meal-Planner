import React, { useState } from "react";
import { ShoppingListItem } from "../types";
import { 
  Plus, Check, Trash2, Printer, Share2, ShoppingCart, RefreshCw, 
  ChevronRight, Edit2, CheckSquare, Square, Trash, Share, Coins, PiggyBank, DollarSign, TrendingUp
} from "lucide-react";
import { motion } from "motion/react";

interface ShoppingListProps {
  items: ShoppingListItem[];
  onUpdateItems: (newItems: ShoppingListItem[]) => void;
  onAddNotification: (notif: { title: string; message: string; type: "info" | "warning" | "success" | "expiring" }) => void;
}

export default function ShoppingList({
  items,
  onUpdateItems,
  onAddNotification
}: ShoppingListProps) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Produce");
  const [newItemQty, setNewItemQty] = useState("1 unit");
  const [budgetGoal, setBudgetGoal] = useState<number>(100);

  const categories = ["Produce", "Dairy", "Bakery", "Frozen", "Pantry", "Proteins"];

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: ShoppingListItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      item: newItemName.trim(),
      category: newItemCategory,
      quantity: newItemQty,
      checked: false,
      custom: true
    };

    onUpdateItems([...items, newItem]);
    setNewItemName("");
    setNewItemQty("1 unit");
    onAddNotification({
      title: "Item Added",
      message: `"${newItem.item}" added to your grocery list.`,
      type: "success"
    });
  };

  const handleToggleCheck = (id: string) => {
    onUpdateItems(items.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleRemoveItem = (id: string) => {
    onUpdateItems(items.filter(item => item.id !== id));
  };

  const handleClearChecked = () => {
    const checkedCount = items.filter(i => i.checked).length;
    onUpdateItems(items.filter(item => !item.checked));
    onAddNotification({
      title: "Checked Items Removed",
      message: `Cleared ${checkedCount} purchased items.`,
      type: "info"
    });
  };

  const handleUpdateQty = (id: string, qty: string) => {
    onUpdateItems(items.map(item => item.id === id ? { ...item, quantity: qty } : item));
  };

  const handleShare = () => {
    const text = items
      .map(i => `${i.checked ? "[x]" : "[ ]"} ${i.item} (${i.quantity}) [${i.category}]`)
      .join("\n");
    navigator.clipboard.writeText(text);
    onAddNotification({
      title: "List Copied",
      message: "Formatted shopping list copied to clipboard.",
      type: "success"
    });
  };

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ShoppingListItem[]>);

  const checkedCount = items.filter(i => i.checked).length;
  const totalCount = items.length;

  return (
    <div id="shopping-list-page" className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF6B35]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Smart <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-extrabold text-glow-cyan animate-pulse">Grocery List</span>
          </h1>
          <p className="text-xs text-[#4D3D36] dark:text-[#E2D7CC]/95 mt-1.5 font-bold leading-relaxed">
            Grouped automatically by supermarket aisle to speed up your family runs.
          </p>

          {/* Progress Indicator */}
          {totalCount > 0 && (
            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-[#10B981]/10 border border-[#10B981]/25 px-4 py-3 rounded-2xl w-full max-w-md">
              <div className="flex items-center gap-2 shrink-0">
                <ShoppingCart className="w-4 h-4 text-[#10B981]" />
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {checkedCount}/{totalCount} Items Collected
                </span>
              </div>
              <div className="flex-1 w-full bg-slate-200/50 dark:bg-slate-800/80 h-2 rounded-full overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(checkedCount / totalCount) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="bg-gradient-to-r from-[#10B981] to-[#EAB308] h-full rounded-full"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2.5 w-full md:w-auto relative z-10 shrink-0">
          <button
            onClick={handleShare}
            disabled={items.length === 0}
            className="flex-1 md:flex-none px-4 py-2.5 glass hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-white font-extrabold uppercase tracking-widest text-[10px] rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 border border-white/40 dark:border-slate-700/40 shadow-md"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Copy Text</span>
          </button>
          <button
            onClick={handleClearChecked}
            disabled={!items.some(i => i.checked)}
            className="flex-1 md:flex-none px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-extrabold uppercase tracking-widest text-[10px] rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-30 border border-rose-500/20"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Checked</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Hand: Custom Item Add */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden neon-border-cyber">
            <h3 className="font-extrabold font-display text-slate-900 dark:text-white mb-4 flex items-center gap-2 uppercase tracking-wider text-sm text-glow-cyan">
              <ShoppingCart className="w-5 h-5 text-[#FF6B35] dark:text-[#FF8B60] animate-pulse" />
              <span>Add Custom Item</span>
            </h3>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[#4D3D36] dark:text-[#E2D7CC] mb-1">Item Name</label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Almond Milk, Garlic"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] text-slate-900 dark:text-white font-bold placeholder:text-slate-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[#4D3D36] dark:text-[#E2D7CC] mb-1">Aisle Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] text-slate-900 dark:text-white font-bold"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-900 text-white font-bold">{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[#4D3D36] dark:text-[#E2D7CC] mb-1">Quantity</label>
                  <input
                    type="text"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] text-slate-900 dark:text-white font-bold placeholder:text-slate-400"
                    placeholder="e.g. 2 cartons, 1kg"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] hover:from-[#FF8B60] hover:to-[#10B981] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-lg cursor-pointer text-center border border-white/10"
              >
                <Plus className="w-4 h-4" />
                <span>Add to List</span>
              </button>
            </form>
          </div>

          {/* Family Grocery Budget Estimator Card */}
          <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#CCA352]/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <Coins className="w-5 h-5 text-[#CCA352] dark:text-[#E2C07D] animate-pulse" />
              <h3 className="font-extrabold font-display text-slate-900 dark:text-white uppercase tracking-wider text-sm text-glow-cyan">Budget Estimator</h3>
            </div>

            <p className="text-[11px] text-[#4D3D36] dark:text-[#E2D7CC]/90 leading-relaxed mb-4 font-bold relative z-10">
              Set your target limit. We've estimated grocery prices per supermarket category to keep your weekly spending in check.
            </p>

            <div className="space-y-4 relative z-10">
              {/* Goal Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <span>Target Limit</span>
                  <span className="text-[#FF6B35] font-black">${budgetGoal}</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="300"
                  step="10"
                  value={budgetGoal}
                  onChange={(e) => setBudgetGoal(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B35]"
                />
              </div>

              {/* Price estimation stats */}
              <div className="grid grid-cols-2 gap-3 bg-slate-500/5 p-3 rounded-2xl border border-white/10">
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Estimated Total</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                    ${items.reduce((sum, i) => {
                      switch (i.category) {
                        case "Produce": return sum + 3.5;
                        case "Dairy": return sum + 4.5;
                        case "Bakery": return sum + 3.0;
                        case "Frozen": return sum + 5.5;
                        case "Pantry": return sum + 4.0;
                        case "Proteins": return sum + 12.0;
                        default: return sum + 4.0;
                      }
                    }, 0).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Checked Off</span>
                  <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    ${items.filter(i => i.checked).reduce((sum, i) => {
                      switch (i.category) {
                        case "Produce": return sum + 3.5;
                        case "Dairy": return sum + 4.5;
                        case "Bakery": return sum + 3.0;
                        case "Frozen": return sum + 5.5;
                        case "Pantry": return sum + 4.0;
                        case "Proteins": return sum + 12.0;
                        default: return sum + 4.0;
                      }
                    }, 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Progress/Budget indicator bar */}
              {(() => {
                const total = items.reduce((sum, i) => {
                  switch (i.category) {
                    case "Produce": return sum + 3.5;
                    case "Dairy": return sum + 4.5;
                    case "Bakery": return sum + 3.0;
                    case "Frozen": return sum + 5.5;
                    case "Pantry": return sum + 4.0;
                    case "Proteins": return sum + 12.0;
                    default: return sum + 4.0;
                  }
                }, 0);
                const percent = Math.min((total / budgetGoal) * 100, 100);
                const isOver = total > budgetGoal;

                return (
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
                      <span className={isOver ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}>
                        {isOver ? `⚠️ Over Budget by $${(total - budgetGoal).toFixed(2)}` : "✔️ Well within target"}
                      </span>
                      <span className="text-slate-400">{percent.toFixed(0)}% Used</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

        </div>

        {/* Right Hand: Categorized List */}
        <div className="lg:col-span-2 space-y-6">
          
          {items.length === 0 ? (
            <div className="glass rounded-3xl border border-white/35 dark:border-slate-800/60 text-center py-16 px-8 shadow-2xl space-y-4">
              <ShoppingCart className="w-12 h-12 mx-auto text-[#FF6B35]/40 animate-pulse" />
              <h3 className="font-extrabold font-display text-slate-900 dark:text-white uppercase tracking-wider text-glow-cyan">All groceries purchased!</h3>
              <p className="text-xs text-slate-700 dark:text-slate-200 font-bold max-w-sm mx-auto leading-relaxed">
                Your shopping list is currently clear. Once you generate meal plans, required missing ingredients will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedItems).map(([category, catItems]) => (
                <div 
                  key={category}
                  className="glass-card rounded-3xl border border-white/35 dark:border-slate-800/60 shadow-2xl overflow-hidden interactive-hover-glow transition-all"
                >
                  <div className="bg-slate-900/10 dark:bg-slate-950/40 px-5 py-3.5 border-b border-white/20 dark:border-slate-800/60 flex justify-between items-center">
                    <span className="font-black text-xs uppercase tracking-widest text-cyan-500 dark:text-cyan-300 text-glow-cyan">
                      {category}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/20 px-3 py-1 rounded-xl">
                      {catItems.length} items
                    </span>
                  </div>

                  <div className="divide-y divide-white/10 dark:divide-slate-800/40">
                    {catItems.map((item) => (
                      <div 
                        key={item.id}
                        className={`flex items-center justify-between p-4 transition-all ${
                          item.checked ? "bg-cyan-500/5 opacity-60" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3.5 flex-1">
                          {/* Proper animated checkbox */}
                          <button
                            type="button"
                            onClick={() => handleToggleCheck(item.id)}
                            className="relative flex items-center justify-center w-6 h-6 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-emerald-500 focus:outline-none transition-all cursor-pointer overflow-hidden group select-none shrink-0"
                          >
                            <motion.div
                              initial={false}
                              animate={item.checked ? "checked" : "unchecked"}
                              variants={{
                                checked: { scale: 1, backgroundColor: "rgb(16, 185, 129)", borderColor: "rgb(16, 185, 129)" },
                                unchecked: { scale: 1, backgroundColor: "transparent" }
                              }}
                              className="absolute inset-0 flex items-center justify-center rounded-[7px] text-white"
                            >
                              <motion.span
                                variants={{
                                  checked: { scale: 1, opacity: 1, rotate: 0 },
                                  unchecked: { scale: 0.5, opacity: 0, rotate: -20 }
                                }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                              >
                                <Check className="w-4 h-4 text-white" strokeWidth={3} />
                              </motion.span>
                            </motion.div>
                          </button>

                          <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className={`text-sm font-extrabold leading-relaxed transition-all ${
                              item.checked ? "text-slate-500 line-through" : "text-slate-900 dark:text-white text-glow-cyan"
                            }`}>
                              {item.item}
                            </span>
                            
                            {item.checked && (
                              <span className="text-[9px] font-black uppercase bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/20 px-2 py-0.5 rounded-md shadow-sm">
                                Purchased
                              </span>
                            )}
                            
                            <input
                              type="text"
                              value={item.quantity}
                              onChange={(e) => handleUpdateQty(item.id, e.target.value)}
                              disabled={item.checked}
                              className={`w-24 text-[11px] font-black px-2 py-1 rounded-lg glass border border-white/40 dark:border-slate-700/60 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none bg-transparent text-slate-700 dark:text-slate-200 transition-all ${
                                item.checked ? "opacity-45" : ""
                              }`}
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer border border-transparent hover:border-rose-500/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

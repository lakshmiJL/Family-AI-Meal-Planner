import React, { useState } from "react";
import { ShoppingListItem } from "../types";
import { 
  Plus, Check, Trash2, Printer, Share2, ShoppingCart, RefreshCw, 
  ChevronRight, Edit2, CheckSquare, Square, Trash, Share 
} from "lucide-react";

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

  return (
    <div id="shopping-list-page" className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="glass p-6 rounded-3xl border border-white/35 dark:border-slate-800/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#C85A3C]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Smart <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C85A3C] via-[#6C8471] to-[#CCA352] font-extrabold text-glow-cyan animate-pulse">Grocery List</span>
          </h1>
          <p className="text-xs text-[#4D3D36] dark:text-[#E2D7CC]/95 mt-1.5 font-bold leading-relaxed">
            Grouped automatically by supermarket aisle to speed up your family runs.
          </p>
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
              <ShoppingCart className="w-5 h-5 text-[#C85A3C] dark:text-[#E88368] animate-pulse" />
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
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#C85A3C] text-slate-900 dark:text-white font-bold placeholder:text-slate-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[#4D3D36] dark:text-[#E2D7CC] mb-1">Aisle Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#C85A3C] text-slate-900 dark:text-white font-bold"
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
                    className="w-full px-3 py-2.5 text-xs rounded-xl glass border border-white/45 dark:border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-[#C85A3C] text-slate-900 dark:text-white font-bold placeholder:text-slate-400"
                    placeholder="e.g. 2 cartons, 1kg"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#C85A3C] via-[#BE6A52] to-[#CCA352] hover:from-[#B24E38] hover:to-[#BE6A52] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-lg cursor-pointer text-center border border-white/10"
              >
                <Plus className="w-4 h-4" />
                <span>Add to List</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Hand: Categorized List */}
        <div className="lg:col-span-2 space-y-6">
          
          {items.length === 0 ? (
            <div className="glass rounded-3xl border border-white/35 dark:border-slate-800/60 text-center py-16 px-8 shadow-2xl space-y-4">
              <ShoppingCart className="w-12 h-12 mx-auto text-[#C85A3C]/40 animate-pulse" />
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
                          <button
                            onClick={() => handleToggleCheck(item.id)}
                            className="text-slate-400 hover:text-cyan-500 transition-colors cursor-pointer"
                          >
                            {item.checked ? (
                              <CheckSquare className="w-5 h-5 text-cyan-400 text-glow-cyan" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>

                          <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className={`text-sm font-extrabold leading-relaxed transition-all ${
                              item.checked ? "text-slate-500 line-through" : "text-slate-900 dark:text-white text-glow-cyan"
                            }`}>
                              {item.item}
                            </span>
                            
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

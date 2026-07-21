import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, FamilySetup, HouseholdPreferences, PantryItem } from "../types";
import { 
  Sparkles, Send, Trash2, HelpCircle, Bot, User, RefreshCw, MessageSquarePlus, 
  ChefHat, Carrot, AlertTriangle, ShieldCheck
} from "lucide-react";

interface AssistantProps {
  familySetup: FamilySetup;
  preferences: HouseholdPreferences;
  pantryItems: PantryItem[];
  chatHistory: ChatMessage[];
  onUpdateHistory: (history: ChatMessage[]) => void;
  onAddNotification: (notif: { title: string; message: string; type: "info" | "warning" | "success" | "expiring" }) => void;
}

export default function Assistant({
  familySetup,
  preferences,
  pantryItems,
  chatHistory,
  onUpdateHistory,
  onAddNotification
}: AssistantProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Suggested prompt chips that update dynamically
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([
    "What can I cook tonight with my current pantry?",
    "Suggest some high-protein, nut-free breakfasts.",
    "Give me a 5-day kid-friendly school lunch plan.",
    "How do I reduce my weekly cooking budget?",
  ]);

  useEffect(() => {
    // Auto-scroll chat history to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHistory = [...chatHistory, userMsg];
    onUpdateHistory(updatedHistory);
    setInputText("");
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: updatedHistory.slice(-6), // Send last 3 pairs for context
          familyProfile: familySetup,
          householdPreferences: preferences,
          pantryItems: pantryItems
        })
      });

      const result = await response.json();
      if (result.success && result.reply) {
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: result.reply.text || "I was unable to formulate a complete recipe suggestion.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedPrompts: result.reply.suggestedPrompts || []
        };
        onUpdateHistory([...updatedHistory, assistantMsg]);
        
        if (result.reply.suggestedPrompts && result.reply.suggestedPrompts.length > 0) {
          setSuggestedPrompts(result.reply.suggestedPrompts);
        }
      } else {
        throw new Error(result.error || "Failed chat answer from server");
      }
    } catch (err) {
      console.error("AI chat error:", err);
      // Beautiful simulated cook responses that address user's specific text
      setTimeout(() => {
        simulateChefResponse(textToSend, updatedHistory);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const simulateChefResponse = (userQuery: string, currentHist: ChatMessage[]) => {
    const q = userQuery.toLowerCase();
    let reply = "";
    let nextPrompts: string[] = [];

    if (q.includes("pantry") || q.includes("cook tonight") || q.includes("fridge")) {
      const pNames = pantryItems.map(p => p.name).slice(0, 3);
      if (pNames.length > 0) {
        reply = `### Fresh Chef Recommendation 🍳
Since you have **${pNames.join(", ")}** available in your pantry, I highly recommend a quick **One-Pot Stir-Fry or Spiced Curry bowl**.

Here is how you can pull this together in under 20 minutes:
1. **Prep:** Chop your vegetables and portion your protein.
2. **Sauté:** Toss into a heated skillet with oil, a pinch of turmeric, and cumin.
3. **Finish:** Swirl in soy sauce or heavy yogurt/cream depending on your flavor direction. Serve hot with grains!

This will keep your preparation time short and minimize food waste. Let me know if you would like the exact measurements!`;
      } else {
        reply = `### Quick Sourdough Avocado Toast or Chickpea Salad Bowl 🥗
It seems you don't have ingredients tracked in your stock manager yet. No problem! Let's build a quick **Sourdough Avocado Toast** or **Mediterranean Chickpea Bowl**.

Would you like to generate a meal plan, or scan a fresh photo of your fridge to see what's in there?`;
      }
      nextPrompts = [
        "Give me the exact stir-fry measurements.",
        "How can I add protein to this snack?",
        "Replace tomorrow's dinner with this curry."
      ];
    } else if (q.includes("breakfast") || q.includes("morning")) {
      reply = `### Aromatic Morning Inspo 🥞
Here are three spectacular high-protein, nut-free breakfasts that will fuel your entire family for a busy morning:

1. **Fluffy Banana Oat Pancakes:** Sweetened naturally with mashed bananas and packed with gut-healthy whole oats.
2. **Smashed Avocado Toast with Hemp Seeds:** Savory, satisfying, and high in beneficial healthy fats.
3. **Whipped Berry Greek Yogurt Bowl:** Loaded with calcium and topped with high-fiber blackberries.

Which of these would you like to add to your calendar for tomorrow?`;
      nextPrompts = [
        "How do I make the Banana Oat Pancakes?",
        "Can I make these dairy-free?",
        "Show me a lunch box recipe for kids."
      ];
    } else {
      reply = `### FamilyChef AI Assistant 👨‍🍳
Thank you for your question! I can help you design customized daily lunch boxes, adapt recipes to avoid allergens (such as nuts or dairy), plan high-protein dinners, or calculate grocery budgets.

How can I make your family's weekly planning smoother today?`;
      nextPrompts = [
        "What can I cook tonight?",
        "How do I reduce grocery costs?",
        "Show me healthy snack alternatives."
      ];
    }

    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedPrompts: nextPrompts
    };

    onUpdateHistory([...currentHist, assistantMsg]);
    setSuggestedPrompts(nextPrompts);
  };

  const handleClearHistory = () => {
    onUpdateHistory([]);
    onAddNotification({
      title: "Conversation Reset",
      message: "Chat assistant logs cleared successfully.",
      type: "info"
    });
  };

  return (
    <div id="ai-assistant-container" className="h-[calc(100vh-140px)] min-h-[500px] flex flex-col glass rounded-3xl border border-white/30 dark:border-slate-800/60 overflow-hidden shadow-2xl relative">
      
      {/* Metallic polished header */}
      <div className="p-4 border-b border-white/20 dark:border-slate-800/60 flex justify-between items-center metal-silver">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white/80 dark:bg-slate-900/80 flex items-center justify-center shadow-inner relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#FF6B35]/10 to-[#EAB308]/10 animate-pulse" />
            <ChefHat className="w-5 h-5 text-[#FF6B35] dark:text-[#FF8B60] z-10" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm font-display text-slate-800 dark:text-white flex items-center gap-1.5 uppercase tracking-wider text-glow-cyan">
              BistroChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-black">AI Assistant</span>
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">State-of-the-art culinary consultant</p>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          disabled={chatHistory.length === 0}
          className="p-2.5 text-slate-500 hover:text-rose-500 rounded-xl transition-all cursor-pointer disabled:opacity-30 hover:bg-white/50 dark:hover:bg-slate-800"
          title="Clear chat log"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/20 dark:bg-slate-950/20"
      >
        {chatHistory.length === 0 && (
          <div className="text-center py-16 max-w-sm mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl metal-silver flex items-center justify-center relative shadow-md">
              <div className="absolute inset-0.5 rounded-[10px] bg-white dark:bg-slate-900 flex items-center justify-center">
                <Bot className="w-8 h-8 text-cyan-400 animate-pulse text-glow-cyan" />
              </div>
            </div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 text-glow-cyan">Conversational Culinary Companion</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-bold">
              Ask any question: Adapt a recipe, replacement tips for dairy, how to cook with expiring vegetables, or customized toddler menus.
            </p>
          </div>
        )}

        {chatHistory.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={msg.id} 
              className="flex items-start gap-3"
              style={{ flexDirection: isUser ? "row-reverse" : "row" }}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                isUser 
                  ? "bg-gradient-to-tr from-[#FF6B35] to-[#EAB308] text-white font-black" 
                  : "metal-silver"
              }`}>
                {isUser ? <User className="w-4 h-4" /> : (
                  <div className="w-7 h-7 rounded-[10px] bg-white dark:bg-slate-900 flex items-center justify-center">
                    <ChefHat className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60]" />
                  </div>
                )}
              </div>

              {/* Message Bubble */}
              <div className="space-y-1 max-w-[80%]">
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed border shadow-md transition-all ${
                  isUser 
                    ? "bg-gradient-to-tr from-[#FF6B35] via-[#FF8B60] to-[#EAB308] text-white border-[#FF6B35]/20 rounded-tr-none font-black" 
                    : "glass-card text-slate-800 dark:text-slate-100 border-white/20 dark:border-slate-800 rounded-tl-none font-bold"
                }`}>
                  <div className="markdown-body space-y-2 whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
                <span className="text-[9px] text-slate-400 block px-1 font-semibold">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl metal-silver flex items-center justify-center shrink-0 shadow-md">
              <div className="w-7 h-7 rounded-[10px] bg-white dark:bg-slate-900 flex items-center justify-center">
                <ChefHat className="w-4 h-4 text-cyan-400 text-glow-cyan animate-spin" />
              </div>
            </div>
            <div className="p-4 glass rounded-2xl rounded-tl-none border border-white/25 dark:border-slate-800 flex items-center gap-2 shadow-md">
              <span className="w-2 h-2 bg-cyan-400 text-glow-cyan rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-cyan-400 text-glow-cyan rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 bg-cyan-400 text-glow-cyan rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      {/* Suggested chips above inputs with glossy glass backgrounds */}
      {suggestedPrompts.length > 0 && (
        <div className="px-4 py-2.5 bg-white/30 dark:bg-slate-950/15 border-t border-white/20 dark:border-slate-800/60 overflow-x-auto no-scrollbar flex gap-1.5">
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(prompt)}
              className="text-[10px] font-black uppercase tracking-wider px-3.5 py-2 glass hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-[#E2D7CC] rounded-xl border border-white/45 dark:border-slate-700/40 transition-all shrink-0 cursor-pointer shadow-md hover:border-[#FF6B35]"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Message input area with metal-silver frame */}
      <div className="p-4 border-t border-white/20 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(inputText);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask BistroChef AI... (e.g. 'How do I cook with red lentils?')"
            className="flex-1 px-4 py-3 text-xs rounded-xl glass border border-white/40 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] text-slate-800 dark:text-white font-bold"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-3 rounded-xl metal-silver hover:scale-105 disabled:opacity-50 text-slate-700 dark:text-white transition-all cursor-pointer shadow-md flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4 text-[#FF6B35] dark:text-[#FF8B60]" />
          </button>
        </form>

        {/* Safety Disclaimer */}
        <div className="mt-3 text-[9px] text-slate-400 text-center flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B35]" />
          <span className="font-black uppercase tracking-widest text-slate-500 dark:text-[#E2D7CC]">Non-medical informational instructions only</span>
        </div>
      </div>

    </div>
  );
}

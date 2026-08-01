import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Enable JSON parsing with a higher limit for base64 pantry scanner photos
app.use(express.json({ limit: "20mb" }));

// Initialize GoogleGenAI client lazily or safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MISSING_API_KEY" || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured or is invalid. Please open the Settings menu (gear icon in the top right of Google AI Studio), click 'Secrets', and add a valid 'GEMINI_API_KEY' secret.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Helper function to call generateContent with retry and fallback models to handle high demand or transient failures
const generateContentWithRetryAndFallback = async (
  ai: ReturnType<typeof getGeminiClient>,
  params: {
    model: string;
    contents: any;
    config?: any;
  },
  maxRetries = 3
): Promise<any> => {
  const modelsToTry = [params.model];
  
  if (params.model === "gemini-3.5-flash") {
    modelsToTry.push("gemini-3.1-flash-lite");
    modelsToTry.push("gemini-flash-latest");
    modelsToTry.push("gemini-3.1-pro-preview");
  } else if (params.model === "gemini-3.1-pro-preview") {
    modelsToTry.push("gemini-3.5-flash");
    modelsToTry.push("gemini-3.1-flash-lite");
  }

  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[Gemini API] Attempting model "${model}" (Attempt ${attempt}/${maxRetries})`);
        const response = await ai.models.generateContent({
          ...params,
          model: model,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        const errMsg = error?.message || String(error);
        const errStatus = error?.status || error?.code || "";
        console.warn(`[Gemini API] Failed attempt ${attempt} with model "${model}". Status/Code: ${errStatus}. Error: ${errMsg}`);

        // Handle fundamentally invalid API key immediately to bypass useless retries and give clear, helpful feedback
        const isApiKeyInvalid = 
          errStatus === 400 || 
          errMsg.includes("API key not valid") || 
          errMsg.includes("API_KEY_INVALID") || 
          errMsg.includes("invalid key");

        if (isApiKeyInvalid) {
          throw new Error("Your GEMINI_API_KEY is invalid. Please open the Settings menu (gear icon in the top right of Google AI Studio), click 'Secrets', and update your 'GEMINI_API_KEY' with a valid key from Google AI Studio.");
        }

        // Check if retryable/transient
        const isTransient = 
          errStatus === 503 || 
          errStatus === "UNAVAILABLE" || 
          errStatus === 429 || 
          errStatus === "RESOURCE_EXHAUSTED" || 
          errStatus === 408 ||
          errMsg.includes("503") ||
          errMsg.includes("UNAVAILABLE") ||
          errMsg.includes("high demand") ||
          errMsg.includes("temporary") ||
          errMsg.includes("spikes in demand");

        if (attempt < maxRetries && isTransient) {
          const delayMs = Math.pow(2, attempt) * 1000;
          console.log(`[Gemini API] Retrying in ${delayMs}ms due to transient error...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          console.log(`[Gemini API] Exhausted attempts for model "${model}". Trying next fallback model if available...`);
          break;
        }
      }
    }
  }

  throw lastError;
};

// --- API ENDPOINTS ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 1. Pantry Scanner AI Analysis
app.post("/api/gemini/analyze-pantry", async (req, res) => {
  try {
    const { image, mimeType } = req.body;
    if (!image || !mimeType) {
      res.status(400).json({ error: "Missing image data or mimeType" });
      return;
    }

    const ai = getGeminiClient();
    
    const prompt = `Perform a highly thorough, exhaustive visual analysis of this kitchen/pantry/grocery image. Identify every single visible food ingredient, canned item, container, package, fresh vegetable, fruit, grain, and protein. 

Look extremely closely for individual packaged items (like spaghetti boxes, marinara jars, chicken drumsticks, whole chicken packages, sweet potato bags, corn tortillas, cheese tubs, boxed chicken broth, canned tomatoes, and canned olives), loose produce (like cucumbers, avocados, and onions), and leafy greens or berries. Do not group them together; detect and extract each as a separate, distinct item.

For each detected ingredient, extract:
- Name (e.g., 'Barilla Spaghetti', 'Hass Avocado', 'English Cucumber', 'Rao\'s Marinara Sauce')
- Estimated Category (Vegetables, Fruits, Dairy, Grains, Proteins, Frozen Foods, Spices, Pantry Staples)
- Approximate Quantity or volume seen (e.g. '1 box', '1 piece', '1 bag', '1 carton', '1 can')
- Confidence level of identification (between 0.0 and 1.0)
- Expiration range estimation based on general visual freshness (e.g., '3 days', '1 week', '2 weeks', 'Indefinite' for dry spices)
- Freshness Status (Fresh, Good, Expiring Soon, Ripe)

Provide the output strictly as a JSON array matching the specified schema.`;

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: image,
      },
    };

    const response = await generateContentWithRetryAndFallback(ai, {
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: prompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              quantity: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              expiration: { type: Type.STRING },
              freshness: { type: Type.STRING }
            },
            required: ["name", "category", "quantity", "confidence", "expiration", "freshness"]
          }
        }
      }
    });

    const jsonText = response.text || "[]";
    const parsed = JSON.parse(jsonText.trim());
    res.json({ success: true, ingredients: parsed });
  } catch (error: any) {
    console.error("Pantry scan error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze pantry image" });
  }
});

// 2. Meal Plan AI Generator
app.post("/api/gemini/meal-plan", async (req, res) => {
  try {
    const { familyProfile, householdPreferences, availablePantry, customPrompt, startDay } = req.body;

    const ai = getGeminiClient();

    const formattedProfile = JSON.stringify(familyProfile, null, 2);
    const formattedPreferences = JSON.stringify(householdPreferences, null, 2);
    const formattedPantry = JSON.stringify(availablePantry || [], null, 2);

    const systemPrompt = `You are an elite, Michelin-star professional culinary expert and a family-friendly dietitian.
You create intelligent, highly customized family meal plans based on:
1. Family profile details (ages, dietary restrictions, allergies, nutrient targets).
2. Household preferences (budget level, cooking equipment, cuisine interests, prep/cooking times).
3. Available pantry items (prioritizing using them to prevent waste and save costs).
4. Custom preferences or special prompts (e.g. 'Create high-protein snacks' or 'Indian cuisine theme').

Rule: Strict compliance with allergies. NEVER include gluten if someone is gluten-allergic, never include dairy if dairy-allergic, etc. Ensure balanced nutrition.

MIXED DIETS / DIVERSE PREFERENCES RULE:
If the family members have different dietary preferences (e.g., some are Eggitarian or Vegetarian/Vegan, and some are Non-Vegetarian):
- Design highly creative "hybrid" or "adaptable" meal recipes that accommodate everyone with minimum extra work.
- Build the recipe around a common allergen-safe base (e.g., grain bowl, pasta, wraps, salad) and explicitly specify protein substitutions directly in the recipe description, ingredients list, and instructions.
- For example, specify: "For Vegetarian/Eggitarian members: substitute chicken with pan-seared tofu or soft-boiled eggs". This ensures everyone can dine together happily without requiring the cook to prepare two completely distinct meals.`;

    const userPrompt = `Generate a comprehensive 7-day meal plan for this family, starting chronologically from ${startDay || 'today'}:
    
FAMILY PROFILE:
${formattedProfile}

HOUSEHOLD PREFERENCES:
${formattedPreferences}

AVAILABLE PANTRY INGREDIENTS:
${formattedPantry}

CUSTOM REQUEST / PROMPT:
"${customPrompt || 'Create a balanced, nutritious weekly meal plan matching our family preferences.'}"

Provide a detailed 7-day meal plan starting on ${startDay || 'today'} and continuing for the next 7 days in order (including breakfast, lunch, dinner, snack for each day), custom recipes for each meal, a shopping list of additional ingredients required (categorized correctly), and a nutritional summary of the plan.
Return the output strictly as a JSON object matching the requested schema.`;

    // Define detailed recipes sub-schema
    const recipeSchema = {
      type: Type.OBJECT,
      properties: {
        recipeName: { type: Type.STRING },
        prepTime: { type: Type.STRING },
        cookTime: { type: Type.STRING },
        calories: { type: Type.STRING },
        costEstimate: { type: Type.STRING },
        description: { type: Type.STRING },
        ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of ingredients with precise measurements/quantities at the beginning of each item (e.g., '2 cups rolled oats', '150g fresh blueberries', '1 piece avocado')" },
        instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["recipeName", "prepTime", "cookTime", "calories", "costEstimate", "description", "ingredients", "instructions"]
    };

    const response = await generateContentWithRetryAndFallback(ai, {
      model: "gemini-3.5-flash",
      contents: { parts: [{ text: userPrompt }] },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            familyNutritionSummary: {
              type: Type.OBJECT,
              properties: {
                dailyCalories: { type: Type.STRING },
                proteinGrams: { type: Type.STRING },
                carbsGrams: { type: Type.STRING },
                fatsGrams: { type: Type.STRING },
                fiberGrams: { type: Type.STRING },
                summary: { type: Type.STRING, description: "A detailed paragraph explaining why this plan is optimized for their family" }
              },
              required: ["dailyCalories", "proteinGrams", "carbsGrams", "fatsGrams", "fiberGrams", "summary"]
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: `The full name of the day of the week, starting with ${startDay || 'today'}` },
                  meals: {
                    type: Type.OBJECT,
                    properties: {
                      breakfast: recipeSchema,
                      lunch: recipeSchema,
                      dinner: recipeSchema,
                      snack: recipeSchema
                    },
                    required: ["breakfast", "lunch", "dinner", "snack"]
                  }
                },
                required: ["day", "meals"]
              }
            },
            shoppingList: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  category: { type: Type.STRING, description: "Produce, Dairy, Bakery, Frozen, Pantry, Proteins" },
                  quantity: { type: Type.STRING }
                },
                required: ["item", "category", "quantity"]
              }
            }
          },
          required: ["familyNutritionSummary", "days", "shoppingList"]
        }
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text.trim());
    res.json({ success: true, plan: parsed });
  } catch (error: any) {
    console.error("Meal planning error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI meal plan" });
  }
});

// 3. Conversational AI Family Assistant
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, chatHistory, familyProfile, householdPreferences, pantryItems } = req.body;

    const ai = getGeminiClient();

    const formattedProfile = JSON.stringify(familyProfile, null, 2);
    const formattedPreferences = JSON.stringify(householdPreferences, null, 2);
    const formattedPantry = JSON.stringify(pantryItems || [], null, 2);

    const systemInstruction = `You are FamilyChef AI, a warm, highly-knowledgeable, and professional culinary chef & dietitian.
You converse with families, providing culinary inspiration, recipe customizations, budget-friendly grocery advice, nutrition coaching, or quick dinner suggestions.

You know the user's family setup, household preferences, and available pantry ingredients:
Family Setup:
${formattedProfile}

Preferences:
${formattedPreferences}

Current Pantry:
${formattedPantry}

Strict Rule:
Always check for user dietary preferences and food allergies when recommending ingredients.
Provide responsive, warm, and structured answers in elegant markdown format.
Also return 2 or 3 short, context-appropriate "suggested next prompts" (questions the user can click to ask you next).`;

    // Map chatHistory to standard Gemini parts format if present, otherwise just send the message
    // To keep simple & robust, we pass the conversation history in a conversational context
    const historyText = (chatHistory || [])
      .map((ch: any) => `${ch.role === "user" ? "User" : "FamilyChef AI"}: ${ch.content}`)
      .join("\n\n");

    const userPrompt = `${historyText ? "CONVERSATION HISTORY:\n" + historyText + "\n\n" : ""}NEW MESSAGE FROM USER:
"${message}"

Formulate a helpful response in markdown. Then output the response and a JSON array of 3 follow-up prompts.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      model: "gemini-3.5-flash",
      contents: { parts: [{ text: userPrompt }] },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Detailed, chef-style markdown response addressing the message." },
            suggestedPrompts: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 short context-aware prompt suggestions" }
          },
          required: ["text", "suggestedPrompts"]
        }
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text.trim());
    res.json({ success: true, reply: parsed });
  } catch (error: any) {
    console.error("AI Assistant error:", error);
    res.status(500).json({ error: error.message || "Failed to process chat" });
  }
});

// 4. Recipe AI Customizer / Generator
app.post("/api/gemini/recipe", async (req, res) => {
  try {
    const { recipeName, familyProfile, householdPreferences, availablePantry, customInstructions } = req.body;

    const ai = getGeminiClient();

    const formattedProfile = JSON.stringify(familyProfile, null, 2);
    const formattedPreferences = JSON.stringify(householdPreferences, null, 2);
    const formattedPantry = JSON.stringify(availablePantry || [], null, 2);

    const systemPrompt = `You are a culinary expert creating highly tailored, family-friendly recipes.
Strictly ensure that the recipe respects any family food allergies and dietary preferences.
Format quantities in intuitive measurements (grams, pieces, cups, tablespoons).`;

    const userPrompt = `Create an exceptional, easy-to-follow recipe for: "${recipeName}"
Customize it according to our family context:
Profile: ${formattedProfile}
Preferences: ${formattedPreferences}
Available Pantry: ${formattedPantry}
Additional requests: "${customInstructions || "Make it rich, nutritious, and appetizing!"}"

Provide the cooking times, detailed list of ingredients, step-by-step instructions, nutrition highlights, difficulty, servings, and estimated family cost.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      model: "gemini-3.5-flash",
      contents: { parts: [{ text: userPrompt }] },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipeName: { type: Type.STRING },
            prepTime: { type: Type.STRING },
            cookTime: { type: Type.STRING },
            difficulty: { type: Type.STRING, description: "Easy, Medium, or Hard" },
            servings: { type: Type.NUMBER },
            estimatedCost: { type: Type.STRING },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of ingredients with precise measurements/quantities at the beginning of each item (e.g., '2 cups rolled oats', '150g fresh blueberries', '1 piece avocado')" },
            instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
            nutritionHighlights: {
              type: Type.OBJECT,
              properties: {
                calories: { type: Type.STRING },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fat: { type: Type.STRING },
                fiber: { type: Type.STRING }
              },
              required: ["calories", "protein", "carbs", "fat", "fiber"]
            }
          },
          required: ["recipeName", "prepTime", "cookTime", "difficulty", "servings", "estimatedCost", "ingredients", "instructions", "nutritionHighlights"]
        }
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text.trim());
    res.json({ success: true, recipe: parsed });
  } catch (error: any) {
    console.error("Recipe customizer error:", error);
    res.status(500).json({ error: error.message || "Failed to customize recipe" });
  }
});


// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FamilyChef AI Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

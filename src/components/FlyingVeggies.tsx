import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

interface Veggie {
  id: number;
  emoji: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
  rotationSpeed: number;
  opacity: number;
  isSliced?: boolean;
}

const VEGGIE_POOL = [
  "🥕", "🥦", "🍅", "🍆", "🥑", "🌽", "🫑", "🧅", "🥔", "🍋", "🍄", "🥬", "🧄",
  "🌶️", "🍍", "🍓", "🍎", "🍐", "🍊", "🍇", "🧀", "🥖", "🌱", "🍳", "🍗", "🦐"
];

interface FlyingVeggiesProps {
  darkMode?: boolean;
}

export default function FlyingVeggies({ darkMode = false }: FlyingVeggiesProps) {
  const [veggies, setVeggies] = useState<Veggie[]>([]);
  const [choppedCount, setChoppedCount] = useState(0);

  const generateVeggie = (id: number, overridePos = false): Veggie => {
    const size = Math.floor(Math.random() * 26) + 18; // 18px to 44px
    const initialX = Math.random() * 100; // %
    // If respawning, start from bottom of screen to float up nicely
    const initialY = overridePos ? 105 : Math.random() * 100; // %
    const duration = Math.random() * 20 + 20; // 20s to 40s
    const delay = overridePos ? 0 : Math.random() * -20;
    const driftX = Math.random() * 180 - 90; // pixels drift
    const driftY = -(Math.random() * 250 + 150); // float upwards
    const rotationSpeed = (Math.random() * 40 + 20) * (Math.random() > 0.5 ? 1 : -1);
    
    // Colorful light mode uses high opacity, dark mode keeps it subtle
    const opacity = darkMode 
      ? Math.random() * 0.12 + 0.08 // 8% - 20%
      : Math.random() * 0.25 + 0.22; // 22% - 47% (extremely colorful and bright!)

    return {
      id,
      emoji: VEGGIE_POOL[Math.floor(Math.random() * VEGGIE_POOL.length)],
      size,
      initialX,
      initialY,
      duration,
      delay,
      driftX,
      driftY,
      rotationSpeed,
      opacity,
      isSliced: false
    };
  };

  useEffect(() => {
    // Generate initial batch of 35 floating food items
    const initial = Array.from({ length: 35 }).map((_, i) => generateVeggie(i));
    setVeggies(initial);
  }, [darkMode]);

  const handleSlice = (id: number) => {
    setChoppedCount(prev => prev + 1);
    
    // Mark as sliced
    setVeggies(prev =>
      prev.map(v => (v.id === id ? { ...v, isSliced: true } : v))
    );

    // After completion of pop animation, respawn the veggie from the bottom
    setTimeout(() => {
      setVeggies(prev =>
        prev.map(v => (v.id === id ? generateVeggie(id, true) : v))
      );
    }, 600);
  };

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Floating slice count indicator in the top right background area */}
      <div className="absolute top-24 right-8 text-xs font-mono text-slate-400/30 dark:text-slate-500/20 pointer-events-none select-none text-right transition-all">
        <p className="tracking-widest uppercase text-[10px]">Kitchen Slices</p>
        <p className="text-xl font-bold tracking-tighter">{choppedCount}</p>
      </div>

      <AnimatePresence>
        {veggies.map((veggie) => {
          if (veggie.isSliced) {
            return (
              <motion.div
                key={`sliced-${veggie.id}`}
                className="absolute flex items-center justify-center pointer-events-none"
                style={{
                  left: `${veggie.initialX}%`,
                  top: `${veggie.initialY}%`,
                  fontSize: `${veggie.size}px`,
                  zIndex: 10,
                }}
                initial={{ scale: 1, opacity: veggie.opacity }}
                animate={{
                  scale: [1.3, 1.8, 0],
                  rotate: [0, 180, 360],
                  opacity: 0,
                  y: -50,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <div className="relative">
                  <span className="blur-[1px]">{veggie.emoji}</span>
                  {/* Floating cut splash particle effects */}
                  <span className="absolute -top-4 -left-4 text-xs">✨</span>
                  <span className="absolute -bottom-4 -right-4 text-xs">⚡</span>
                  <span className="absolute top-4 -right-4 text-xs">💫</span>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={veggie.id}
              className="absolute flex items-center justify-center filter blur-[0.2px] pointer-events-auto cursor-pointer hover:scale-125 transition-transform duration-200"
              style={{
                left: `${veggie.initialX}%`,
                top: `${veggie.initialY}%`,
                fontSize: `${veggie.size}px`,
                opacity: veggie.opacity,
              }}
              animate={{
                x: [0, veggie.driftX, 0],
                y: [0, veggie.driftY, 0],
              }}
              transition={{
                duration: veggie.duration,
                delay: veggie.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              onClick={() => handleSlice(veggie.id)}
            >
              <motion.div
                animate={{ rotate: [0, 360 * (veggie.rotationSpeed > 0 ? 1 : -1)] }}
                transition={{
                  duration: Math.abs(veggie.rotationSpeed),
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                {veggie.emoji}
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

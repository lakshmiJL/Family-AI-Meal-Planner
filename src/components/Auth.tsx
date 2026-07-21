import React, { useState } from "react";
import { UserSession } from "../types";
import { Mail, Lock, Shield, Sparkles, User, ArrowRight, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface AuthProps {
  onLogin: (session: UserSession) => void;
  darkMode: boolean;
}

export default function Auth({ onLogin, darkMode }: AuthProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isResetPassword, setIsResetPassword] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!email) {
      setError("Please enter your email address.");
      setLoading(false);
      return;
    }

    if (!isResetPassword && !password) {
      setError("Please enter your password.");
      setLoading(false);
      return;
    }

    setTimeout(() => {
      setLoading(false);
      if (isResetPassword) {
        setSuccess("Password reset email sent successfully! Please check your inbox.");
        setTimeout(() => setIsResetPassword(false), 3000);
      } else {
        onLogin({
          email: email,
          displayName: name || email.split("@")[0],
          isGuest: false,
          isLoggedIn: true,
        });
      }
    }, 1200);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin({
        email: "chef@example.com",
        displayName: "Alex",
        isGuest: false,
        isLoggedIn: true,
      });
    }, 1000);
  };

  const handleGuestLogin = () => {
    onLogin({
      isGuest: true,
      isLoggedIn: true,
    });
  };

  return (
    <div id="auth-container" className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-tr from-indigo-100 via-slate-50 to-emerald-100 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/30">
      
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        id="auth-card" 
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-white/70 dark:bg-slate-900/75 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/40 dark:border-slate-800/40 p-8 sm:p-10 relative overflow-hidden"
      >
        
        {/* Glow Effects */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#FF6B35]/25 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#10B981]/25 rounded-full blur-2xl pointer-events-none" />

        <div className="text-center mb-8 relative">
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 120 }}
            className="inline-flex items-center justify-center p-3.5 bg-gradient-to-br from-[#FF6B35]/10 to-[#EAB308]/10 dark:from-[#FF6B35]/20 dark:to-[#EAB308]/20 text-[#FF6B35] dark:text-[#FF8B60] rounded-2xl mb-4 shadow-inner"
          >
            <Sparkles className="w-7 h-7 animate-pulse" />
          </motion.div>
          <h1 className="text-3xl font-extrabold font-display tracking-tight text-slate-800 dark:text-white">
            BistroChef <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] font-black">AI</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-2 font-medium leading-relaxed">
            European-inspired family meal planning & vibrant fresh recipe curation
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl text-xs flex items-start gap-2 border border-red-500/20"
          >
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <span className="font-medium">{error}</span>
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs flex items-start gap-2 border border-emerald-500/20"
          >
            <Shield className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <span className="font-medium">{success}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && !isResetPassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-1"
            >
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Your Name</label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="text"
                  placeholder="e.g. Alex"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:bg-white dark:focus:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-white transition-all"
                />
              </div>
            </motion.div>
          )}

          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:bg-white dark:focus:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-white transition-all"
                required
              />
            </div>
          </div>

          {!isResetPassword && (
            <div className="space-y-1">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
                <button
                  type="button"
                  onClick={() => setIsResetPassword(true)}
                  className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:bg-white dark:focus:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-white transition-all"
                  required={!isResetPassword}
                />
              </div>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FF6B35] via-[#EAB308] to-[#10B981] hover:from-[#FF6B35] hover:to-[#10B981] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-[#FF6B35]/15 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : isResetPassword ? (
              "Send Reset Link"
            ) : isSignUp ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
            {!loading && <ArrowRight className="w-3.5 h-3.5" />}
          </motion.button>
        </form>

        {!isResetPassword && (
          <div className="mt-6 space-y-4">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-full border-t border-slate-200/60 dark:border-slate-800/40"></span>
              <span className="relative bg-white dark:bg-slate-900 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">or connect with</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700/50"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                <g transform="matrix(1, 0, 0, 1, 0, 0)">
                  <path d="M21.35,11.1H12v2.7h5.38C17,14.7 16,15.7 14.7,16.4l2.5,2C18.67,17 19.8,15.3 20.6,13.3a8.82,8.82,0,0,0,.75-2.2Z" fill="#4285F4"/>
                  <path d="M12,21a8.67,8.67,0,0,0,5.9-2.1l-2.5-2A5.44,5.44,0,0,1,12,17.9a5.53,5.53,0,0,1-5.18-3.83L4.22,16.1A8.93,8.93,0,0,0,12,21Z" fill="#34A853"/>
                  <path d="M6.82,14.07A5.32,5.32,0,0,1,6.5,12a5.32,5.32,0,0,1,.32-2.07L4.22,7.9A8.93,8.93,0,0,0,3,12a8.93,8.93,0,0,0,1.22,4.1Z" fill="#FBBC05"/>
                  <path d="M12,6.1a5.1,5.1,0,0,1,3.46,1.3l2.6-2.6A8.77,8.77,0,0,0,12,3,8.93,8.93,0,0,0,4.22,7.9l2.6,2A5.53,5.53,0,0,1,12,6.1Z" fill="#EA4335"/>
                </g>
              </svg>
              <span>Continue with Google</span>
            </motion.button>
          </div>
        )}

        <div className="mt-8 text-center space-y-4">
          {isResetPassword ? (
            <button
              onClick={() => setIsResetPassword(false)}
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
            >
              Back to Sign In
            </button>
          ) : (
             <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isSignUp ? "Already have an account?" : "New to BistroChef?"}{" "}
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </p>
          )}

          <div className="block pt-1">
            <button
              onClick={handleGuestLogin}
              className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors uppercase font-bold tracking-widest hover:underline cursor-pointer"
            >
              Continue as Guest
            </button>
          </div>
        </div>

        {/* Safety Disclaimer */}
        <div className="mt-8 pt-4 border-t border-slate-200/50 dark:border-slate-800/50 text-[9px] font-medium text-slate-400/80 text-center leading-relaxed">
          <p>
            BistroChef AI provides meal-planning suggestions for informational purposes only and is not a substitute for professional medical, nutritional, or dietary advice.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

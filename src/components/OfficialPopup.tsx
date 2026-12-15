"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowRight,
  Sparkles,
  Check,
  Calendar,
  MessageSquare,
} from "lucide-react";

export default function OfficialPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    // Check if previously dismissed in this session
    const hasSeen = sessionStorage.getItem("ephorsys_personal_popup_dismissed");
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("ephorsys_personal_popup_dismissed", "true");
  };

  const handleAction = (path: string) => {
    handleClose();
    router.push(path);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 overflow-hidden pointer-events-auto">
          {/* Subtle Translucent Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-md cursor-pointer"
          />

          {/* Compact, Ultra-Transparent Frosted Glass Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: "spring", damping: 24, stiffness: 340 }}
            className="relative w-full max-w-[410px] overflow-hidden rounded-3xl bg-[#031508]/65 backdrop-blur-2xl p-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_40px_rgba(116,194,22,0.12)] border border-white/15 z-10"
          >
            {/* Ambient Green Soft Glow in Background */}
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-[#74c316]/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-[#74c316]/15 rounded-full blur-3xl pointer-events-none" />

            {/* Subtle Top Glass Highlight */}
            <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            {/* Top Bar: Personal Avatar / Indicator + Close */}
            <div className="relative flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
               
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white tracking-tight">Ephorsys Engineering</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#74c316] animate-pulse" />
                  </div>
                  <p className="text-[10px] text-white/50">Personal Note from Founders</p>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={handleClose}
                type="button"
                aria-label="Close"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all active:scale-95 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Headline */}
            <div className="relative mb-3">
              <h3 className="text-[1.18rem] sm:text-lg font-extrabold text-white leading-snug tracking-tight">
                Looking to build or scale your{" "}
                <span className="text-[#74c316]">digital product?</span>
              </h3>
              <p className="text-xs text-white/75 mt-1.5 leading-relaxed font-normal">
                Whether you need a full-stack web platform, high-performance mobile app, or custom AI workflow, our core team is here to help you get started with zero friction.
              </p>
            </div>

            {/* Informative Quick Points */}
            <div className="space-y-2 mb-5 rounded-2xl bg-white/[0.05] border border-white/10 p-3">
              <div className="flex items-center gap-2 text-[11px] text-white/85">
                <span className="w-4 h-4 rounded-full bg-[#74c316]/20 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-[#74c316]" strokeWidth={3} />
                </span>
                <span>Free 30-min technical architecture roadmap</span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-white/85">
                <span className="w-4 h-4 rounded-full bg-[#74c316]/20 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-[#74c316]" strokeWidth={3} />
                </span>
                <span>Direct conversation with senior tech leads (No sales fluff)</span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-white/85">
                <span className="w-4 h-4 rounded-full bg-[#74c316]/20 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-[#74c316]" strokeWidth={3} />
                </span>
                <span>Guaranteed 100% NDA protection & scope estimate</span>
              </div>
            </div>

            {/* Actions: Glassmorphic CTA */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleAction("/consultancy")}
                className="group relative w-full h-11 rounded-xl bg-[#74c316] hover:bg-[#62a611] text-[#021004] font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(116,194,22,0.3)] hover:shadow-[0_0_25px_rgba(116,194,22,0.5)] cursor-pointer active:scale-[0.99]"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Schedule a Free Strategy Call</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => handleAction("/contact")}
                className="w-full h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white/90 font-medium text-xs transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3 h-3 text-[#74c316]" />
                <span>Drop a quick message instead</span>
              </button>
            </div>

            {/* Bottom Dismiss */}
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={handleClose}
                className="text-[10px] text-white/40 hover:text-white/70 transition-colors cursor-pointer"
              >
                I'm just browsing, thank you
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

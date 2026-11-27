import React, { useState, useEffect } from "react";
import { Sparkles, Check } from "lucide-react";

export type LogoStyleId = "editorial-allcaps" | "architectural-minimal" | "serif-classic" | "geometric-modern";

export interface LogoStyleConfig {
  id: LogoStyleId;
  label: string;
  description: string;
  render: (isDark?: boolean) => React.ReactNode;
}

export const LOGO_STYLES: LogoStyleConfig[] = [
  {
    id: "editorial-allcaps",
    label: "1. Editorial Spaced (All-Caps)",
    description: "Cinzel luxury serif with wide letter-spacing & architectural subtitle",
    render: (isDark = false) => (
      <div className="flex flex-col items-start leading-none">
        <span
          className={`font-cinzel text-lg sm:text-xl font-medium tracking-[0.24em] transition-colors ${
            isDark ? "text-white" : "text-charcoal"
          }`}
        >
          URBAN HABITAT
        </span>
        <span
          className={`text-[8px] sm:text-[8.5px] tracking-[0.32em] uppercase font-sans font-medium mt-1 transition-colors ${
            isDark ? "text-stone-400" : "text-stone-muted"
          }`}
        >
          Architectural Living
        </span>
      </div>
    ),
  },
  {
    id: "architectural-minimal",
    label: "2. Architectural Studio (Mono / Sans)",
    description: "Swiss architectural minimalism with micro-bullet and geometric tracking",
    render: (isDark = false) => (
      <div className="flex flex-col items-start leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-sans text-base sm:text-lg font-bold tracking-[0.16em] uppercase transition-colors ${
              isDark ? "text-white" : "text-charcoal"
            }`}
          >
            URBAN
          </span>
          <span className="w-1 h-1 rounded-full bg-terracotta inline-block" />
          <span
            className={`font-sans text-base sm:text-lg font-light tracking-[0.16em] uppercase transition-colors ${
              isDark ? "text-stone-300" : "text-stone-600"
            }`}
          >
            HABITAT
          </span>
        </div>
        <span
          className={`text-[8px] tracking-[0.28em] uppercase font-sans font-medium mt-1 transition-colors ${
            isDark ? "text-stone-400" : "text-stone-muted"
          }`}
        >
          Studio &amp; Living Archive
        </span>
      </div>
    ),
  },
  {
    id: "serif-classic",
    label: "3. Classic Atelier (Editorial Serif)",
    description: "Cormorant / Bodoni inspired warmth with established provenance",
    render: (isDark = false) => (
      <div className="flex flex-col items-start leading-none">
        <span
          className={`font-serif italic text-xl sm:text-2xl font-normal tracking-tight transition-colors ${
            isDark ? "text-white" : "text-charcoal"
          }`}
        >
          Urban Habitat
        </span>
        <span
          className={`text-[8px] tracking-[0.2em] uppercase font-sans font-medium mt-1 transition-colors ${
            isDark ? "text-stone-400" : "text-stone-muted"
          }`}
        >
          Est. 2026 · Atelier
        </span>
      </div>
    ),
  },
  {
    id: "geometric-modern",
    label: "4. Monolithic Emblem (Modern Mark)",
    description: "Sculptural 'UH' monogram with crisp architectural typography",
    render: (isDark = false) => (
      <div className="flex items-center gap-2.5 leading-none">
        <span
          className={`w-7 h-7 flex items-center justify-center rounded-sm font-cinzel text-xs font-semibold tracking-wider transition-colors ${
            isDark
              ? "bg-white text-charcoal"
              : "bg-charcoal text-white"
          }`}
        >
          UH
        </span>
        <div className="flex flex-col items-start">
          <span
            className={`font-cinzel text-base sm:text-lg font-semibold tracking-[0.18em] transition-colors ${
              isDark ? "text-white" : "text-charcoal"
            }`}
          >
            URBAN HABITAT
          </span>
          <span
            className={`text-[7.5px] tracking-[0.26em] uppercase font-sans font-medium mt-0.5 transition-colors ${
              isDark ? "text-stone-400" : "text-stone-muted"
            }`}
          >
            Permanent Living Forms
          </span>
        </div>
      </div>
    ),
  },
];

const STORAGE_KEY = "urban_habitat_logo_style";

export function useLogoStyle() {
  const [activeStyle, setActiveStyle] = useState<LogoStyleId>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(STORAGE_KEY) as LogoStyleId;
      if (saved && LOGO_STYLES.some((s) => s.id === saved)) {
        return saved;
      }
    }
    return "geometric-modern";
  });

  const setStyle = (id: LogoStyleId) => {
    setActiveStyle(id);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, id);
      window.dispatchEvent(new CustomEvent("logo_style_changed", { detail: id }));
    }
  };

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const custom = e as CustomEvent<LogoStyleId>;
      if (custom.detail) {
        setActiveStyle(custom.detail);
      }
    };
    window.addEventListener("logo_style_changed", handleEvent);
    return () => window.removeEventListener("logo_style_changed", handleEvent);
  }, []);

  return { activeStyle, setStyle };
}

export function BrandLogo({ isDark = false, className = "" }: { isDark?: boolean; className?: string }) {
  const { activeStyle } = useLogoStyle();
  const current = LOGO_STYLES.find((s) => s.id === activeStyle) || LOGO_STYLES[0];

  return <div className={`inline-block ${className}`}>{current.render(isDark)}</div>;
}

export function LogoPickerModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { activeStyle, setStyle } = useLogoStyle();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-10 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl bg-white rounded-sm shadow-dropdown border border-border overflow-hidden z-10 p-6 sm:p-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-parchment text-terracotta text-[10px] font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Interactive Brand Identity Chooser</span>
          </div>
          <h3 className="font-serif text-2xl text-charcoal font-medium">
            Choose Your Urban Habitat Logo Style
          </h3>
          <p className="text-xs text-stone-muted mt-1 font-body">
            Select a design below. The header, mobile drawer, and footer will update instantly in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {LOGO_STYLES.map((style) => {
            const isSelected = activeStyle === style.id;
            return (
              <button
                type="button"
                key={style.id}
                onClick={() => setStyle(style.id)}
                className={`w-full text-left p-4 rounded-sm border transition-all flex items-center justify-between gap-4 ${
                  isSelected
                    ? "border-charcoal bg-parchment/40 ring-1 ring-charcoal"
                    : "border-border hover:border-warm-stone-dark bg-white"
                }`}
              >
                <div className="space-y-2">
                  <div className="py-1">{style.render(false)}</div>
                  <p className="text-[11px] text-stone-muted">{style.description}</p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-charcoal text-white border-charcoal"
                      : "border-stone-300 text-transparent"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-charcoal text-white text-xs font-medium uppercase tracking-wider rounded-sm hover:bg-charcoal/90 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

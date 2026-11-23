import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { RoomCategory, FurnitureCategory } from "@/types";

interface FooterProps {
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateSeller: () => void;
  onNavigateAdmin: () => void;
}

export function Footer({
  onNavigateCatalog,
  onNavigateSeller,
  onNavigateAdmin,
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-charcoal text-parchment pt-20 pb-12 border-t border-charcoal/80">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-stone-800">
          {/* Brand Manifesto */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif text-3xl tracking-tight text-white">
              FURNIVIEW
            </h3>
            <p className="text-xs tracking-widest text-stone-400 uppercase">
              Architectural Living & Curated Craft
            </p>
            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              Connecting discerning homeowners and interior architects with independent master workshops. Every timber grain is honored; every piece built to outlast generations.
            </p>
            <div className="pt-2 text-xs text-stone-400">
              <span>Showrooms: Oslo • Kyoto • Milan • San Francisco</span>
            </div>
          </div>

          {/* Catalog Columns */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white">
              Explore Rooms
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              {["Living Room", "Dining Sanctuary", "Master Bedroom", "Study & Office", "Outdoor Terrace"].map((room, idx) => {
                const ids: RoomCategory[] = ["living", "dining", "bedroom", "office", "outdoor"];
                return (
                  <li key={room}>
                    <button
                      onClick={() => onNavigateCatalog({ room: ids[idx] })}
                      className="hover:text-terracotta transition-colors text-left"
                    >
                      {room}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Furniture Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white">
              Pieces
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              {["Sofas & Sectionals", "Lounge Chairs", "Dining Tables", "Credenzas", "Platform Beds", "Paper Lighting"].map((piece, idx) => {
                const cats: FurnitureCategory[] = ["sofas", "chairs", "tables", "storage", "beds", "lighting"];
                return (
                  <li key={piece}>
                    <button
                      onClick={() => onNavigateCatalog({ category: cats[idx] })}
                      className="hover:text-terracotta transition-colors text-left"
                    >
                      {piece}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Trade & Portals */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white">
              Work with Us
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <button
                  onClick={onNavigateSeller}
                  className="hover:text-terracotta transition-colors text-left font-medium text-stone-300"
                >
                  Artisan Seller Portal
                </button>
              </li>
              <li>
                <button
                  onClick={onNavigateAdmin}
                  className="hover:text-terracotta transition-colors text-left font-medium text-stone-300"
                >
                  Marketplace Admin
                </button>
              </li>
              <li>
                <span className="text-stone-500">Architect & Trade Program</span>
              </li>
              <li>
                <span className="text-stone-500">Fabric Swatch Service</span>
              </li>
              <li>
                <span className="text-stone-500">White-Glove Freight Care</span>
              </li>
            </ul>
          </div>

          {/* Newsletter (Journal) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white">
              The FurniView Journal
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Curated monographs on Scandinavian joinery, Japanese paper craft, and architectural interiors.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-emerald-400 bg-stone-900 p-2.5 rounded-sm border border-emerald-900/50">
                <Check className="h-4 w-4" />
                <span>You are subscribed to the journal.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full bg-stone-900 border border-stone-700 px-3 py-2 text-xs text-white placeholder:text-stone-500 rounded-sm focus:outline-none focus:border-terracotta"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="absolute right-1.5 top-1.5 p-1 text-stone-400 hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-[10px] text-stone-500">
                  Strictly non-commercial editorial dispatches. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Legal / Logistics Note */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} FurniView International Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6 text-[11px]">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Freight Guarantee</span>
            <span>Accessibility (WCAG 2.1 AA)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useState } from "react";
import { ArrowRight, Phone, Clock, MapPin, Store, Lock } from "lucide-react";
import { RoomCategory, FurnitureCategory } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { PaymentMethodLogos } from "@/components/ui/PaymentMethodLogos";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateSeller: () => void;
  onNavigateAdmin?: () => void;
}

type InfoTopic = "privacy" | "terms" | "freight" | "accessibility" | null;

const INFO_CONTENT: Record<
  Exclude<InfoTopic, null>,
  { title: string; body: string }
> = {
  privacy: {
    title: "Privacy Notice",
    body: "FurniView collects only essential session and shipping details required to coordinate studio commissions and freight scheduling.",
  },
  terms: {
    title: "Terms of Service",
    body: "All pieces are crafted by independent studios. Lead times and doorway clearance measurements are provided on each product specification sheet prior to checkout.",
  },
  freight: {
    title: "Freight & Delivery Guide",
    body: "Three logistics tiers are available at checkout: Standard Curbside ($99), Room of Choice ($179, complimentary over $2,500), and White-Glove Placement & Assembly ($249).",
  },
  accessibility: {
    title: "Accessibility Statement",
    body: "FurniView is committed to keyboard accessibility, readable contrast, clear focus indicators, and reduced-motion support across storefront workflows.",
  },
};

export function Footer({
  onNavigateCatalog,
  onNavigateSeller,
}: FooterProps) {
  const [activeInfoModal, setActiveInfoModal] = useState<InfoTopic>(null);

  return (
    <>
      <footer className="bg-charcoal text-parchment border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          {/* Main Editorial Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-stone-800">
            {/* Brand Summary */}
            <div className="sm:col-span-2 lg:col-span-4 space-y-4">
              <div>
                <BrandLogo isDark={true} />
              </div>
              <p className="text-xs font-body text-stone-400 leading-relaxed max-w-sm">
                Connecting discerning homeowners and interior architects with independent furniture makers. Every timber grain is honored; every silhouette proportioned for enduring spaces.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateCatalog()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-parchment hover:text-terracotta-light transition-colors"
                >
                  <span>Browse Full Archive</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
                </button>
              </div>
            </div>

            {/* Explore Rooms */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white font-sans">
                Explore Rooms
              </h4>
              <ul className="space-y-2.5 text-xs text-stone-400 font-body">
                {[
                  { id: "living" as RoomCategory, label: "Living Room" },
                  { id: "dining" as RoomCategory, label: "Dining Room" },
                  { id: "bedroom" as RoomCategory, label: "Master Bedroom" },
                  { id: "office" as RoomCategory, label: "Study & Office" },
                  { id: "outdoor" as RoomCategory, label: "Outdoor Terrace" },
                ].map((room) => (
                  <li key={room.id}>
                    <button
                      type="button"
                      onClick={() => onNavigateCatalog({ room: room.id })}
                      className="hover:text-terracotta-light transition-colors text-left"
                    >
                      {room.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Furniture Categories */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white font-sans">
                Furniture
              </h4>
              <ul className="space-y-2.5 text-xs text-stone-400 font-body">
                {[
                  { id: "sofas" as FurnitureCategory, label: "Sofas & Sectionals" },
                  { id: "chairs" as FurnitureCategory, label: "Lounge Chairs" },
                  { id: "tables" as FurnitureCategory, label: "Dining Tables" },
                  { id: "storage" as FurnitureCategory, label: "Credenzas & Storage" },
                  { id: "beds" as FurnitureCategory, label: "Platform Beds" },
                  { id: "lighting" as FurnitureCategory, label: "Lighting" },
                ].map((piece) => (
                  <li key={piece.id}>
                    <button
                      type="button"
                      onClick={() => onNavigateCatalog({ category: piece.id })}
                      className="hover:text-terracotta-light transition-colors text-left"
                    >
                      {piece.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Collections */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white font-sans">
                Collections
              </h4>
              <ul className="space-y-2.5 text-xs text-stone-400 font-body">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCatalog({ collection: "The Nordic Edit" })}
                    className="hover:text-terracotta-light transition-colors text-left"
                  >
                    The Nordic Edit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCatalog({ collection: "Kyoto Minimalist" })}
                    className="hover:text-terracotta-light transition-colors text-left"
                  >
                    Kyoto Minimalist
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCatalog({ collection: "Monolith Stone" })}
                    className="hover:text-terracotta-light transition-colors text-left"
                  >
                    Monolith Stone
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoModal("freight")}
                    className="hover:text-terracotta-light transition-colors text-left"
                  >
                    Freight Logistics
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Details (No Email Newsletter Input) */}
            <div className="sm:col-span-2 lg:col-span-2 space-y-3.5">
              <h4 className="text-[11px] font-semibold tracking-widest uppercase text-white font-sans">
                Contact Us
              </h4>
              <ul className="space-y-2.5 text-xs text-stone-400 font-body">
                <li className="flex items-start gap-2">
                  <Phone className="h-3.5 w-3.5 text-terracotta-light stroke-[1.5] shrink-0 mt-0.5" />
                  <span>+1 (415) 890-4200</span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 text-terracotta-light stroke-[1.5] shrink-0 mt-0.5" />
                  <span>Mon – Sat · 9:00 AM – 6:00 PM PST</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-terracotta-light stroke-[1.5] shrink-0 mt-0.5" />
                  <span>450 Sutter Street, San Francisco, CA</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Dedicated Seller Link Row (Clearly Separated) */}
          <div className="py-5 border-b border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-stone-300 font-body">
              <Store className="h-4 w-4 text-terracotta-light stroke-[1.5] shrink-0" />
              <span>
                Independent craft workshop or furniture studio?
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigateSeller}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-stone-700 hover:border-terracotta-light text-xs font-medium text-white hover:text-terracotta-light transition-colors self-start sm:self-auto"
            >
              <span>Partner Seller Portal</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
            </button>
          </div>

          {/* Safe Checkout SVG Logos Row */}
          <div className="py-6 border-b border-stone-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="text-[11px] uppercase tracking-wider text-stone-400 font-medium font-sans shrink-0">
                Guaranteed Safe Checkout
              </span>
              <PaymentMethodLogos theme="dark" />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-stone-400 font-body">
              <Lock className="h-3.5 w-3.5 text-stone-400 stroke-[1.5]" />
              <span>Protected Checkout via Stripe</span>
            </div>
          </div>

          {/* Bottom Legal & Storefront Links */}
          <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-stone-400 gap-4 font-body">
            <p className="text-stone-400">
              &copy; {new Date().getFullYear()} FurniView Marketplace. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px]">
              <button
                type="button"
                onClick={() => setActiveInfoModal("privacy")}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoModal("terms")}
                className="hover:text-white transition-colors"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoModal("freight")}
                className="hover:text-white transition-colors"
              >
                Freight Guide
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoModal("accessibility")}
                className="hover:text-white transition-colors"
              >
                Accessibility
              </button>
            </div>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={!!activeInfoModal}
        onClose={() => setActiveInfoModal(null)}
        title={activeInfoModal ? INFO_CONTENT[activeInfoModal].title : ""}
        maxWidth="md"
      >
        <p className="text-sm font-body text-stone-muted leading-relaxed">
          {activeInfoModal ? INFO_CONTENT[activeInfoModal].body : ""}
        </p>
      </Modal>
    </>
  );
}

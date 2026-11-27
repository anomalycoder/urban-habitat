import React from "react";

interface PaymentMethodLogosProps {
  theme?: "dark" | "light";
}

export function PaymentMethodLogos({ theme = "dark" }: PaymentMethodLogosProps) {
  const tileClass =
    theme === "dark"
      ? "inline-flex items-center justify-center h-7 px-2.5 rounded-sm bg-white/95 border border-stone-700/60 shadow-xs"
      : "inline-flex items-center justify-center h-7 px-2.5 rounded-sm bg-white border border-border shadow-xs";

  return (
    <div className="flex flex-wrap items-center gap-2" role="list" aria-label="Supported payment methods">
      {/* Apple Pay SVG Logo */}
      <span role="listitem" className={tileClass} title="Apple Pay" aria-label="Apple Pay">
        <svg viewBox="0 0 48 20" className="h-3.5 w-auto" aria-hidden="true">
          <path
            d="M11.7 5.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2zm.9 1.5c-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4-.1 0-2.3-.9-2.3-3.5 0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.6-3.2-1.6z"
            fill="#191919"
          />
          <path
            d="M23.6 3.5c2.1 0 3.5 1.4 3.5 3.4 0 2-1.5 3.4-3.6 3.4h-2.3v4.4h-1.6V3.5h4zm-2.4 5.5h2c1.4 0 2.2-.7 2.2-2.1s-.8-2.1-2.2-2.1h-2v4.2zm7.2 3.5c0-1.4 1.1-2.3 3-2.4l2.2-.1v-.6c0-.9-.6-1.4-1.6-1.4-.8 0-1.5.4-1.6 1.1h-1.5c.1-1.4 1.4-2.3 3.1-2.3 1.9 0 3.1 1 3.1 2.6v5.3h-1.5v-1.3h-.1c-.5.9-1.4 1.4-2.5 1.4-1.5 0-2.6-.9-2.6-2.3zm5.2-.6v-.7l-2 .1c-1.1.1-1.7.5-1.7 1.2 0 .7.6 1.2 1.5 1.2 1.3 0 2.2-.8 2.2-1.8zm3.7 5.5v-1.3c.2 0 .6.1.8.1.8 0 1.2-.3 1.5-1.2l.2-.5-2.9-7.9h1.7l2 6.2h.1l2-6.2h1.6l-3 8.4c-.7 1.9-1.5 2.5-3.1 2.5-.2 0-.7 0-.9-.1z"
            fill="#191919"
          />
        </svg>
      </span>

      {/* Google Pay SVG Logo */}
      <span role="listitem" className={tileClass} title="Google Pay" aria-label="Google Pay">
        <svg viewBox="0 0 46 20" className="h-3.5 w-auto" aria-hidden="true">
          <path
            d="M15.8 10.2c0-.5 0-.9-.1-1.4H10v2.6h3.3c-.1.8-.6 1.4-1.3 1.9v1.6h2.1c1.2-1.1 1.7-2.8 1.7-4.7z"
            fill="#4285F4"
          />
          <path
            d="M10 16c1.6 0 3-.5 4-1.4l-2-1.6c-.5.4-1.2.6-2 .6-1.5 0-2.8-1-3.3-2.4H4.6v1.6C5.6 14.8 7.7 16 10 16z"
            fill="#34A853"
          />
          <path
            d="M6.7 11.2c-.1-.4-.2-.8-.2-1.2s.1-.8.2-1.2V7.2H4.6C4.2 8 4 9 4 10s.2 2 .6 2.8l2.1-1.6z"
            fill="#FBBC05"
          />
          <path
            d="M10 6.4c.9 0 1.7.3 2.3.9l1.7-1.7C13 4.6 11.6 4 10 4 7.7 4 5.6 5.2 4.6 7.2l2.1 1.6c.5-1.4 1.8-2.4 3.3-2.4z"
            fill="#EA4335"
          />
          <path
            d="M21.4 11.4v3.4h-1.3V5.4h3.5c.9 0 1.6.3 2.2.8.6.6.9 1.3.9 2.2 0 .9-.3 1.6-.9 2.2-.6.5-1.3.8-2.2.8h-2.2zm0-4.7v3.4h2.2c.5 0 1-.2 1.3-.5.3-.3.5-.8.5-1.2 0-.5-.2-.9-.5-1.2-.3-.3-.8-.5-1.3-.5h-2.2zm7.5 1.3c1 0 1.7.3 2.2.8.5.5.8 1.2.8 2.1v3.9h-1.2v-.9h-.1c-.5.7-1.2 1.1-2.1 1.1-.7 0-1.4-.2-1.9-.7-.5-.4-.8-1-.8-1.7 0-.7.3-1.3.8-1.7.5-.4 1.3-.6 2.2-.6.8 0 1.4.1 1.9.4v-.3c0-.5-.2-.9-.5-1.2-.4-.3-.8-.4-1.3-.4-.7 0-1.3.3-1.7.9l-1.1-.7c.6-.9 1.6-1.4 2.8-1.4zm-1.7 4.7c0 .3.1.6.4.8.3.2.6.3 1 .3.6 0 1.1-.2 1.5-.6.4-.4.6-.8.6-1.4-.4-.3-1-.5-1.7-.5-.5 0-1 .1-1.3.4-.3.3-.5.6-.5 1zm11.9-4.5l-4.2 9.4h-1.3l1.5-3.3-2.7-6.1h1.4l2 4.7h.1l1.9-4.7h1.3z"
            fill="#5F6368"
          />
        </svg>
      </span>

      {/* Visa SVG Logo */}
      <span role="listitem" className={tileClass} title="Visa" aria-label="Visa">
        <svg viewBox="0 0 42 16" className="h-3 w-auto" aria-hidden="true">
          <path
            d="M16.6 1.8L13.9 14h-2.6l2.7-12.2h2.6zm11.2 7.9l1.4-3.8.8 3.8h-2.2zm2.9 4.3h2.4l-2.1-12.2h-2.2c-.5 0-.9.3-1.1.7L23.9 14h2.7l.5-1.5h3.3l.3 1.5zm-7-4c0-3.2-4.4-3.4-4.4-4.8 0-.4.4-.9 1.3-1 .4 0 1.7-.1 3 .6l.5-2.5c-.8-.3-1.8-.5-3-.5-3.2 0-5.4 1.7-5.4 4.1 0 1.8 1.6 2.8 2.8 3.4 1.2.6 1.7 1 1.7 1.5 0 .8-1 1.2-1.9 1.2-1.6 0-2.5-.4-3.2-.8l-.6 2.6c.7.3 2.1.6 3.5.6 3.4 0 5.6-1.7 5.7-4.4zm-11-8.2L8.4 14H5.6L3.5 4.2c-.1-.5-.3-.7-.7-.9-.7-.4-1.8-.7-2.8-.9l.1-.6h4.5c.6 0 1.1.4 1.2 1.1l1.1 5.8 2.7-6.9h3.1z"
            fill="#1A1F71"
          />
        </svg>
      </span>

      {/* Mastercard SVG Logo */}
      <span role="listitem" className={tileClass} title="Mastercard" aria-label="Mastercard">
        <svg viewBox="0 0 34 20" className="h-3.5 w-auto" aria-hidden="true">
          <circle cx="12" cy="10" r="7.5" fill="#EB001B" />
          <circle cx="22" cy="10" r="7.5" fill="#F79E1B" fillOpacity="0.92" />
          <path
            d="M17 4.1a7.48 7.48 0 00-2.6 5.9c0 2.4 1 4.5 2.6 5.9a7.48 7.48 0 002.6-5.9c0-2.4-1-4.5-2.6-5.9z"
            fill="#FF5F00"
          />
        </svg>
      </span>

      {/* American Express SVG Logo */}
      <span role="listitem" className={tileClass} title="American Express" aria-label="American Express">
        <svg viewBox="0 0 42 18" className="h-3.5 w-auto" aria-hidden="true">
          <rect x="0.5" y="1" width="41" height="16" rx="2" fill="#016FD0" />
          <path
            d="M7.6 12.6L9.7 5.4h2.1l2.1 7.2h-1.6l-.4-1.4H9.6l-.4 1.4H7.6zm2.4-2.7h1.6l-.8-2.9-.8 2.9zm4.7 2.7V5.4h2.4l1.3 4.8 1.3-4.8h2.4v7.2h-1.5V7.1l-1.5 5.5h-1.4l-1.5-5.5v5.5h-1.5zm8.7 0V5.4h4.7v1.3h-3.2v1.6h3v1.3h-3v1.7h3.2v1.3h-4.7zm5.5 0l2.1-3.7-2-3.5h1.8l1.2 2.2 1.2-2.2h1.7l-2 3.5 2.1 3.7h-1.8l-1.3-2.4-1.3 2.4h-1.7z"
            fill="#FFFFFF"
          />
        </svg>
      </span>

      {/* Stripe SVG Logo */}
      <span role="listitem" className={tileClass} title="Stripe" aria-label="Stripe">
        <svg viewBox="0 0 44 18" className="h-3.5 w-auto" aria-hidden="true">
          <path
            d="M7.8 7.5c0-.6.5-.9 1.3-.9 1.2 0 2.7.4 3.8 1V4.5c-1.3-.5-2.5-.7-3.8-.7-3.1 0-5.2 1.6-5.2 4.3 0 4.2 5.7 3.5 5.7 5.3 0 .7-.6 1-1.5 1-1.3 0-3-.5-4.3-1.3v3.2c1.4.6 2.9.9 4.3.9 3.2 0 5.4-1.6 5.4-4.3 0-4.5-5.7-3.7-5.7-5.4zm9-4.5l-3.4.7v2.4l-1.6.3v2.7l1.6-.3v4.4c0 2.4 1.2 3.6 3.5 3.6.9 0 1.6-.2 2.2-.4v-2.7c-.4.2-1 .3-1.4.3-.8 0-1.1-.4-1.1-1.3V8.8h2.5V6.1h-2.5l.2-3.1zm6.8 3.2l-.2 1.1h-.1V6.1h-3v10.6h3.4V9.9c.7-.9 1.9-.8 2.3-.6V6.1c-.4-.2-1.7-.4-2.4.1zm3.4-.1v10.6h3.4V6.1H27zm1.7-4.5c-1.1 0-1.9.8-1.9 1.8s.8 1.8 1.9 1.8c1.1 0 1.9-.8 1.9-1.8s-.8-1.8-1.9-1.8zm7.2 4.3c-1.3 0-2.2.6-2.7 1.1l-.2-.9h-3v13.8l3.4-.7v-3.2c.5.4 1.3.9 2.5.9 2.5 0 4.8-2 4.8-6.4-.1-3.9-2.4-4.6-4.8-4.6zm-.9 8.1c-.8 0-1.3-.3-1.6-.7V9.4c.3-.5.9-.8 1.6-.8 1.2 0 2.1 1.4 2.1 3.1 0 1.8-.8 3.2-2.1 3.2z"
            fill="#635BFF"
          />
        </svg>
      </span>
    </div>
  );
}

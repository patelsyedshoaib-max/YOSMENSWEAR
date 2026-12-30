import React from 'react';
import { Lock } from 'lucide-react';
import { getSafeExternalUrl } from '../lib/api';
import { OfficialInstagramLogo, OfficialWhatsAppLogo } from './ClothingIcons';

interface FooterProps {
  onRequestAdminAccess: () => void;
  showAdminTrigger?: boolean;
}

export function Footer({
  onRequestAdminAccess,
  showAdminTrigger = true,
}: FooterProps) {
  const instagramUrl = getSafeExternalUrl(
    import.meta.env.VITE_INSTAGRAM_URL as string | undefined,
    'https://instagram.com/yosmenswear'
  );
  const rawWhatsApp =
    (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') ||
    '918880813223';
  const whatsappUrl = `https://wa.me/${rawWhatsApp}?text=${encodeURIComponent(
    "Hello YOS MEN'S WEAR, I have a question regarding my Digital Stamp Card."
  )}`;

  return (
    <footer className="border-t border-white/10 bg-[#080809]">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="font-editorial text-xl font-semibold tracking-[0.16em] text-[#F8F7F4]">
              YOS MEN&apos;S WEAR
            </p>
            <p className="mt-1.5 text-xs text-[#8E8B84]">
              Fine Tailoring &amp; Menswear House · Private Client Loyalty Program
            </p>
          </div>

          {/* Official Instagram & WhatsApp Store Links */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2.5 rounded-lg border border-white/12 bg-[#141416] px-4 py-2 text-xs font-medium text-[#F8F7F4] transition-colors duration-150 hover:border-[#C9A24B]/60 hover:text-[#E2C478] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] whitespace-nowrap shrink-0"
              aria-label="Visit YOS MEN'S WEAR on Instagram"
            >
              <OfficialInstagramLogo className="h-4 w-4 text-[#E2C478]" />
              <span>Instagram</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2.5 rounded-lg border border-white/12 bg-[#141416] px-4 py-2 text-xs font-medium text-[#F8F7F4] transition-colors duration-150 hover:border-[#C9A24B]/60 hover:text-[#E2C478] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] whitespace-nowrap shrink-0"
              aria-label="Chat with YOS MEN'S WEAR on WhatsApp at 8880813223"
            >
              <OfficialWhatsAppLogo className="h-4 w-4 text-[#C9A24B]" />
              <span className="tabular-nums">WhatsApp · 8880813223</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-6 text-xs text-[#6F6D68]">
          <p>&copy; {new Date().getFullYear()} YOS MEN&apos;S WEAR. All rights reserved.</p>

          {/* Discreet hidden admin access button in the quiet footer corner */}
          {showAdminTrigger && (
            <button
              type="button"
              onClick={onRequestAdminAccess}
              aria-label="Staff security portal"
              title="Staff Portal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#3B3B40] transition-colors duration-150 hover:bg-white/[0.04] hover:text-[#8E8B84] focus-visible:text-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}

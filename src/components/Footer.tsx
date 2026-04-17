import { Camera } from 'lucide-react';

interface FooterProps {
  ownerName: string;
}

export function Footer({ ownerName }: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="py-16 border-t border-ink-800 pb-safe">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Camera className="w-4 h-4 text-accent-saffron" />
            <span className="font-display text-base">
              Suresh &amp; Family Moments
            </span>
          </div>

          <div className="text-xs font-mono tracking-wider text-ink-400 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {year} {ownerName}</span>
            <span className="hidden sm:inline text-ink-600">·</span>
            <span>Hosted on GitHub Pages</span>
            <span className="hidden sm:inline text-ink-600">·</span>
            <span>Photos stay private to you</span>
          </div>
        </div>

        <p className="mt-8 text-xs text-ink-500 max-w-2xl leading-relaxed">
          This site reads directly from your Google Photos library in your browser.
          No photos are uploaded, copied, or stored on any server. Close the tab and
          the session ends.
        </p>
      </div>
    </footer>
  );
}

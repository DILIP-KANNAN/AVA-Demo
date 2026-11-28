import {
  ShoppingBag,
  Search,
  FileText,
  MessageSquare,
  Camera,
  Settings,
  Phone,
  Clock,
  Calendar,
  Music,
  Wifi,
  WifiOff,
  Volume2,
  Bluetooth,
  BatteryFull,
  SignalHigh,
  Mic,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { ReactNode } from 'react';

export type PhoneScreenKey = 'home' | 'shopHome' | 'shopSearch' | 'shopResults' | 'shopSignin' | 'files' | 'pdf' | 'messages';

type ScreenProps = { overlay: string };

/* ---------- Status bar ---------- */

function StatusBar({
  wifiEnabled,
  bluetoothEnabled,
}: {
  wifiEnabled?: boolean;
  bluetoothEnabled?: boolean;
}) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="flex items-center justify-between bg-navy px-4 py-1.5 font-mono text-[10px] text-cream-100">
      <span>{time}</span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <SignalHigh size={11} />
        {bluetoothEnabled && (
          <span title="Bluetooth Connected" className="text-teal animate-pulse">
            <Bluetooth size={10} />
          </span>
        )}
        {wifiEnabled ? (
          <span title="Wi-Fi Active (Connected)" className="text-teal animate-pulse">
            <Wifi size={11} />
          </span>
        ) : (
          <span title="Wi-Fi Off" className="opacity-30">
            <WifiOff size={11} />
          </span>
        )}
        <BatteryFull size={12} />
      </span>
    </div>
  );
}

/* ---------- Home screen ---------- */

const apps = [
  { icon: Phone, label: 'Phone', bg: 'bg-teal' },
  { icon: MessageSquare, label: 'Messages', bg: 'bg-mustard' },
  { icon: ShoppingBag, label: 'ShopEasy', bg: 'bg-tangerine' },
  { icon: FileText, label: 'Files', bg: 'bg-coral' },
  { icon: Camera, label: 'Camera', bg: 'bg-teal' },
  { icon: Clock, label: 'Clock', bg: 'bg-mustard' },
  { icon: Calendar, label: 'Calendar', bg: 'bg-tangerine' },
  { icon: Settings, label: 'Settings', bg: 'bg-coral' },
];

function HomeScreen({ highlight }: { highlight?: string }) {
  return (
    <div className="flex h-full flex-col p-3">
      <div className="mb-2 rounded-lg border-2 border-navy/20 bg-white/60 p-2 text-center">
        <p className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">Sunday, 8 Dec</p>
      </div>
      <div className="grid flex-1 grid-cols-4 content-start gap-2">
        {apps.map(({ icon: Icon, label, bg }) => {
          const hot = highlight === label;
          return (
            <div key={label} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 border-navy ${bg} ${
                  hot ? 'animate-wiggle ring-2 ring-coral' : ''
                }`}
              >
                <Icon size={18} className="text-navy" />
              </div>
              <span className="text-[8px] font-semibold text-cream-100">{label}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-auto flex justify-center pb-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-navy bg-cream-100">
          <Mic size={13} className="text-navy" />
        </div>
      </div>
    </div>
  );
}

/* ---------- ShopEasy screens ---------- */

function ShopHome() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-tangerine px-3 py-2">
        <p className="font-display text-[11px] text-white">ShopEasy</p>
        <div className="mt-1 flex items-center gap-1 rounded-md border-2 border-navy bg-white px-2 py-1">
          <Search size={10} className="text-ink-muted" />
          <span className="text-[9px] text-ink-muted">Search products…</span>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2 p-3">
        {['Deals', 'Grocery', 'Fashion', 'Electronics'].map((c) => (
          <div
            key={c}
            className="flex items-center justify-center rounded-lg border-2 border-navy bg-cream-100 p-2 text-center text-[9px] font-bold text-ink"
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}

function ShopSearch() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-tangerine px-3 py-2">
        <div className="flex items-center gap-1 rounded-md border-2 border-navy bg-white px-2 py-1">
          <Search size={10} className="text-ink" />
          <span className="text-[10px] font-bold text-ink">
            rice<span className="animate-blink">|</span>
          </span>
        </div>
      </div>
      <div className="flex-1 space-y-2 p-3">
        {['Ponni Boiled Rice', 'Sona Masoori', 'Basmati Premium'].map((n) => (
          <div key={n} className="h-9 animate-pulse rounded-md border-2 border-navy/30 bg-cream-200" />
        ))}
      </div>
    </div>
  );
}

const results = [
  { name: 'Ponni Boiled Rice 5 kg', price: '₹340', tag: 'Best value/kg' },
  { name: 'Sona Masoori 10 kg', price: '₹620', tag: 'Bulk pack' },
  { name: 'Basmati Premium 1 kg', price: '₹145', tag: 'Premium' },
];

function ShopResults() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-tangerine px-3 py-2">
        <div className="flex items-center justify-between rounded-md border-2 border-navy bg-white px-2 py-1">
          <span className="text-[10px] font-bold text-ink">rice</span>
          <Search size={10} className="text-ink-muted" />
        </div>
      </div>
      <div className="flex-1 space-y-2 p-3">
        {results.map((r) => (
          <div key={r.name} className="rounded-lg border-2 border-navy bg-white p-2 shadow-chunk-sm">
            <p className="text-[10px] font-bold leading-tight text-ink">{r.name}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold text-teal-dark">{r.price}</span>
              <span className="rounded border border-navy/40 px-1 text-[7px] font-semibold uppercase text-ink-muted">
                {r.tag}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShopSignin() {
  return (
    <div className="relative flex h-full flex-col bg-tangerine/20">
      <div className="flex-1 p-3 opacity-40">
        <ShopHome />
      </div>
      <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 rounded-xl border-[3px] border-coral bg-white p-3 shadow-chunk-coral">
        <div className="flex items-center gap-1.5">
          <AlertTriangle size={13} className="text-coral" />
          <p className="font-display text-[10px] uppercase text-ink">Session expired</p>
        </div>
        <p className="mt-1 text-[9px] leading-snug text-ink-muted">
          Please sign in to continue shopping.
        </p>
        <button className="mt-2 w-full rounded-md border-2 border-navy bg-teal px-2 py-1 text-[9px] font-bold text-white">
          Use saved account
        </button>
        <button className="mt-1 w-full rounded-md border-2 border-navy bg-white px-2 py-1 text-[9px] font-bold text-ink">
          Not now
        </button>
      </div>
    </div>
  );
}

/* ---------- Files / PDF ---------- */

function FilesScreen() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-coral px-3 py-2">
        <div className="flex items-center gap-1 rounded-md border-2 border-navy bg-white px-2 py-1">
          <Search size={10} className="text-ink" />
          <span className="text-[10px] font-bold text-ink">assignment</span>
        </div>
      </div>
      <div className="flex-1 space-y-2 p-3">
        <div className="flex items-center gap-2 rounded-lg border-2 border-navy bg-white p-2 shadow-chunk-sm ring-2 ring-coral">
          <FileText size={16} className="shrink-0 text-coral" />
          <div>
            <p className="text-[9px] font-bold leading-tight text-ink">CS101_Assignment2.pdf</p>
            <p className="text-[8px] text-ink-muted">Documents · modified 3 days ago</p>
          </div>
        </div>
        {['Notes_Week9.pdf', 'Lab_Manual.pdf'].map((f) => (
          <div key={f} className="flex items-center gap-2 rounded-lg border-2 border-navy/30 bg-white/70 p-2">
            <FileText size={14} className="shrink-0 text-ink-muted" />
            <p className="text-[9px] text-ink-muted">{f}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PdfScreen() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-coral px-3 py-2">
        <p className="font-display text-[10px] text-white truncate">CS101_Assignment2.pdf</p>
      </div>
      <div className="flex-1 space-y-1.5 p-3">
        <div className="space-y-1">
          {[90, 100, 95, 60, 100, 85].map((w, i) => (
            <div key={i} className="h-1.5 rounded bg-navy/20" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="my-2 rounded-md border-2 border-coral bg-coral/10 p-2">
          <p className="text-[9px] font-bold leading-snug text-ink">
            Submission date: Monday, 8 December 2025
          </p>
        </div>
        {[100, 75, 95].map((w, i) => (
          <div key={i} className="h-1.5 rounded bg-navy/20" style={{ width: `${w}%` }} />
        ))}
        <div className="mt-2 flex items-center gap-1 rounded-md border-2 border-teal-dark bg-teal/10 p-1.5">
          <CheckCircle2 size={11} className="shrink-0 text-teal-dark" />
          <p className="text-[8px] font-bold text-teal-dark">Verified by AVA</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Messages ---------- */

const threads = [
  { from: 'College Office', text: 'Fee payment deadline extended to Friday.', important: true },
  { from: 'Mom', text: 'Call me this evening!', important: true },
  { from: 'Courier', text: 'Parcel arriving today, 3–6 pm.', important: true },
  { from: 'Delivery Bot', text: 'Rate your last order.', important: false },
];

function MessagesScreen() {
  return (
    <div className="flex h-full flex-col">
      <div className="bg-mustard px-3 py-2">
        <p className="font-display text-[11px] text-ink">Messages · 6 unread</p>
      </div>
      <div className="flex-1 space-y-2 p-3">
        {threads.map((t) => (
          <div
            key={t.from}
            className={`rounded-lg border-2 p-2 ${
              t.important ? 'border-navy bg-white shadow-chunk-sm ring-2 ring-teal' : 'border-navy/20 bg-white/60'
            }`}
          >
            <p className="text-[9px] font-bold text-ink">{t.from}</p>
            <p className="text-[8px] leading-snug text-ink-muted">{t.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Screen router ---------- */

export function PhoneScreenContent({ screen }: { screen: PhoneScreenKey }) {
  switch (screen) {
    case 'shopHome':
      return <ShopHome />;
    case 'shopSearch':
      return <ShopSearch />;
    case 'shopResults':
      return <ShopResults />;
    case 'shopSignin':
      return <ShopSignin />;
    case 'files':
      return <FilesScreen />;
    case 'pdf':
      return <PdfScreen />;
    case 'messages':
      return <MessagesScreen />;
    case 'home':
    default:
      return <HomeScreen highlight={screen === 'home' ? undefined : ''} />;
  }
}

const screenLabels: Record<PhoneScreenKey, string> = {
  home: 'Android home',
  shopHome: 'ShopEasy — home',
  shopSearch: 'ShopEasy — searching',
  shopResults: 'ShopEasy — results',
  shopSignin: 'ShopEasy — sign-in dialog',
  files: 'Files — searching',
  pdf: 'PDF viewer',
  messages: 'Messages — unread',
};

export function SimulatedPhone({
  screen,
  focus,
  overlay,
  wifiEnabled = false,
  bluetoothEnabled = false,
  volumeLevel = 50,
  toastMessage = null,
  showVolumeSlider = false,
  children,
}: {
  screen: PhoneScreenKey;
  focus: string;
  overlay: ReactNode;
  wifiEnabled?: boolean;
  bluetoothEnabled?: boolean;
  volumeLevel?: number;
  toastMessage?: string | null;
  showVolumeSlider?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[300px]">
      <div className="overflow-hidden rounded-[2rem] border-[3px] border-navy bg-navy-deep shadow-chunk-lg">
        <div className="flex justify-center pt-2">
          <div className="h-1.5 w-16 rounded-full bg-cream-100/40" />
        </div>
        <div className="mt-2 aspect-[9/17] overflow-hidden rounded-t-[1.4rem] bg-cream-100">
          <div className="flex h-full flex-col">
            <StatusBar wifiEnabled={wifiEnabled} bluetoothEnabled={bluetoothEnabled} />
            <div className="relative flex-1 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-teal/80 to-teal-dark/80">
                <PhoneScreenContent screen={screen} />
              </div>

              {/* Native Hardware Toast Simulation */}
              {toastMessage && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border-2 border-navy bg-navy/95 px-3 py-1 shadow-chunk-sm">
                  <CheckCircle2 size={12} className="text-teal" />
                  <span className="font-mono text-[9px] font-bold text-cream-100 uppercase tracking-wider">{toastMessage}</span>
                </div>
              )}

              {/* Android Volume Slider Toast */}
              {showVolumeSlider && (
                <div className="absolute right-2 top-8 z-30 flex flex-col items-center gap-1 rounded-xl border-2 border-navy bg-navy/95 p-1.5 shadow-chunk-sm">
                  <Volume2 size={12} className="text-teal" />
                  <div className="h-16 w-1.5 rounded-full bg-cream-100/30 overflow-hidden relative">
                    <div
                      className="absolute bottom-0 w-full bg-teal transition-all duration-300"
                      style={{ height: `${volumeLevel}%` }}
                    />
                  </div>
                  <span className="font-mono text-[7px] text-white font-bold">{volumeLevel}%</span>
                </div>
              )}

              {overlay}
            </div>
            <div className="flex justify-center gap-6 border-t-2 border-navy/40 bg-navy py-1.5">
              <div className="h-1.5 w-6 rounded-full bg-cream-100/60" />
              <div className="h-1.5 w-1.5 rounded-full bg-cream-100/60" />
              <div className="h-1.5 w-6 rounded-full bg-cream-100/60" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <span className="sticker bg-navy text-cream-100">SIMULATED</span>
        <span className="font-mono text-[10px] text-ink-muted">
          {screenLabels[screen]}
        </span>
      </div>
      {focus ? (
        <p className="mx-auto mt-2 max-w-[280px] text-center font-mono text-[10px] leading-snug text-ink-muted">
          Reading: {focus}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export type { ScreenProps };

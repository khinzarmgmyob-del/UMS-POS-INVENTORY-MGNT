import React, { useState, useEffect } from 'react';
import { 
  Barcode, 
  Search, 
  Clock, 
  Coins, 
  RotateCcw, 
  AlertTriangle,
  Zap,
  Menu,
  ShoppingBag,
  Sun,
  Moon
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/format';
import { sound } from '../utils/audio';

interface HeaderProps {
  onScanBarcode: (barcodeOrSku: string) => void;
  shiftSales: number;
  lowStockCount: number;
  onResetCart: () => void;
  soundEnabled: boolean;
  onNavigateToStock: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  cartCount?: number;
  cartTotal?: number;
  onOpenCart?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onScanBarcode,
  shiftSales,
  lowStockCount,
  onResetCart,
  soundEnabled,
  onNavigateToStock,
  onToggleSidebar,
  isSidebarCollapsed = false,
  cartCount = 0,
  cartTotal = 0,
  onOpenCart,
  theme,
  onToggleTheme
}) => {
  const [scanInput, setScanInput] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    if (soundEnabled) sound.playBeep(1400, 0.08);
    onScanBarcode(scanInput.trim());
    setScanInput('');
  };

  const handleSimulateRandomScan = () => {
    const barcodes = ['8850029011234', '8851122334455', '8859944112200', '8858800112233', '8853311998822', '8850228001122'];
    const randomCode = barcodes[Math.floor(Math.random() * barcodes.length)];
    if (soundEnabled) sound.playBeep(1800, 0.09);
    onScanBarcode(randomCode);
  };

  const isLight = theme === 'light';

  return (
    <header 
      id="app-header"
      className={`h-16 border-b px-4 sm:px-6 flex items-center justify-between shrink-0 select-none gap-3 transition-colors ${
        isLight 
          ? 'bg-white border-slate-200 text-slate-800 shadow-sm' 
          : 'bg-slate-900 border-slate-800 text-white'
      }`}
    >
      {/* Left: Sidebar Toggle Button & Search / Barcode Instant Input */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title={isSidebarCollapsed ? "Expand Navigation Menu (မနူးဖွင့်ရန်)" : "Collapse Navigation Menu (မနူးသိမ်းရန်)"}
            className={`p-2 rounded-xl border transition shrink-0 ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <form onSubmit={handleScanSubmit} className="relative flex-1">
          <Barcode className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
          <input
            id="global-barcode-scan-input"
            type="text"
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="Scan Barcode or Type SKU (e.g. BEV-001) & press Enter..."
            className={`w-full pl-10 pr-20 py-2 rounded-xl text-xs transition border focus:outline-none focus:ring-2 ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400 focus:ring-emerald-500/40 focus:border-emerald-500'
                : 'bg-slate-950/80 border-slate-700 text-white placeholder-slate-400 focus:ring-emerald-500/50 focus:border-emerald-500'
            }`}
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow transition"
          >
            <Search className="w-3 h-3" />
            Find
          </button>
        </form>

        {/* Quick Simulator Button */}
        <button
          id="simulate-scan-btn"
          onClick={handleSimulateRandomScan}
          title="Simulate Laser Gun Barcode Scan"
          className={`hidden md:flex px-3 py-2 rounded-xl text-xs font-semibold items-center gap-1.5 shrink-0 transition border ${
            isLight
              ? 'bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border-emerald-200'
              : 'bg-slate-800 hover:bg-slate-700/90 text-emerald-300 border-emerald-500/30'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Scan</span>
        </button>
      </div>

      {/* Right Stats & Action Badges + Theme Switcher */}
      <div className="flex items-center gap-2.5">
        {/* Top Corner Light / Dark Theme Switcher Button */}
        <button
          id="theme-toggle-top-btn"
          type="button"
          onClick={() => {
            if (soundEnabled) sound.playClick();
            onToggleTheme();
          }}
          title={isLight ? "Switch to Dark Mode (အမှောင်ရောင်ပြောင်းရန်)" : "Switch to Classic Light Mode (အလင်းရောင်ပြောင်းရန်)"}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition shadow-sm ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 shadow-slate-200'
              : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
          }`}
        >
          {isLight ? (
            <>
              <Moon className="w-4 h-4 text-slate-700" />
              <span className="hidden sm:inline text-slate-700">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline text-slate-200">Light</span>
            </>
          )}
        </button>

        {/* Quick Cart Trigger in Header (with live badge) */}
        {onOpenCart && (
          <button
            type="button"
            onClick={() => {
              if (soundEnabled) sound.playClick();
              onOpenCart();
            }}
            className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
              cartCount > 0
                ? isLight
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300 shadow-sm'
                  : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/50 shadow-md'
                : isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                  : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 border-slate-800'
            }`}
          >
            <div className="relative">
              <ShoppingBag className={`w-4 h-4 ${cartCount > 0 ? (isLight ? 'text-emerald-700' : 'text-emerald-400') : 'text-slate-400'}`} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-emerald-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="text-left hidden sm:block">
              <span className="text-[10px] block leading-tight opacity-75">Cart Order</span>
              <span className="text-xs font-bold font-mono">
                {cartCount > 0 ? formatCurrency(cartTotal) : 'Empty'}
              </span>
            </div>
          </button>
        )}

        {/* Low stock alert button */}
        {lowStockCount > 0 && (
          <button
            onClick={onNavigateToStock}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
              isLight 
                ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/30 text-red-400'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-500 animate-bounce" />
            <span>{lowStockCount} Low</span>
          </button>
        )}

        {/* Shift Sales Badge */}
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
          isLight 
            ? 'bg-slate-50 border-slate-200' 
            : 'bg-slate-950/60 border-slate-800'
        }`}>
          <Coins className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
          <div className="text-right">
            <span className={`text-[10px] block leading-tight font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Shift Sales</span>
            <span className={`text-xs font-bold ${isLight ? 'text-emerald-700 font-mono' : 'text-emerald-300 font-mono'}`}>
              {formatCurrency(shiftSales)}
            </span>
          </div>
        </div>

        {/* Live Clock */}
        <div className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950/60 border-slate-800 text-slate-300'
        }`}>
          <Clock className={`w-3.5 h-3.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`} />
          <span className="text-xs font-mono font-medium">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </span>
        </div>

        {/* Clear/Reset Cart Button */}
        <button
          id="clear-cart-header-btn"
          onClick={() => {
            if (soundEnabled) sound.playClick();
            onResetCart();
          }}
          title="Clear Current Active Cart"
          className={`p-2 rounded-xl border transition ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};



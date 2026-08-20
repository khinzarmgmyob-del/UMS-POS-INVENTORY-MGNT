import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  AlertTriangle, 
  Tag, 
  Layers, 
  Calendar,
  BarChart3,
  Settings,
  Sparkles,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { Product, ProductVariant } from '../../types';
import { formatCurrency, getExpiryStatus } from '../../utils/format';
import { sound } from '../../utils/audio';

interface PosTerminalViewProps {
  products: Product[];
  onAddToCart: (product: Product, selectedVariant?: ProductVariant) => void;
  soundEnabled: boolean;
  onOpenDrawer: (tab: 'report' | 'settings') => void;
  cartCount?: number;
  cartTotal?: number;
  onOpenCart?: () => void;
  theme?: 'light' | 'dark';
}

export const PosTerminalView: React.FC<PosTerminalViewProps> = ({
  products,
  onAddToCart,
  soundEnabled,
  onOpenDrawer,
  cartCount = 0,
  cartTotal = 0,
  onOpenCart,
  theme = 'light'
}) => {
  const isLight = theme === 'light';
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedVariantsMap, setSelectedVariantsMap] = useState<Record<string, ProductVariant>>({});

  // Categories list
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  // Filtered products
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.code.toLowerCase().includes(query) ||
      (p.barcode && p.barcode.includes(query)) ||
      p.variants.some((v) => v.name.toLowerCase().includes(query) || v.sku.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  const handleSelectVariant = (productId: string, variant: ProductVariant) => {
    setSelectedVariantsMap((prev) => ({
      ...prev,
      [productId]: variant
    }));
  };

  const handleAddClick = (product: Product) => {
    const selectedVariant = selectedVariantsMap[product.id] || (product.variants.length > 0 ? product.variants[0] : undefined);
    if (soundEnabled) sound.playBeep(1300, 0.06);
    onAddToCart(product, selectedVariant);
  };

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden p-4 sm:p-6 space-y-4 relative select-none ${
      isLight ? 'bg-slate-50' : 'bg-slate-950/40'
    }`}>
      {/* Quick Access Top Bar: Quick Report & Settings Slide Popup Triggers + Top Cart Trigger */}
      <div className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl shadow-sm shrink-0 border ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
      }`}>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className={`text-xs font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>
            POS Sales Terminal (အရောင်းမျက်နှာပြင်)
          </span>
          <span className={`text-[11px] hidden sm:inline ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            | {products.length} Products Available
          </span>
        </div>

        {/* Side Slide Popup Trigger Buttons & Cart Screen Button */}
        <div className="flex items-center gap-2">
          {/* Quick Cart Trigger */}
          {onOpenCart && (
            <button
              id="pos-top-open-cart-btn"
              type="button"
              onClick={() => {
                if (soundEnabled) sound.playClick();
                onOpenCart();
              }}
              title="Open Full Cart Screen (Cart မျက်နှာပြင်ဖွင့်ရန်)"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 border ${
                cartCount > 0
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-emerald-600/30'
                  : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              <div className="relative">
                <ShoppingBag className="w-3.5 h-3.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 font-black text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center ring-1 ring-slate-900">
                    {cartCount}
                  </span>
                )}
              </div>
              <span>Cart Screen {cartCount > 0 ? `(${formatCurrency(cartTotal)})` : '(အမှာစာ)'}</span>
            </button>
          )}

          {/* Quick Report Slide Button */}
          <button
            id="pos-open-report-drawer-btn"
            type="button"
            onClick={() => {
              if (soundEnabled) sound.playClick();
              onOpenDrawer('report');
            }}
            title="Open Quick Sales Report (ဘေးမှ Slide ဖွင့်ရန်)"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 border ${
              isLight 
                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200' 
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
            }`}
          >
            <BarChart3 className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            <span className="hidden sm:inline">အရောင်းအစီရင်ခံစာ</span>
            <span className="sm:hidden">Report</span>
          </button>

          {/* Quick Settings Slide Button */}
          <button
            id="pos-open-settings-drawer-btn"
            type="button"
            onClick={() => {
              if (soundEnabled) sound.playClick();
              onOpenDrawer('settings');
            }}
            title="Open POS & Printer Settings (ဆက်တင်များ Slide ဖွင့်ရန်)"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 border ${
              isLight 
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">POS ဆက်တင်</span>
            <span className="sm:hidden">Settings</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Search + Category Pills */}
      <div className="space-y-3 shrink-0">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="pos-product-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Product Title, Code (e.g. BEV-001), Barcode or Variant..."
            className={`w-full pl-11 pr-4 py-2.5 rounded-xl text-sm transition shadow-sm border focus:outline-none ${
              isLight 
                ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500' 
                : 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500'
            }`}
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  setSelectedCategory(cat);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                    : isLight
                      ? 'bg-white text-slate-700 border-slate-200 hover:text-slate-900 hover:bg-slate-100'
                      : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Catalog Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 space-y-2">
            <Tag className="w-10 h-10 text-slate-400" />
            <p className={`text-sm font-semibold ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>No matching items found</p>
            <p className="text-xs text-slate-500">Try changing your search or category filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
            {filteredProducts.map((p) => {
              const isLowStock = p.baseStockQty <= p.minStockAlertLimit;
              const isOutOfStock = p.baseStockQty <= 0;
              const activeVariant = selectedVariantsMap[p.id] || (p.variants.length > 0 ? p.variants[0] : undefined);
              const variantExtraPrice = activeVariant?.additionalPrice || 0;
              const effectivePrice = p.baseUnitPrice + variantExtraPrice;

              return (
                <div
                  key={p.id}
                  id={`product-card-${p.id}`}
                  className={`rounded-2xl border transition-all duration-150 p-4 flex flex-col justify-between group shadow-sm ${
                    isLight
                      ? isLowStock
                        ? 'bg-white border-red-300 shadow-red-100'
                        : 'bg-white border-slate-200 hover:border-emerald-500 hover:shadow-md'
                      : isLowStock
                        ? 'bg-slate-900/90 border-red-500/50 shadow-red-950/10'
                        : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/60 hover:shadow-emerald-950/20'
                  }`}
                >
                  {/* Top Metadata Header */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-[11px] font-mono font-semibold flex items-center gap-1.5 ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        {p.code}
                      </span>
                      {isLowStock && (
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold flex items-center gap-1 ${
                          isLight 
                            ? 'bg-red-50 text-red-700 border-red-200' 
                            : 'bg-red-500/20 text-red-400 border-red-500/30'
                        }`}>
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          LOW STOCK
                        </span>
                      )}
                    </div>

                    {/* Product Title */}
                    <h3 className={`text-sm font-bold transition-colors line-clamp-2 ${
                      isLight ? 'text-slate-900 group-hover:text-emerald-700' : 'text-white group-hover:text-emerald-300'
                    }`}>
                      {p.name}
                    </h3>
                    <span className={`text-[10px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{p.category}</span>

                    {/* Variant Selector (if item has variants) */}
                    {p.variants.length > 0 && (
                      <div className={`mt-3 p-2 rounded-xl border space-y-1.5 ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                      }`}>
                        <span className={`text-[10px] font-semibold block ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Select Variant:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {p.variants.map((v) => {
                            const isChosen = (activeVariant?.id || p.variants[0].id) === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => handleSelectVariant(p.id, v)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition ${
                                  isChosen
                                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                                    : isLight
                                      ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                                }`}
                              >
                                {v.name}
                                {v.additionalPrice > 0 && ` (+${formatCurrency(v.additionalPrice)})`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Expiry Badge if available */}
                    {p.batches && p.batches.length > 0 && (
                      <div className={`mt-2 flex items-center gap-1.5 text-[10px] ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}>
                        <Calendar className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Exp: {p.batches[0]?.expiryDate || 'N/A'}</span>
                      </div>
                    )}
                  </div>

                  {/* Stock Conversion Matrix Pill */}
                  <div className={`mt-3 pt-3 border-t space-y-2 ${
                    isLight ? 'border-slate-100' : 'border-slate-800/80'
                  }`}>
                    <div className={`p-2 rounded-xl border flex items-center justify-between text-[11px] ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800/60'
                    }`}>
                      <div className={`flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        <Layers className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                        <span>Stock:</span>
                      </div>
                      <div className={`font-mono font-semibold space-x-2 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                        {p.availableUoms.slice(0, 2).map((u) => {
                          const convertedQty = p.baseStockQty / u.conversionFactor;
                          return (
                            <span key={u.id} className={isLight ? 'text-slate-800' : 'text-slate-300'}>
                              {convertedQty.toFixed(1)} <span className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{u.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Price & Add to Cart Button */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className={`text-[10px] block font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          Per {p.baseUom.name}
                        </span>
                        <span className={`text-base font-extrabold font-mono ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                          {formatCurrency(effectivePrice)}
                        </span>
                      </div>

                      <button
                        id={`add-to-cart-btn-${p.id}`}
                        disabled={isOutOfStock}
                        onClick={() => handleAddClick(p)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                          isOutOfStock
                            ? isLight
                              ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 active:scale-95'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Cart Pop Up Icon with Live Noti Badge (1, 2, 3...) & Price Preview */}
      {onOpenCart && (
        <div className="fixed bottom-6 right-6 z-30 animate-bounce-subtle">
          <button
            id="floating-cart-popup-btn"
            type="button"
            onClick={() => {
              if (soundEnabled) sound.playClick();
              onOpenCart();
            }}
            className={`group flex items-center gap-3.5 px-5 py-3.5 rounded-full shadow-2xl transition-all duration-200 border ${
              cartCount > 0
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-emerald-900/40 scale-105 hover:scale-110 ring-4 ring-emerald-500/20'
                : isLight
                  ? 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 shadow-slate-400/30'
                  : 'bg-slate-900/95 hover:bg-slate-800 text-slate-300 border-slate-700 shadow-slate-950/60'
            }`}
          >
            {/* Cart Icon + Notification Badge 1, 2, 3... */}
            <div className="relative">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${cartCount > 0 ? 'bg-white/20' : isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-white'}`}>
                <ShoppingBag className="w-5 h-5" />
              </div>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 font-black text-xs min-w-[22px] h-[22px] px-1 rounded-full flex items-center justify-center ring-2 ring-white shadow-md animate-pulse">
                  {cartCount}
                </span>
              )}
            </div>

            {/* Cart Text & Live Total */}
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider block">
                  {cartCount > 0 ? `${cartCount} Items In Cart` : 'Open Cart'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-100 group-hover:translate-x-1 transition-transform" />
              </div>
              <span className={`text-sm font-extrabold font-mono block leading-tight ${cartCount > 0 ? 'text-amber-300' : isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {cartCount > 0 ? formatCurrency(cartTotal) : '0 Ks'}
              </span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

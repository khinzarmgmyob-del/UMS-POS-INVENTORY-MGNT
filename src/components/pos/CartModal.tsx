import React, { useState } from 'react';
import { 
  X, 
  ShoppingBag, 
  Trash2, 
  Settings2, 
  Plus, 
  Minus, 
  Gift, 
  ArrowRight, 
  PauseCircle, 
  PlayCircle, 
  Percent, 
  Check, 
  Calendar, 
  Tag, 
  Sparkles, 
  Receipt,
  Layers,
  ChevronDown,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search
} from 'lucide-react';
import { CartItem, UnitOfMeasure, StockBatch } from '../../types';
import { formatCurrency, calculateLineTotal, getExpiryStatus, formatDate } from '../../utils/format';
import { sound } from '../../utils/audio';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onSetQuantity: (index: number, qty: number) => void;
  onUpdateUom: (index: number, uom: UnitOfMeasure) => void;
  onUpdateBatch?: (index: number, batch: StockBatch) => void;
  onUpdateLineDiscountPercent: (index: number, discountPercent: number) => void;
  onToggleLineFoc: (index: number) => void;
  onRemoveItem: (index: number) => void;
  onOpenLineConfig: (item: CartItem) => void;
  onClearCart: () => void;
  globalDiscount: number;
  setGlobalDiscount: (discount: number) => void;
  onProceedCheckout: () => void;
  heldOrders: { id: string; cart: CartItem[]; timestamp: Date; name: string }[];
  onHoldCurrentCart: () => void;
  onRecallHeldCart: (id: string) => void;
  soundEnabled: boolean;
  theme?: 'light' | 'dark';
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onSetQuantity,
  onUpdateUom,
  onUpdateBatch,
  onUpdateLineDiscountPercent,
  onToggleLineFoc,
  onRemoveItem,
  onOpenLineConfig,
  onClearCart,
  globalDiscount,
  setGlobalDiscount,
  onProceedCheckout,
  heldOrders,
  onHoldCurrentCart,
  onRecallHeldCart,
  soundEnabled,
  theme = 'light'
}) => {
  const isLight = theme === 'light';

  // Column Visibility Toggles (as requested: UOM, Expired, SKU, Tax)
  const [showUomColumn, setShowUomColumn] = useState<boolean>(true);
  const [showExpiredColumn, setShowExpiredColumn] = useState<boolean>(true);
  const [showSkuColumn, setShowSkuColumn] = useState<boolean>(true);
  const [showTaxColumn, setShowTaxColumn] = useState<boolean>(false);

  // Expiry Filter & Search State
  const [expiryFilterMode, setExpiryFilterMode] = useState<'all' | '2026' | '2027' | 'expired_soon'>('all');
  const [cartSearchQuery, setCartSearchQuery] = useState<string>('');

  const [showHeldList, setShowHeldList] = useState<boolean>(false);
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount');
  const [discountPercentValue, setDiscountPercentValue] = useState<number>(0);

  if (!isOpen) return null;

  // Filter items in cart based on search and expiry filter
  const filteredCartWithOriginalIndex = cart.map((item, originalIndex) => ({
    item,
    originalIndex
  })).filter(({ item }) => {
    // Search query filter
    const q = cartSearchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      item.product.name.toLowerCase().includes(q) ||
      item.product.code.toLowerCase().includes(q) ||
      (item.selectedBatch?.expiryDate && item.selectedBatch.expiryDate.includes(q));

    if (!matchesSearch) return false;

    // Expiry date filter
    const currentExp = item.selectedBatch?.expiryDate || item.product.batches?.[0]?.expiryDate;
    if (expiryFilterMode === 'all') return true;
    if (!currentExp) return false;

    if (expiryFilterMode === '2026') {
      return currentExp.startsWith('2026');
    }
    if (expiryFilterMode === '2027') {
      return currentExp.startsWith('2027') || currentExp.startsWith('2028');
    }
    if (expiryFilterMode === 'expired_soon') {
      const expStatus = getExpiryStatus(currentExp);
      return expStatus.status === 'expired' || expStatus.status === 'expiring_soon';
    }

    return true;
  });

  // Calculate cart sums
  const subtotal = cart.reduce((sum, item) => {
    const additionalPrice = item.selectedVariant?.additionalPrice || 0;
    const calc = calculateLineTotal(
      item.quantity,
      item.unitPrice,
      additionalPrice,
      item.lineDiscountPercent,
      item.lineTaxPercent,
      item.isFoc
    );
    return sum + calc.total;
  }, 0);

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const activeDiscountAmount = discountType === 'amount' 
    ? globalDiscount 
    : (subtotal * (discountPercentValue / 100));

  const grandTotal = Math.max(0, subtotal - activeDiscountAmount);

  const handlePercentDiscountChange = (pct: number) => {
    setDiscountPercentValue(pct);
    setGlobalDiscount(Math.round(subtotal * (pct / 100)));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-2 sm:p-4 md:p-6 select-none animate-fadeIn">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
      />

      {/* Main Cart Modal Window */}
      <div 
        id="full-cart-screen-modal"
        className={`relative w-full max-w-6xl h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10 border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-800'
            : 'bg-slate-900 border-slate-800 text-slate-100'
        }`}
      >
        {/* Top Cart Modal Header with Title & Top Actions */}
        <div className={`p-4 sm:p-5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/30">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-base sm:text-lg font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Cart Order Screen (အမှာစာအသေးစိတ်)
                </h2>
                {cart.length > 0 && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${
                    isLight 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}>
                    {cart.length} Lines ({totalItemsCount} Units)
                  </span>
                )}
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                ပစ္စည်းအရေအတွက်၊ FOC၊ လျှော့ဈေး %၊ ယူနစ်နှင့် သက်တမ်းကုန်ရက် (Expired / Batch) ကို စိတ်ကြိုက်ရွေးချယ်နိုင်ပါသည်
              </p>
            </div>
          </div>

          {/* Top Actions: Hold, Clear & Close */}
          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  onHoldCurrentCart();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
                  isLight 
                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300' 
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                }`}
              >
                <PauseCircle className="w-4 h-4" />
                <span>Hold Order</span>
              </button>
            )}

            {heldOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHeldList(!showHeldList)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
                  isLight 
                    ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300' 
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                }`}
              >
                <PlayCircle className="w-4 h-4" />
                <span>{heldOrders.length} Held</span>
              </button>
            )}

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  onClearCart();
                }}
                title="Clear all cart items"
                className={`p-2 rounded-xl transition border ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 border-slate-200' 
                    : 'bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border-slate-700'
                }`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              id="close-cart-modal-btn"
              onClick={() => {
                if (soundEnabled) sound.playClick();
                onClose();
              }}
              className={`p-2 rounded-xl transition flex items-center gap-1 text-xs font-bold border ${
                isLight 
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700'
              }`}
            >
              <span className="hidden sm:inline">ပိတ်သိမ်းရန်</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter & Column Controls Bar (Expired Date Filter + Columns Visibility) */}
        <div className={`px-4 sm:px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 ${
          isLight ? 'bg-slate-100/90 border-slate-200' : 'bg-slate-900 border-slate-800/80'
        }`}>
          {/* Left: Expired Date Quick Filters & Search */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
              <Filter className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
              <span>Filter Expired:</span>
            </div>

            <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setExpiryFilterMode('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  expiryFilterMode === 'all'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                }`}
              >
                All Batches
              </button>
              <button
                type="button"
                onClick={() => setExpiryFilterMode('expired_soon')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                  expiryFilterMode === 'expired_soon'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : isLight ? 'text-amber-800 hover:bg-amber-50' : 'text-amber-400 hover:bg-slate-800'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                Expiring Soon
              </button>
              <button
                type="button"
                onClick={() => setExpiryFilterMode('2026')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  expiryFilterMode === '2026'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                }`}
              >
                2026 Exp
              </button>
              <button
                type="button"
                onClick={() => setExpiryFilterMode('2027')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  expiryFilterMode === '2027'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                }`}
              >
                2027+ Fresh
              </button>
            </div>

            {/* In-cart search input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={cartSearchQuery}
                onChange={(e) => setCartSearchQuery(e.target.value)}
                placeholder="Search item / batch..."
                className={`pl-8 pr-3 py-1 rounded-xl text-xs border focus:outline-none transition ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Right: Column Visibility Checkboxes */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className={`text-[11px] font-semibold hidden md:inline ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Columns:</span>

            {/* UOM Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition">
              <input
                type="checkbox"
                checked={showUomColumn}
                onChange={(e) => setShowUomColumn(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
              />
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>UOM</span>
            </label>

            {/* Expired Date Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition">
              <input
                type="checkbox"
                checked={showExpiredColumn}
                onChange={(e) => setShowExpiredColumn(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
              />
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Expired</span>
            </label>

            {/* SKU / Barcode Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition">
              <input
                type="checkbox"
                checked={showSkuColumn}
                onChange={(e) => setShowSkuColumn(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
              />
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>SKU</span>
            </label>

            {/* Tax Column Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition">
              <input
                type="checkbox"
                checked={showTaxColumn}
                onChange={(e) => setShowTaxColumn(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
              />
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Tax %</span>
            </label>
          </div>
        </div>

        {/* Held Orders Dropdown if toggled */}
        {showHeldList && heldOrders.length > 0 && (
          <div className={`p-3 border-b space-y-2 shrink-0 ${
            isLight ? 'bg-amber-50/80 border-amber-200' : 'bg-amber-950/40 border-amber-800/60'
          }`}>
            <span className={`text-xs font-bold uppercase tracking-wider block ${isLight ? 'text-amber-900' : 'text-amber-300'}`}>
              Held Customer Carts (ဆိုင်းငံ့ထားသော အမှာစာများ):
            </span>
            <div className="flex flex-wrap gap-2">
              {heldOrders.map((h) => (
                <div 
                  key={h.id}
                  className={`p-2 rounded-xl border flex items-center gap-3 text-xs ${
                    isLight ? 'bg-white border-amber-300' : 'bg-slate-900 border-amber-600/40'
                  }`}
                >
                  <div>
                    <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{h.name}</span>
                    <span className={`text-[10px] ml-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>({h.cart.length} items)</span>
                  </div>
                  <button
                    onClick={() => {
                      onRecallHeldCart(h.id);
                      setShowHeldList(false);
                    }}
                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold"
                  >
                    Recall (ပြန်ယူရန်)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cart Items Table Body */}
        <div className="flex-1 overflow-auto p-3 sm:p-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
              <div className={`w-16 h-16 rounded-3xl flex items-center justify-center border ${
                isLight ? 'bg-slate-100 border-slate-200 text-slate-400' : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}>
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <p className={`text-base font-bold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>Cart is Empty</p>
                <p className={`text-xs mt-1 max-w-xs ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                  ကျေးဇူးပြု၍ POS Screen မှ ကုန်ပစ္စည်းများကို နှိပ်၍ သို့မဟုတ် ဘားကုဒ်ဖတ်၍ ထည့်သွင်းပါ
                </p>
              </div>
            </div>
          ) : filteredCartWithOriginalIndex.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
              <Filter className="w-8 h-8 text-slate-400 mx-auto" />
              <p className={`text-sm font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>No matching items for this expiry filter</p>
              <button
                onClick={() => {
                  setExpiryFilterMode('all');
                  setCartSearchQuery('');
                }}
                className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className={`w-full rounded-2xl overflow-hidden shadow-sm border ${
              isLight ? 'border-slate-200 bg-white' : 'border-slate-800 bg-slate-900/70'
            }`}>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className={`border-b font-bold uppercase tracking-wider text-[11px] ${
                    isLight 
                      ? 'bg-slate-100/90 border-slate-200 text-slate-700' 
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <th className="py-3 px-3 text-center w-12">Nos</th>
                    <th className="py-3 px-3 min-w-[170px]">Items (ပစ္စည်းအမည်)</th>
                    {showSkuColumn && <th className="py-3 px-3">SKU / Code</th>}
                    {showUomColumn && <th className="py-3 px-3 min-w-[100px]">UOM (ယူနစ်)</th>}
                    {showExpiredColumn && <th className="py-3 px-3 min-w-[150px]">Expired (သက်တမ်း)</th>}
                    <th className="py-3 px-3 text-center min-w-[120px]">Qty (အရေအတွက်)</th>
                    <th className="py-3 px-3 text-right">Price (ဈေးနှုန်း)</th>
                    <th className="py-3 px-3 text-right">Amt (ကျသင့်ငွေ)</th>
                    <th className="py-3 px-3 text-center w-16">FOC</th>
                    <th className="py-3 px-3 text-center min-w-[85px]">Dis %</th>
                    {showTaxColumn && <th className="py-3 px-3 text-center">Tax %</th>}
                    <th className="py-3 px-3 text-right min-w-[100px]">Net Amt</th>
                    <th className="py-3 px-3 text-center w-16">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isLight ? 'divide-slate-200' : 'divide-slate-800/80'}`}>
                  {filteredCartWithOriginalIndex.map(({ item, originalIndex }) => {
                    const additionalPrice = item.selectedVariant?.additionalPrice || 0;
                    const effectiveUnitPrice = item.unitPrice + additionalPrice;
                    const grossAmount = effectiveUnitPrice * item.quantity;
                    const lineCalc = calculateLineTotal(
                      item.quantity,
                      item.unitPrice,
                      additionalPrice,
                      item.lineDiscountPercent,
                      item.lineTaxPercent,
                      item.isFoc
                    );

                    // Selected Batch details
                    const selectedBatch = item.selectedBatch || item.product.batches?.[0];
                    const expStatus = getExpiryStatus(selectedBatch?.expiryDate || item.product.expiryDate);
                    const availableBatches = item.product.batches && item.product.batches.length > 0 ? item.product.batches : [];

                    return (
                      <tr 
                        key={item.id} 
                        className={`transition ${
                          isLight 
                            ? 'hover:bg-slate-50/90' 
                            : 'hover:bg-slate-800/50'
                        }`}
                      >
                        {/* 1. Nos */}
                        <td className={`py-3 px-3 text-center font-bold font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          {originalIndex + 1}
                        </td>

                        {/* 2. Items */}
                        <td className="py-3 px-3">
                          <div className="space-y-0.5">
                            <span className={`font-bold block text-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {item.product.name}
                            </span>
                            {item.selectedVariant && (
                              <span className={`text-[10px] font-medium block ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                                Variant: {item.selectedVariant.name} (+{formatCurrency(item.selectedVariant.additionalPrice)})
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 3. SKU / Code (Optional) */}
                        {showSkuColumn && (
                          <td className={`py-3 px-3 font-mono text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                            {item.product.code}
                          </td>
                        )}

                        {/* 4. UOM (Optional) */}
                        {showUomColumn && (
                          <td className="py-3 px-3">
                            <select
                              value={item.selectedUom.id}
                              onChange={(e) => {
                                const targetUom = item.product.availableUoms.find(u => u.id === e.target.value);
                                if (targetUom) {
                                  onUpdateUom(originalIndex, targetUom);
                                }
                              }}
                              className={`w-full px-2 py-1 rounded-lg text-xs font-semibold focus:outline-none border ${
                                isLight 
                                  ? 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-1 focus:ring-emerald-500' 
                                  : 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-1 focus:ring-emerald-500'
                              }`}
                            >
                              {item.product.availableUoms.map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.name} (x{u.conversionFactor})
                                </option>
                              ))}
                            </select>
                          </td>
                        )}

                        {/* 5. Expired (Clean Select Dropdown with Expired Date & Available Qty - No Batch No.) */}
                        {showExpiredColumn && (
                          <td className="py-3 px-3 min-w-[150px]">
                            <select
                              value={selectedBatch?.expiryDate || availableBatches[0]?.expiryDate || ''}
                              onChange={(e) => {
                                const chosenExp = e.target.value;
                                const matchingBatch = availableBatches.find(b => b.expiryDate === chosenExp);
                                if (matchingBatch && onUpdateBatch) {
                                  onUpdateBatch(originalIndex, matchingBatch);
                                } else if (onUpdateBatch) {
                                  onUpdateBatch(originalIndex, {
                                    batchNumber: `EXP-${chosenExp}`,
                                    expiryDate: chosenExp,
                                    baseQuantity: item.product.baseStockQty
                                  });
                                }
                              }}
                              className={`w-full px-2 py-1 rounded-lg text-xs font-semibold focus:outline-none border ${
                                isLight 
                                  ? 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-1 focus:ring-emerald-500' 
                                  : 'bg-slate-950 border-slate-700 text-slate-200 focus:ring-1 focus:ring-emerald-500'
                              }`}
                            >
                              {availableBatches.length > 0 ? (
                                availableBatches.map((b, bIdx) => (
                                  <option key={b.expiryDate + bIdx} value={b.expiryDate}>
                                    {b.expiryDate} (Qty: {b.baseQuantity})
                                  </option>
                                ))
                              ) : (
                                <option value={item.product.batches?.[0]?.expiryDate || '2027-12-31'}>
                                  {item.product.batches?.[0]?.expiryDate || '2027-12-31'} (Qty: {item.product.baseStockQty})
                                </option>
                              )}
                            </select>
                          </td>
                        )}

                        {/* 6. Qty with +/- Controls */}
                        <td className="py-3 px-3">
                          <div className={`flex items-center justify-center gap-1 rounded-xl p-1 w-28 mx-auto border ${
                            isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-950 border-slate-800'
                          }`}>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(originalIndex, -1)}
                              className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                                isLight 
                                  ? 'bg-white hover:bg-slate-200 text-slate-700 shadow-sm' 
                                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 1;
                                onSetQuantity(originalIndex, Math.max(1, val));
                              }}
                              className={`w-10 text-center bg-transparent text-xs font-extrabold focus:outline-none font-mono ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(originalIndex, 1)}
                              className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                                isLight 
                                  ? 'bg-white hover:bg-slate-200 text-slate-700 shadow-sm' 
                                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>

                        {/* 7. Unit Price */}
                        <td className={`py-3 px-3 text-right font-mono text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                          {formatCurrency(effectiveUnitPrice)}
                        </td>

                        {/* 8. Gross Amt */}
                        <td className={`py-3 px-3 text-right font-mono font-semibold text-xs ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                          {formatCurrency(grossAmount)}
                        </td>

                        {/* 9. FOC Checkbox */}
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleLineFoc(originalIndex)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition ${
                              item.isFoc
                                ? isLight
                                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-sm'
                                  : 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                                : isLight
                                  ? 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-800'
                                  : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                            }`}
                          >
                            {item.isFoc ? 'FOC' : 'No'}
                          </button>
                        </td>

                        {/* 10. Dis % Input */}
                        <td className="py-3 px-3 text-center">
                          <div className="relative w-16 mx-auto">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={item.lineDiscountPercent || ''}
                              onChange={(e) => {
                                const pct = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                                onUpdateLineDiscountPercent(originalIndex, pct);
                              }}
                              placeholder="0"
                              disabled={item.isFoc}
                              className={`w-full py-1 pl-2 pr-5 rounded-lg text-xs text-right font-bold focus:outline-none border font-mono ${
                                item.isFoc 
                                  ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200' 
                                  : isLight 
                                    ? 'bg-white border-slate-300 text-emerald-700 focus:ring-1 focus:ring-emerald-500' 
                                    : 'bg-slate-950 border-slate-700 text-emerald-400 focus:ring-1 focus:ring-emerald-500'
                              }`}
                            />
                            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">
                              %
                            </span>
                          </div>
                        </td>

                        {/* 11. Tax % (Optional) */}
                        {showTaxColumn && (
                          <td className={`py-3 px-3 text-center font-mono text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                            {item.lineTaxPercent > 0 ? `${item.lineTaxPercent}%` : '-'}
                          </td>
                        )}

                        {/* 12. Net Amt */}
                        <td className="py-3 px-3 text-right font-mono font-extrabold text-xs">
                          {item.isFoc ? (
                            <span className="text-amber-600 dark:text-amber-400">0 Ks (FOC)</span>
                          ) : (
                            <span className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                              {formatCurrency(lineCalc.total)}
                            </span>
                          )}
                        </td>

                        {/* 13. Action */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => onOpenLineConfig(item)}
                              title="Line Config"
                              className={`p-1 rounded transition ${
                                isLight 
                                  ? 'text-slate-500 hover:text-emerald-700 hover:bg-slate-100' 
                                  : 'text-slate-400 hover:text-emerald-400 hover:bg-slate-800'
                              }`}
                            >
                              <Settings2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(originalIndex)}
                              title="Delete Item"
                              className={`p-1 rounded transition ${
                                isLight 
                                  ? 'text-slate-500 hover:text-red-600 hover:bg-red-50' 
                                  : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cart Summary & Proceed to Checkout Footer */}
        <div className={`p-4 sm:p-5 border-t flex flex-wrap items-center justify-between gap-4 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
        }`}>
          {/* Left: Global Discount Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className={`flex items-center gap-2 p-2 rounded-xl border ${
              isLight ? 'bg-white border-slate-300' : 'bg-slate-900 border-slate-800'
            }`}>
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Global Discount:</span>
              <div className={`flex rounded-lg p-0.5 text-xs ${isLight ? 'bg-slate-100' : 'bg-slate-950'}`}>
                <button
                  type="button"
                  onClick={() => setDiscountType('amount')}
                  className={`px-2 py-0.5 rounded font-semibold transition ${
                    discountType === 'amount' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  Ks
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType('percent')}
                  className={`px-2 py-0.5 rounded font-semibold transition ${
                    discountType === 'percent' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  %
                </button>
              </div>

              {discountType === 'amount' ? (
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={globalDiscount || ''}
                  onChange={(e) => setGlobalDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0 Ks"
                  className={`w-28 px-2 py-1 rounded-lg text-xs text-right font-bold font-mono focus:outline-none border ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-emerald-800 focus:border-emerald-500' 
                      : 'bg-slate-950 border-slate-700 text-emerald-400 focus:border-emerald-500'
                  }`}
                />
              ) : (
                <div className="w-20 relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercentValue || ''}
                    onChange={(e) => handlePercentDiscountChange(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className={`w-full pl-2 pr-5 py-1 rounded-lg text-xs text-right font-bold font-mono focus:outline-none border ${
                      isLight 
                        ? 'bg-slate-50 border-slate-300 text-emerald-800 focus:border-emerald-500' 
                        : 'bg-slate-950 border-slate-700 text-emerald-400 focus:border-emerald-500'
                    }`}
                  />
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
                </div>
              )}
            </div>

            <div className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Subtotal: <span className={`font-bold font-mono ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>{formatCurrency(subtotal)}</span>
            </div>
          </div>

          {/* Right: Grand Total Display & Proceed Button */}
          <div className="flex items-center gap-5">
            <div className="text-right">
              <span className={`text-xs block font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Grand Total (ကျသင့်ငွေစုစုပေါင်း):</span>
              <span className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}>
                {formatCurrency(grandTotal)}
              </span>
            </div>

            <button
              id="proceed-checkout-modal-btn"
              disabled={cart.length === 0}
              onClick={() => {
                if (soundEnabled) sound.playClick();
                onProceedCheckout();
              }}
              className={`py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all shadow-xl ${
                cart.length === 0
                  ? isLight
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 active:scale-95'
              }`}
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

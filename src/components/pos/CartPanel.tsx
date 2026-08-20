import React, { useState } from 'react';
import { 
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
  Check
} from 'lucide-react';
import { CartItem, UnitOfMeasure } from '../../types';
import { formatCurrency, calculateLineTotal } from '../../utils/format';
import { sound } from '../../utils/audio';

interface CartPanelProps {
  cart: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onSetQuantity: (index: number, qty: number) => void;
  onUpdateUom: (index: number, uom: UnitOfMeasure) => void;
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
}

export const CartPanel: React.FC<CartPanelProps> = ({
  cart,
  onUpdateQuantity,
  onSetQuantity,
  onUpdateUom,
  onRemoveItem,
  onOpenLineConfig,
  onClearCart,
  globalDiscount,
  setGlobalDiscount,
  onProceedCheckout,
  heldOrders,
  onHoldCurrentCart,
  onRecallHeldCart,
  soundEnabled
}) => {
  const [showHeldList, setShowHeldList] = useState<boolean>(false);
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount');
  const [discountPercentValue, setDiscountPercentValue] = useState<number>(0);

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
    <aside 
      id="pos-cart-panel"
      className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col justify-between shrink-0 h-full select-none"
    >
      {/* Cart Header */}
      <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Current Order
              {cart.length > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-semibold">
                  {cart.length} lines ({totalItemsCount} units)
                </span>
              )}
            </h2>
            <p className="text-[10px] text-slate-400">Hazel POS Active Register</p>
          </div>
        </div>

        {/* Hold / Clear Cart Actions */}
        <div className="flex items-center gap-1.5">
          {cart.length > 0 && (
            <button
              id="hold-order-btn"
              onClick={() => {
                if (soundEnabled) sound.playClick();
                onHoldCurrentCart();
              }}
              title="Hold this order for later"
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 border border-slate-700 transition"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              <span className="text-[11px]">Hold</span>
            </button>
          )}

          {heldOrders.length > 0 && (
            <button
              onClick={() => setShowHeldList(!showHeldList)}
              className="p-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 border border-amber-500/40 transition"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span className="text-[11px]">{heldOrders.length} Held</span>
            </button>
          )}

          {cart.length > 0 && (
            <button
              onClick={onClearCart}
              title="Clear all cart items"
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Held Orders Drawer if toggled */}
      {showHeldList && heldOrders.length > 0 && (
        <div className="p-3 bg-amber-950/40 border-b border-amber-800/60 space-y-2">
          <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
            Held Customer Carts:
          </span>
          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {heldOrders.map((h) => (
              <div 
                key={h.id}
                className="p-2 bg-slate-900 rounded-lg border border-amber-600/40 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{h.name}</span>
                  <p className="text-[10px] text-slate-400">{h.cart.length} items</p>
                </div>
                <button
                  onClick={() => {
                    onRecallHeldCart(h.id);
                    setShowHeldList(false);
                  }}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[11px] font-bold"
                >
                  Recall
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-800 text-slate-600">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-400">Cart is Empty</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                Click on any product or scan barcode to add items
              </p>
            </div>
          </div>
        ) : (
          cart.map((item, index) => {
            const additionalPrice = item.selectedVariant?.additionalPrice || 0;
            const lineCalc = calculateLineTotal(
              item.quantity,
              item.unitPrice,
              additionalPrice,
              item.lineDiscountPercent,
              item.lineTaxPercent,
              item.isFoc
            );

            return (
              <div
                key={item.id}
                id={`cart-item-${item.id}`}
                className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700/90 rounded-xl space-y-2.5 transition"
              >
                {/* Line Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white truncate block">{item.product.name}</span>
                      {item.isFoc && (
                        <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-300 text-[9px] font-bold rounded border border-amber-500/30 shrink-0 flex items-center gap-0.5">
                          <Gift className="w-2.5 h-2.5" />
                          FOC
                        </span>
                      )}
                    </div>
                    {item.selectedVariant && (
                      <span className="text-[10px] text-blue-400 font-medium block">
                        Variant: {item.selectedVariant.name} (+{formatCurrency(item.selectedVariant.additionalPrice)})
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      SKU: {item.product.code}
                    </span>
                  </div>

                  {/* Line Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onOpenLineConfig(item)}
                      title="Line Discount %, Tax, FOC"
                      className="p-1 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onRemoveItem(index)}
                      title="Remove item"
                      className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* UOM Selector & Line Rate */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                  <div className="flex items-center gap-2">
                    {/* Unit of Measure dropdown */}
                    <select
                      value={item.selectedUom.id}
                      onChange={(e) => {
                        const targetUom = item.product.availableUoms.find(u => u.id === e.target.value);
                        if (targetUom) {
                          onUpdateUom(index, targetUom);
                        }
                      }}
                      className="bg-slate-900 border border-slate-700 text-[11px] font-semibold text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {item.product.availableUoms.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} (x{u.conversionFactor})
                        </option>
                      ))}
                    </select>

                    <span className="text-[10px] text-slate-400">
                      @{formatCurrency(item.unitPrice + additionalPrice)}
                    </span>
                  </div>

                  {/* Line Total */}
                  <div className="text-right">
                    {item.lineDiscountPercent > 0 && !item.isFoc && (
                      <span className="text-[10px] text-emerald-400 block line-through">
                        {formatCurrency(lineCalc.gross)}
                      </span>
                    )}
                    <span className={`text-xs font-bold ${item.isFoc ? 'text-amber-400' : 'text-slate-100'}`}>
                      {item.isFoc ? '0 Ks' : formatCurrency(lineCalc.total)}
                    </span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                    <button
                      onClick={() => onUpdateQuantity(index, -1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        onSetQuantity(index, Math.max(1, val));
                      }}
                      className="w-10 text-center bg-transparent text-xs font-bold text-white focus:outline-none"
                    />
                    <button
                      onClick={() => onUpdateQuantity(index, 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-500">
                    Base Qty: {(item.quantity * item.selectedUom.conversionFactor).toFixed(1)} {item.product.baseUom.name}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cart Summary & Checkout Footer */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
        {/* Subtotal */}
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Subtotal:</span>
          <span className="text-slate-200 font-bold font-mono">{formatCurrency(subtotal)}</span>
        </div>

        {/* Global Discount Row */}
        <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-slate-300">Discount:</span>
              <div className="flex rounded-md bg-slate-950 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setDiscountType('amount')}
                  className={`px-1.5 py-0.5 rounded font-semibold ${discountType === 'amount' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  Ks
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType('percent')}
                  className={`px-1.5 py-0.5 rounded font-semibold ${discountType === 'percent' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  %
                </button>
              </div>
            </div>

            {discountType === 'amount' ? (
              <div className="w-28">
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={globalDiscount}
                  onChange={(e) => setGlobalDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0 Ks"
                  className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-xs text-right font-bold text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            ) : (
              <div className="w-24 relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercentValue}
                  onChange={(e) => handlePercentDiscountChange(parseFloat(e.target.value) || 0)}
                  placeholder="0 %"
                  className="w-full pl-2 pr-6 py-1 bg-slate-950 border border-slate-700 rounded-lg text-xs text-right font-bold text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <Percent className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {/* Grand Total */}
        <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 block">Grand Total:</span>
            <span className="text-[10px] text-slate-500">Includes all line items & taxes</span>
          </div>
          <span 
            id="cart-grand-total-display"
            className="text-2xl font-extrabold text-blue-400 font-mono tracking-tight"
          >
            {formatCurrency(grandTotal)}
          </span>
        </div>

        {/* Checkout Button */}
        <button
          id="proceed-checkout-btn"
          disabled={cart.length === 0}
          onClick={() => {
            if (soundEnabled) sound.playClick();
            onProceedCheckout();
          }}
          className={`w-full py-3.5 px-4 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-xl ${
            cart.length === 0
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30 active:scale-[0.99]'
          }`}
        >
          <span>PROCEED TO CHECKOUT</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

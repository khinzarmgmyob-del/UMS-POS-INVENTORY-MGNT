import React, { useState } from 'react';
import { X, Percent, Gift, Check, DollarSign } from 'lucide-react';
import { CartItem } from '../../types';
import { formatCurrency, calculateLineTotal } from '../../utils/format';

interface LineConfigModalProps {
  item: CartItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: CartItem) => void;
}

export const LineConfigModal: React.FC<LineConfigModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave
}) => {
  if (!isOpen) return null;

  const [isFoc, setIsFoc] = useState<boolean>(item.isFoc);
  const [discountPercent, setDiscountPercent] = useState<number>(item.lineDiscountPercent);
  const [taxPercent, setTaxPercent] = useState<number>(item.lineTaxPercent);
  const [unitPrice, setUnitPrice] = useState<number>(item.unitPrice);

  const additionalPrice = item.selectedVariant?.additionalPrice || 0;
  const lineCalc = calculateLineTotal(
    item.quantity,
    unitPrice,
    additionalPrice,
    discountPercent,
    taxPercent,
    isFoc
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...item,
      isFoc,
      lineDiscountPercent: Math.max(0, Math.min(100, discountPercent)),
      lineTaxPercent: Math.max(0, taxPercent),
      unitPrice: Math.max(0, unitPrice)
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div 
        id="line-config-modal-card"
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Line Item Configuration</h3>
            <p className="text-xs text-blue-400 font-medium truncate max-w-xs">{item.product.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          {/* UOM & Variant Details */}
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-between text-xs text-slate-300">
            <div>
              <span className="text-slate-400 block">Selected Unit:</span>
              <span className="font-semibold text-white">{item.selectedUom.name} (Factor: {item.selectedUom.conversionFactor})</span>
            </div>
            {item.selectedVariant && (
              <div className="text-right">
                <span className="text-slate-400 block">Variant:</span>
                <span className="font-semibold text-blue-400">{item.selectedVariant.name}</span>
              </div>
            )}
          </div>

          {/* FOC Switch */}
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-semibold text-white">Free Of Charge (FOC)</span>
                <p className="text-[11px] text-slate-400">Mark item as 0 Ks complimentary gift</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsFoc(!isFoc)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${
                isFoc ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="bg-white w-4 h-4 rounded-full shadow-md" />
            </button>
          </div>

          {/* If not FOC, show price, discount, tax */}
          {!isFoc && (
            <>
              {/* Unit Price Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Unit Price ({item.selectedUom.name})
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Discount % and Tax % */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Line Discount (%)
                  </label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Line Tax (%)
                  </label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Quick discount buttons */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Quick:</span>
                {[0, 5, 10, 15, 20].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDiscountPercent(d)}
                    className={`px-2 py-1 text-xs rounded-lg font-medium border transition ${
                      discountPercent === d
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {d}%
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Subtotal Preview */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Calculated Line Subtotal:</span>
            <span className={`text-base font-bold ${isFoc ? 'text-amber-400' : 'text-blue-400'}`}>
              {isFoc ? '0 Ks (FOC Free)' : formatCurrency(lineCalc.total)}
            </span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/30 transition"
            >
              <Check className="w-4 h-4" />
              Save Line Config
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

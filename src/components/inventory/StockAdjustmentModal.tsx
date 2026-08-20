import React, { useState } from 'react';
import { X, Wrench, AlertTriangle, Check, ArrowDownRight } from 'lucide-react';
import { Product, UnitOfMeasure, AdjustmentReason, StockAdjustmentLog } from '../../types';
import { sound } from '../../utils/audio';

interface StockAdjustmentModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  cashierName: string;
  soundEnabled: boolean;
  onConfirmAdjustment: (log: StockAdjustmentLog, updatedProduct: Product) => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  product,
  isOpen,
  onClose,
  cashierName,
  soundEnabled,
  onConfirmAdjustment
}) => {
  if (!isOpen || !product) return null;

  const [selectedUom, setSelectedUom] = useState<UnitOfMeasure>(product.baseUom);
  const [qtyToDeduct, setQtyToDeduct] = useState<number>(1.0);
  const [reason, setReason] = useState<AdjustmentReason>(AdjustmentReason.damage);
  const [remark, setRemark] = useState<string>('');

  const baseQtyDeducted = qtyToDeduct * selectedUom.conversionFactor;
  const newProjectedStock = product.baseStockQty - baseQtyDeducted;

  const reasonLabels: Record<AdjustmentReason, { label: string; color: string }> = {
    [AdjustmentReason.damage]: { label: 'Damaged Goods / Broken Pack', color: 'text-red-400 bg-red-500/20 border-red-500/40' },
    [AdjustmentReason.shortage]: { label: 'Inventory Shortage / Discrepancy', color: 'text-amber-400 bg-amber-500/20 border-amber-500/40' },
    [AdjustmentReason.expired]: { label: 'Expired / Past Best Before', color: 'text-rose-400 bg-rose-500/20 border-rose-500/40' },
    [AdjustmentReason.storeUse]: { label: 'Store Tester / Internal Use', color: 'text-blue-400 bg-blue-500/20 border-blue-500/40' }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyToDeduct <= 0) return;

    if (soundEnabled) sound.playClick();

    const log: StockAdjustmentLog = {
      id: `adj_${Date.now()}`,
      productId: product.id,
      productName: product.name,
      adjustedBaseQty: baseQtyDeducted,
      displayUom: selectedUom,
      reason,
      remark: remark.trim() || `Deducted ${qtyToDeduct} ${selectedUom.name} for ${reason}`,
      cashierName,
      timestamp: new Date().toISOString()
    };

    const updatedProduct: Product = {
      ...product,
      baseStockQty: newProjectedStock
    };

    onConfirmAdjustment(log, updatedProduct);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div 
        id="stock-adjustment-modal-card"
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Stock Damage & Shortage Adjustment</h3>
              <p className="text-xs text-slate-400 truncate max-w-[240px]">{product.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          {/* Current Stock Banner */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Current Base Stock:</span>
            <span className="font-bold text-white font-mono">
              {product.baseStockQty.toFixed(1)} {product.baseUom.name}
            </span>
          </div>

          {/* UOM Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Adjustment Unit (UOM)
            </label>
            <select
              value={selectedUom.id}
              onChange={(e) => {
                const u = product.availableUoms.find((item) => item.id === e.target.value);
                if (u) setSelectedUom(u);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              {product.availableUoms.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} (Factor: {u.conversionFactor} per {product.baseUom.name})
                </option>
              ))}
            </select>
          </div>

          {/* Quantity to Deduct */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Quantity to Deduct ({selectedUom.name})
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={qtyToDeduct}
                onChange={(e) => setQtyToDeduct(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              = {(baseQtyDeducted).toFixed(1)} base {product.baseUom.name} will be deducted from inventory
            </span>
          </div>

          {/* Reason Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Audit Reason Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(reasonLabels) as AdjustmentReason[]).map((r) => {
                const isSelected = reason === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition ${
                      isSelected
                        ? reasonLabels[r].color
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audit Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Audit Note / Remark
            </label>
            <textarea
              rows={2}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="e.g. Expired batch 2026, or damaged during transport"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />
          </div>

          {/* Resulting Stock Preview */}
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <ArrowDownRight className="w-4 h-4 text-red-400" />
              <span>Stock Balance After Adjustment:</span>
            </div>
            <span className={`font-mono font-bold ${newProjectedStock <= 0 ? 'text-red-400' : 'text-slate-100'}`}>
              {newProjectedStock.toFixed(1)} {product.baseUom.name}
            </span>
          </div>

          {/* Actions */}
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
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 transition"
            >
              <Check className="w-4 h-4" />
              Confirm Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

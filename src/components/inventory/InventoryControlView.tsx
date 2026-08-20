import React, { useState } from 'react';
import { 
  Package, 
  AlertTriangle, 
  Wrench, 
  Plus, 
  Search, 
  History, 
  Layers, 
  Edit3,
  TrendingUp,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { Product, StockAdjustmentLog, Role } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface InventoryControlViewProps {
  products: Product[];
  adjustmentLogs: StockAdjustmentLog[];
  onOpenAdjustmentModal: (product: Product) => void;
  onOpenProductFormModal: (product: Product | null) => void;
  currentRole: Role;
  soundEnabled: boolean;
}

export const InventoryControlView: React.FC<InventoryControlViewProps> = ({
  products,
  adjustmentLogs,
  onOpenAdjustmentModal,
  onOpenProductFormModal,
  currentRole,
  soundEnabled
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'logs'>('matrix');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState<boolean>(false);

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  // Overview metrics
  const totalSkus = products.length;
  const lowStockCount = products.filter((p) => p.baseStockQty <= p.minStockAlertLimit).length;
  const totalCostValuation = products.reduce((sum, p) => sum + (p.costPrice || p.baseUnitPrice * 0.8) * p.baseStockQty, 0);
  const totalRetailValuation = products.reduce((sum, p) => sum + p.baseUnitPrice * p.baseStockQty, 0);

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesLow = !showLowStockOnly || p.baseStockQty <= p.minStockAlertLimit;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      (p.barcode && p.barcode.includes(q));

    return matchesCat && matchesLow && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-6 space-y-5">
      {/* Top Header & Metrics */}
      <div className="space-y-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2.5">
              <Package className="w-6 h-6 text-blue-400" />
              Inventory Matrix & Stock Control
            </h1>
            <p className="text-xs text-slate-400">
              Multi-unit conversions, batch expiration tracking, and stock shortage audits
            </p>
          </div>

          <div className="flex items-center gap-3">
            {currentRole === Role.admin && (
              <button
                id="add-new-product-btn"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  onOpenProductFormModal(null);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition"
              >
                <Plus className="w-4 h-4" />
                Add New Product
              </button>
            )}
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Total SKUs</span>
              <p className="text-xl font-bold text-white mt-0.5">{totalSkus}</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Low Stock Alerts</span>
              <p className={`text-xl font-bold mt-0.5 ${lowStockCount > 0 ? 'text-red-400' : 'text-slate-200'}`}>
                {lowStockCount} Items
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Cost Valuation</span>
              <p className="text-lg font-bold text-slate-200 mt-0.5 font-mono">
                {formatCurrency(totalCostValuation)}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Retail Valuation</span>
              <p className="text-lg font-bold text-emerald-400 mt-0.5 font-mono">
                {formatCurrency(totalRetailValuation)}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'matrix'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 text-blue-400" />
            Stock & Multi-UOM Matrix ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'logs'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4 text-amber-400" />
            Damage & Shortage Logs ({adjustmentLogs.length})
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'matrix' ? (
        <div className="flex-1 flex flex-col overflow-hidden space-y-3">
          {/* Search & Filters */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by SKU, title, or barcode..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button
              onClick={() => setShowLowStockOnly(!showLowStockOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                showLowStockOnly
                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Low Stock Only
            </button>
          </div>

          {/* Table Container */}
          <div className="flex-1 overflow-auto bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="p-3.5">SKU / Code</th>
                  <th className="p-3.5">Product Details</th>
                  <th className="p-3.5">Multi-UOM Stock Breakdown</th>
                  <th className="p-3.5">Pricing & Margin</th>
                  <th className="p-3.5">Batch / Expiry</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredProducts.map((p) => {
                  const isLow = p.baseStockQty <= p.minStockAlertLimit;
                  const isZero = p.baseStockQty <= 0;
                  const cost = p.costPrice || p.baseUnitPrice * 0.8;
                  const marginPct = ((p.baseUnitPrice - cost) / p.baseUnitPrice) * 100;

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/50 transition">
                      <td className="p-3.5 font-mono text-slate-300 font-bold">
                        <div>{p.code}</div>
                        {p.barcode && (
                          <div className="text-[10px] text-slate-500 font-normal">{p.barcode}</div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400">{p.category}</div>
                      </td>

                      <td className="p-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono font-bold ${isZero ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {p.baseStockQty.toFixed(1)} {p.baseUom.name}
                            </span>
                            {isLow && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-bold border border-red-500/30">
                                LOW (Limit: {p.minStockAlertLimit})
                              </span>
                            )}
                          </div>
                          {/* Converted Sub-UOM tags */}
                          <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                            {p.availableUoms.filter(u => u.id !== p.baseUom.id).map((u) => {
                              const converted = p.baseStockQty / u.conversionFactor;
                              return (
                                <span key={u.id} className="px-1.5 py-0.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                                  {converted.toFixed(1)} {u.name}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-mono text-white font-semibold">
                          {formatCurrency(p.baseUnitPrice)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Cost: {formatCurrency(cost)} ({marginPct.toFixed(0)}% GP)
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-300">
                        {p.batches && p.batches.length > 0 ? (
                          <div>
                            <div className="font-mono text-[11px] font-semibold text-blue-300">
                              {p.batches[0].batchNumber}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Exp: {p.batches[0].expiryDate || 'N/A'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-500">Standard</span>
                        )}
                      </td>

                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            if (soundEnabled) sound.playClick();
                            onOpenAdjustmentModal(p);
                          }}
                          className="px-2.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1"
                        >
                          <Wrench className="w-3 h-3" />
                          Adjust / Damage
                        </button>

                        {currentRole === Role.admin && (
                          <button
                            onClick={() => {
                              if (soundEnabled) sound.playClick();
                              onOpenProductFormModal(p);
                            }}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Damage & Shortage Logs Tab */
        <div className="flex-1 overflow-auto bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
          {adjustmentLogs.length === 0 ? (
            <div className="p-12 text-center text-slate-500 space-y-2">
              <History className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-sm font-semibold text-slate-400">No stock adjustment entries yet</p>
              <p className="text-xs">Adjusted or damaged items will appear here for audit trail</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="p-3.5">Date & Time</th>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Quantity Deducted</th>
                  <th className="p-3.5">Reason Category</th>
                  <th className="p-3.5">Audit Note / Remark</th>
                  <th className="p-3.5">Auditor / Cashier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {adjustmentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-3.5 text-slate-300 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="p-3.5 font-bold text-white">
                      {log.productName}
                    </td>
                    <td className="p-3.5 font-mono text-red-400 font-bold">
                      -{log.adjustedBaseQty.toFixed(1)} (in {log.displayUom.name})
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30">
                        {log.reason}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-300 max-w-xs truncate">
                      {log.remark}
                    </td>
                    <td className="p-3.5 text-slate-400 font-semibold">
                      {log.cashierName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

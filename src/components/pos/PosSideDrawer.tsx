import React, { useState } from 'react';
import { 
  X, 
  BarChart3, 
  Settings, 
  Coins, 
  Receipt, 
  ShoppingBag, 
  Printer, 
  Volume2, 
  VolumeX, 
  Store, 
  Smartphone, 
  Building2, 
  Banknote, 
  UserCheck, 
  TrendingUp, 
  Layers, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  Download, 
  Sliders, 
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { 
  Product, 
  SaleInvoice, 
  ShiftSession, 
  PosSettings, 
  PaymentType 
} from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface PosSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'report' | 'settings';
  products: Product[];
  invoices: SaleInvoice[];
  currentShift: ShiftSession;
  settings: PosSettings;
  onSaveSettings: (newSettings: PosSettings) => void;
  onResetData?: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

export const PosSideDrawer: React.FC<PosSideDrawerProps> = ({
  isOpen,
  onClose,
  initialTab = 'report',
  products,
  invoices,
  currentShift,
  settings,
  onSaveSettings,
  onResetData,
  soundEnabled,
  setSoundEnabled
}) => {
  const [activeTab, setActiveTab] = useState<'report' | 'settings'>(initialTab);
  const [formSettings, setFormSettings] = useState<PosSettings>(settings);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [showPrintReportSlip, setShowPrintReportSlip] = useState<boolean>(false);

  // Sync state if settings prop changes
  React.useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  // Derived Report Metrics
  const completedInvoices = invoices.filter((i) => i.status === 'completed');
  const todayTotalRevenue = completedInvoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const totalItemsSold = completedInvoices.reduce(
    (sum, i) => sum + i.items.reduce((s, it) => s + it.quantity, 0),
    0
  );
  const averageTicket = completedInvoices.length > 0 ? todayTotalRevenue / completedInvoices.length : 0;

  // Payment Breakdown
  const paymentTotals: Record<PaymentType, number> = {
    [PaymentType.cash]: 0,
    [PaymentType.kpay]: 0,
    [PaymentType.wave]: 0,
    [PaymentType.kbzDirect]: 0,
    [PaymentType.credit]: 0
  };

  completedInvoices.forEach((inv) => {
    if (paymentTotals[inv.paymentType] !== undefined) {
      paymentTotals[inv.paymentType] += inv.grandTotal;
    }
  });

  // Top Selling Products Calculation
  const productSalesMap: Record<string, { name: string; qty: number; revenue: number; category: string }> = {};
  completedInvoices.forEach((inv) => {
    inv.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = {
          name: item.productName,
          qty: 0,
          revenue: 0,
          category: ''
        };
      }
      productSalesMap[item.productId].qty += item.quantity;
      productSalesMap[item.productId].revenue += item.lineTotal;
    });
  });

  const topSellingProducts = Object.values(productSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Cash in Drawer calculations
  const totalCashIn = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_in')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalCashOut = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_out')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const cashSales = currentShift.salesByPaymentMethod[PaymentType.cash] || 0;
  const expectedCashInDrawer = currentShift.openingCash + cashSales + (totalCashIn - currentShift.openingCash) - totalCashOut;

  // Handle Settings Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sound.playClick();
    onSaveSettings(formSettings);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  // Export Data JSON
  const handleExportData = () => {
    if (soundEnabled) sound.playClick();
    const exportPayload = {
      exportDate: new Date().toISOString(),
      store: formSettings.storeName,
      invoices,
      products,
      currentShift,
      settings: formSettings
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hazel_pos_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none animate-fadeIn">
      {/* Backdrop with subtle blur */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-in Drawer Container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div 
          id="pos-side-drawer-panel"
          className="w-screen max-w-xl bg-slate-900 border-l border-slate-700/80 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
        >
          {/* Top Drawer Header with Tabs & Collapse Button */}
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
            {/* Tab Buttons */}
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                id="drawer-tab-report"
                type="button"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  setActiveTab('report');
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'report'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>အရောင်းအစီရင်ခံစာ (Report)</span>
              </button>

              <button
                id="drawer-tab-settings"
                type="button"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  setActiveTab('settings');
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'settings'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>POS ဆက်တင် (Settings)</span>
              </button>
            </div>

            {/* Collapse / Close Button */}
            <button
              id="close-pos-drawer-btn"
              onClick={() => {
                if (soundEnabled) sound.playClick();
                onClose();
              }}
              title="ပြန်သိမ်းရန် / Slide Close Drawer"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition flex items-center gap-1 text-xs font-semibold"
            >
              <span className="text-[11px] text-slate-400 hidden sm:inline">ပြန်သိမ်းရန်</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* TAB 1: REPORTS */}
            {activeTab === 'report' && (
              <div className="space-y-5 animate-fadeIn">
                {/* Shift & Cashier Header Banner */}
                <div className="p-4 bg-gradient-to-r from-blue-950/40 via-slate-900 to-purple-950/40 border border-blue-500/20 rounded-2xl flex items-center justify-between shadow-lg">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                        Live POS Shift Summary
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white mt-0.5">
                      Cashier: {currentShift.cashierName}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Session Started: {formatDateTime(currentShift.startTime)}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (soundEnabled) sound.playClick();
                      setShowPrintReportSlip(!showPrintReportSlip);
                    }}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{showPrintReportSlip ? 'Hide Slip' : 'X-Report Slip'}</span>
                  </button>
                </div>

                {/* Print Quick Slip View (if toggled) */}
                {showPrintReportSlip && (
                  <div className="p-4 bg-white text-slate-900 rounded-2xl shadow-xl font-mono text-xs space-y-2.5 border border-slate-300">
                    <div className="text-center border-b border-dashed border-slate-300 pb-2">
                      <h4 className="font-bold text-sm uppercase">{formSettings.storeName}</h4>
                      <p className="text-[10px] text-slate-600">{formSettings.branchName}</p>
                      <p className="text-[10px] text-slate-500 font-bold mt-1">*** MID-DAY X-REPORT SLIP ***</p>
                      <p className="text-[10px] text-slate-500">{new Date().toLocaleString()}</p>
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span>Active Cashier:</span>
                        <span className="font-bold">{currentShift.cashierName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completed Bills:</span>
                        <span className="font-bold">{completedInvoices.length} Bills</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Items Sold:</span>
                        <span className="font-bold">{totalItemsSold} Items</span>
                      </div>
                      <div className="flex justify-between border-t border-dashed border-slate-300 pt-1 font-bold">
                        <span>GROSS SALES:</span>
                        <span>{formatCurrency(todayTotalRevenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cash in Drawer:</span>
                        <span className="font-bold">{formatCurrency(expectedCashInDrawer)}</span>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-300 pt-2 flex gap-2">
                      <button
                        onClick={() => window.print()}
                        className="flex-1 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold text-center"
                      >
                        Print Now
                      </button>
                      <button
                        onClick={() => setShowPrintReportSlip(false)}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}

                {/* 3 Core KPI Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-1">
                    <span className="text-[10px] text-slate-400 font-medium uppercase block">Total Sales</span>
                    <p className="text-lg font-extrabold text-emerald-400 font-mono leading-tight">
                      {formatCurrency(todayTotalRevenue)}
                    </p>
                    <span className="text-[10px] text-slate-500">From {completedInvoices.length} Invoices</span>
                  </div>

                  <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-1">
                    <span className="text-[10px] text-slate-400 font-medium uppercase block">Items Sold</span>
                    <p className="text-lg font-extrabold text-blue-400 font-mono leading-tight">
                      {totalItemsSold} <span className="text-xs font-normal text-slate-400">pcs</span>
                    </p>
                    <span className="text-[10px] text-slate-500">Across all orders</span>
                  </div>

                  <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-1">
                    <span className="text-[10px] text-slate-400 font-medium uppercase block">Avg Basket</span>
                    <p className="text-lg font-extrabold text-purple-400 font-mono leading-tight">
                      {formatCurrency(Math.round(averageTicket))}
                    </p>
                    <span className="text-[10px] text-slate-500">Per transaction</span>
                  </div>
                </div>

                {/* Payment Gateway Distribution */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      Sales by Payment Methods (ငွေပေးချေမှုပုံစံများ)
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatCurrency(todayTotalRevenue)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { type: PaymentType.cash, label: 'Cash Tendered', icon: Banknote, color: 'bg-emerald-500' },
                      { type: PaymentType.kpay, label: 'KBZPay (KPay)', icon: Smartphone, color: 'bg-blue-500' },
                      { type: PaymentType.wave, label: 'WavePay', icon: Smartphone, color: 'bg-yellow-500' },
                      { type: PaymentType.kbzDirect, label: 'KBZ Bank Transfer', icon: Building2, color: 'bg-cyan-500' },
                      { type: PaymentType.credit, label: 'Customer Credit', icon: UserCheck, color: 'bg-purple-500' },
                    ].map((m) => {
                      const amount = paymentTotals[m.type] || 0;
                      const pct = todayTotalRevenue > 0 ? (amount / todayTotalRevenue) * 100 : 0;
                      const Icon = m.icon;

                      return (
                        <div key={m.type} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <Icon className="w-3 h-3 text-slate-400" />
                              <span className="text-[11px] font-medium">{m.label}</span>
                            </div>
                            <div className="font-mono space-x-1.5">
                              <span className="text-slate-400 text-[10px]">({pct.toFixed(0)}%)</span>
                              <span className="font-bold text-white text-[11px]">{formatCurrency(amount)}</span>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full ${m.color}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cash Drawer Reconciliation Summary */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-2.5">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                    Physical Cash Drawer Status (အံဆွဲငွေစာရင်း)
                  </h4>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Opening Float:</span>
                      <span className="font-bold text-white font-mono">{formatCurrency(currentShift.openingCash)}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Cash Sales:</span>
                      <span className="font-bold text-emerald-400 font-mono">+{formatCurrency(cashSales)}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Petty Cash Payouts:</span>
                      <span className="font-bold text-red-400 font-mono">-{formatCurrency(totalCashOut)}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Net Expected Cash:</span>
                      <span className="font-bold text-amber-300 font-mono">{formatCurrency(expectedCashInDrawer)}</span>
                    </div>
                  </div>
                </div>

                {/* Top Selling Products List */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Top Selling Products Today (အရောင်းရဆုံးပစ္စည်းများ)
                  </h4>

                  {topSellingProducts.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 text-center">No items sold yet today.</p>
                  ) : (
                    <div className="space-y-2">
                      {topSellingProducts.map((p, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5 min-w-0 pr-2">
                            <span className="w-5 h-5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate text-[11px]">{p.name}</p>
                              <p className="text-[10px] text-slate-400">{p.qty} sold</p>
                            </div>
                          </div>
                          <span className="font-bold text-emerald-400 font-mono shrink-0">
                            {formatCurrency(p.revenue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: SETTINGS */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSave} className="space-y-5 animate-fadeIn">
                {saveSuccess && (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>POS Settings Saved Successfully! (ဆက်တင်များသိမ်းဆည်းပြီးပါပြီ)</span>
                  </div>
                )}

                {/* Group 1: Store & Terminal Info */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Store className="w-3.5 h-3.5 text-blue-400" />
                    Store & Branch Profile (ဆိုင်နှင့် ဘဏ်ခွဲ အချက်အလက်)
                  </h4>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Store Name (ဆိုင်အမည်)
                      </label>
                      <input
                        type="text"
                        value={formSettings.storeName}
                        onChange={(e) => setFormSettings({ ...formSettings, storeName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Branch / Counter Name (ဘဏ်ခွဲ / ကောင်တာ အမည်)
                      </label>
                      <input
                        type="text"
                        value={formSettings.branchName}
                        onChange={(e) => setFormSettings({ ...formSettings, branchName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Phone Number (ဖုန်းနံပါတ်)
                        </label>
                        <input
                          type="text"
                          value={formSettings.storePhone}
                          onChange={(e) => setFormSettings({ ...formSettings, storePhone: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Tax Payer ID / TIN (အခွန်နံပါတ်)
                        </label>
                        <input
                          type="text"
                          value={formSettings.taxNumber}
                          onChange={(e) => setFormSettings({ ...formSettings, taxNumber: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Store Address (လိပ်စာ)
                      </label>
                      <input
                        type="text"
                        value={formSettings.storeAddress}
                        onChange={(e) => setFormSettings({ ...formSettings, storeAddress: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 2: Receipt & Printer Configuration */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Printer className="w-3.5 h-3.5 text-purple-400" />
                    Thermal Receipt & Printer Format (ဘောက်ချာ ပရင်တာ ဆက်တင်)
                  </h4>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setFormSettings({ ...formSettings, receiptPaperSize: '80mm' })}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          formSettings.receiptPaperSize === '80mm'
                            ? 'bg-purple-600 text-white border-purple-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        80mm Thermal (Standard)
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormSettings({ ...formSettings, receiptPaperSize: '58mm' })}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          formSettings.receiptPaperSize === '58mm'
                            ? 'bg-purple-600 text-white border-purple-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        58mm Thermal (Compact)
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-xs font-semibold text-white block">Auto Print Receipt on Sale</span>
                        <span className="text-[10px] text-slate-400">ငွေရှင်းပြီးသည်နှင့် ဘောက်ချာ အလိုအလျောက်ပရင့်ထုတ်ရန်</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={formSettings.autoPrintReceipt}
                        onChange={(e) => setFormSettings({ ...formSettings, autoPrintReceipt: e.target.checked })}
                        className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-xs font-semibold text-white block">Print Barcode & QR on Slip</span>
                        <span className="text-[10px] text-slate-400">ပြေစာတွင် Barcode / QR Code ထည့်သွင်းရန်</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={formSettings.showBarcodeOnReceipt}
                        onChange={(e) => setFormSettings({ ...formSettings, showBarcodeOnReceipt: e.target.checked })}
                        className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Receipt Header Greeting (ဘောက်ချာထိပ်စီး နှုတ်ခွန်းဆက်)
                      </label>
                      <input
                        type="text"
                        value={formSettings.receiptHeaderNote}
                        onChange={(e) => setFormSettings({ ...formSettings, receiptHeaderNote: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Receipt Footer Memo (ဘောက်ချာအောက်ခြေ မှတ်ချက်)
                      </label>
                      <input
                        type="text"
                        value={formSettings.receiptFooterNote}
                        onChange={(e) => setFormSettings({ ...formSettings, receiptFooterNote: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 3: Scanner & Sound Feedback */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                    Audio & Hardware Feedback (အသံနှင့် စကင်နာ စနစ်)
                  </h4>

                  <div className="flex items-center justify-between p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2">
                      {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                      <div>
                        <span className="text-xs font-semibold text-white block">System Sound Effects</span>
                        <span className="text-[10px] text-slate-400">စကင်ဖတ်သံ၊ ငွေရှင်းသံနှင့် ခလုတ်နှိပ်သံများ ဖွင့်/ပိတ်ရန်</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playCashRegister();
                        }}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-lg text-[10px] font-bold border border-slate-700 transition"
                      >
                        Test Sound
                      </button>
                      <input
                        type="checkbox"
                        checked={soundEnabled}
                        onChange={(e) => setSoundEnabled(e.target.checked)}
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 4: Quick Cash Preset Denominations */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                    Quick Cash Presets (မြန်မာကျပ်ငွေ အမြန်ခလုတ်များ)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {formSettings.quickCashPresets.map((amt, idx) => (
                      <span 
                        key={idx}
                        className="px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-amber-300 font-mono"
                      >
                        +{formatCurrency(amt)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Group 5: Data Backup & Reset */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    Data Management & Backup (ဒေတာ သိမ်းဆည်းခြင်း)
                  </h4>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportData}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-cyan-400" />
                      Backup Sales JSON
                    </button>

                    {onResetData && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Reset demo products and sample data to initial state?')) {
                            if (soundEnabled) sound.playClick();
                            onResetData();
                          }
                        }}
                        className="py-2 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Data
                      </button>
                    )}
                  </div>
                </div>

                {/* Save Settings Action Button */}
                <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur-md pt-3 border-t border-slate-800 pb-2">
                  <button
                    id="save-pos-settings-btn"
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition active:scale-[0.99]"
                  >
                    <Save className="w-4 h-4" />
                    Save POS Settings (ဆက်တင်များ သိမ်းဆည်းရန်)
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

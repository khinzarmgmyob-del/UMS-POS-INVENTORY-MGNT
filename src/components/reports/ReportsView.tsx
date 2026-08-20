import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Coins, 
  Receipt, 
  ShoppingBag, 
  Printer, 
  Calendar, 
  Filter, 
  Banknote, 
  Smartphone, 
  Building2, 
  UserCheck, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Layers,
  ChevronDown
} from 'lucide-react';
import { SaleInvoice, ShiftSession, Product, PaymentType, PosSettings } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface ReportsViewProps {
  invoices: SaleInvoice[];
  currentShift: ShiftSession;
  products: Product[];
  settings: PosSettings;
  soundEnabled: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  invoices,
  currentShift,
  products,
  settings,
  soundEnabled
}) => {
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'week' | 'all'>('today');
  const [selectedCashier, setSelectedCashier] = useState<string>('all');
  const [showPrintSlip, setShowPrintSlip] = useState<boolean>(false);

  // Filter invoices based on date range
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filteredInvoices = invoices.filter((inv) => {
    if (inv.status !== 'completed') return false;
    const invDate = new Date(inv.timestamp);

    if (dateFilter === 'today') {
      if (invDate < startOfToday) return false;
    } else if (dateFilter === 'yesterday') {
      if (invDate < startOfYesterday || invDate >= startOfToday) return false;
    } else if (dateFilter === 'week') {
      if (invDate < startOfWeek) return false;
    }

    if (selectedCashier !== 'all' && inv.cashierName !== selectedCashier) {
      return false;
    }

    return true;
  });

  // Calculate Aggregates
  const totalRevenue = filteredInvoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const totalDiscountGiven = filteredInvoices.reduce((sum, i) => sum + i.globalDiscount + i.items.reduce((s, it) => s + (it.lineDiscountPercent > 0 ? (it.unitPrice * it.quantity * (it.lineDiscountPercent / 100)) : 0), 0), 0);
  const totalItemsSold = filteredInvoices.reduce((sum, i) => sum + i.items.reduce((s, it) => s + it.quantity, 0), 0);
  const averageTicket = filteredInvoices.length > 0 ? totalRevenue / filteredInvoices.length : 0;

  // Payment Breakdown
  const paymentTotals: Record<PaymentType, { amount: number; count: number }> = {
    [PaymentType.cash]: { amount: 0, count: 0 },
    [PaymentType.kpay]: { amount: 0, count: 0 },
    [PaymentType.wave]: { amount: 0, count: 0 },
    [PaymentType.kbzDirect]: { amount: 0, count: 0 },
    [PaymentType.credit]: { amount: 0, count: 0 }
  };

  filteredInvoices.forEach((inv) => {
    if (paymentTotals[inv.paymentType]) {
      paymentTotals[inv.paymentType].amount += inv.grandTotal;
      paymentTotals[inv.paymentType].count += 1;
    }
  });

  // Top Products calculation
  const productStats: Record<string, { name: string; code: string; qty: number; revenue: number }> = {};
  filteredInvoices.forEach((inv) => {
    inv.items.forEach((item) => {
      if (!productStats[item.productId]) {
        productStats[item.productId] = {
          name: item.productName,
          code: item.productCode,
          qty: 0,
          revenue: 0
        };
      }
      productStats[item.productId].qty += item.quantity;
      productStats[item.productId].revenue += item.lineTotal;
    });
  });

  const topProducts = Object.values(productStats)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  // Cash Drawer Stats
  const totalCashIn = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_in')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalCashOut = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_out')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const shiftCashSales = currentShift.salesByPaymentMethod[PaymentType.cash] || 0;
  const expectedCashInDrawer = currentShift.openingCash + shiftCashSales + (totalCashIn - currentShift.openingCash) - totalCashOut;

  // Unique cashiers
  const cashierList = Array.from(new Set(invoices.map((i) => i.cashierName)));

  return (
    <div id="sales-reports-view" className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-950/40 p-6 space-y-6 select-none">
      {/* Top Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-900/30 ring-1 ring-blue-400/30">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              အရောင်းအစီရင်ခံစာ (Sales Analytics & Reports)
            </h1>
            <p className="text-xs text-slate-400">
              အရောင်းစာရင်းချုပ်၊ ငွေပေးချေမှုအမျိုးအစားနှင့် ရောင်းအားအကောင်းဆုံးပစ္စည်းများ
            </p>
          </div>
        </div>

        {/* Filter Pills & Print Slip Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Tabs */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'today', label: 'ယနေ့ (Today)' },
              { id: 'yesterday', label: 'မနေ့က' },
              { id: 'week', label: '၇ ရက်အတွင်း' },
              { id: 'all', label: 'အားလုံး' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (soundEnabled) sound.playClick();
                  setDateFilter(t.id as any);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  dateFilter === t.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Cashier Filter */}
          <select
            value={selectedCashier}
            onChange={(e) => setSelectedCashier(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">အားလုံးသော Cashier များ</option>
            {cashierList.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Print Report Slip Button */}
          <button
            onClick={() => {
              if (soundEnabled) sound.playClick();
              setShowPrintSlip(!showPrintSlip);
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>{showPrintSlip ? 'Hide X-Report Slip' : 'Print X-Report Slip'}</span>
          </button>
        </div>
      </div>

      {/* Quick Print Slip Preview (If Toggled) */}
      {showPrintSlip && (
        <div className="p-6 bg-white text-slate-900 rounded-2xl shadow-2xl font-mono text-xs max-w-md mx-auto space-y-3 border border-slate-300 animate-fadeIn">
          <div className="text-center border-b border-dashed border-slate-300 pb-3">
            <h3 className="font-extrabold text-base uppercase">{settings.storeName}</h3>
            <p className="text-[11px] text-slate-600">{settings.branchName}</p>
            <p className="text-[10px] text-slate-500">{settings.storeAddress}</p>
            <p className="text-[10px] text-slate-500">{settings.storePhone}</p>
            <div className="mt-2 py-1 bg-slate-100 rounded text-slate-800 font-bold text-xs">
              *** MID-DAY X-REPORT SLIP ***
            </div>
            <p className="text-[10px] text-slate-500 mt-1">{new Date().toLocaleString()}</p>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Active Cashier:</span>
              <span className="font-bold">{currentShift.cashierName}</span>
            </div>
            <div className="flex justify-between">
              <span>Completed Bills:</span>
              <span className="font-bold">{filteredInvoices.length} Bills</span>
            </div>
            <div className="flex justify-between">
              <span>Total Items Sold:</span>
              <span className="font-bold">{totalItemsSold} Units</span>
            </div>
            <div className="flex justify-between">
              <span>Total Discounts:</span>
              <span className="font-bold text-red-600">-{formatCurrency(totalDiscountGiven)}</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-slate-300 pt-1 font-bold text-sm">
              <span>GROSS TOTAL SALES:</span>
              <span className="text-emerald-700">{formatCurrency(totalRevenue)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
            <span className="font-bold block text-[11px]">PAYMENT METHOD BREAKDOWN:</span>
            <div className="flex justify-between text-[11px]">
              <span>Cash Tendered:</span>
              <span className="font-bold">{formatCurrency(paymentTotals[PaymentType.cash].amount)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>KBZPay (KPay):</span>
              <span className="font-bold">{formatCurrency(paymentTotals[PaymentType.kpay].amount)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>WavePay:</span>
              <span className="font-bold">{formatCurrency(paymentTotals[PaymentType.wave].amount)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Bank Transfer:</span>
              <span className="font-bold">{formatCurrency(paymentTotals[PaymentType.kbzDirect].amount)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Customer Credit:</span>
              <span className="font-bold">{formatCurrency(paymentTotals[PaymentType.credit].amount)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
            <span className="font-bold block text-[11px]">CASH DRAWER RECONCILIATION:</span>
            <div className="flex justify-between text-[11px]">
              <span>Opening Float:</span>
              <span>{formatCurrency(currentShift.openingCash)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Expected Cash in Drawer:</span>
              <span className="font-bold">{formatCurrency(expectedCashInDrawer)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-3 flex gap-2">
            <button
              onClick={() => window.print()}
              className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold text-center hover:bg-slate-800"
            >
              Print Report Slip Now
            </button>
            <button
              onClick={() => setShowPrintSlip(false)}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-300"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 4 Core Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Gross Sales */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Sales (စုစုပေါင်းရောင်းရငွေ)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono">
            {formatCurrency(totalRevenue)}
          </p>
          <span className="text-[11px] text-slate-500 block">
            From {filteredInvoices.length} completed transactions
          </span>
        </div>

        {/* KPI 2: Total Items Sold */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Items Sold (ပစ္စည်းအရေအတွက်)</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-blue-400 font-mono">
            {totalItemsSold} <span className="text-sm font-normal text-slate-400">units</span>
          </p>
          <span className="text-[11px] text-slate-500 block">
            Across all category products
          </span>
        </div>

        {/* KPI 3: Average Basket Size */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Ticket Size (ဘောက်ချာပျမ်းမျှ)</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-purple-400 font-mono">
            {formatCurrency(Math.round(averageTicket))}
          </p>
          <span className="text-[11px] text-slate-500 block">
            Average per transaction
          </span>
        </div>

        {/* KPI 4: Total Discounts Given */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Discounts Given (လျှော့ပေးငွေ)</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-amber-300 font-mono">
            {formatCurrency(totalDiscountGiven)}
          </p>
          <span className="text-[11px] text-slate-500 block">
            Total promotional discounts
          </span>
        </div>
      </div>

      {/* Middle Section: Payment Methods Breakdown & Cash Drawer Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Methods (2 Columns) */}
        <div className="lg:col-span-2 p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              Sales by Payment Channel (ငွေပေးချေမှုပုံစံများအရ ခွဲခြမ်းစိတ်ဖြာချက်)
            </h3>
            <span className="text-xs font-mono font-bold text-slate-300">
              Total: {formatCurrency(totalRevenue)}
            </span>
          </div>

          <div className="space-y-4">
            {[
              { type: PaymentType.cash, label: 'Cash Tendered (ငွေသား)', icon: Banknote, color: 'bg-emerald-500', barColor: 'bg-emerald-500' },
              { type: PaymentType.kpay, label: 'KBZPay (KPay QR)', icon: Smartphone, color: 'bg-blue-500', barColor: 'bg-blue-500' },
              { type: PaymentType.wave, label: 'WavePay (Wave QR)', icon: Smartphone, color: 'bg-yellow-500', barColor: 'bg-yellow-500' },
              { type: PaymentType.kbzDirect, label: 'KBZ Bank Transfer', icon: Building2, color: 'bg-cyan-500', barColor: 'bg-cyan-500' },
              { type: PaymentType.credit, label: 'Customer Debt / Credit (အကြွေး)', icon: UserCheck, color: 'bg-purple-500', barColor: 'bg-purple-500' },
            ].map((m) => {
              const data = paymentTotals[m.type] || { amount: 0, count: 0 };
              const pct = totalRevenue > 0 ? (data.amount / totalRevenue) * 100 : 0;
              const Icon = m.icon;

              return (
                <div key={m.type} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-lg ${m.color}/20 text-white flex items-center justify-center`}>
                        <Icon className="w-3.5 h-3.5 text-slate-200" />
                      </div>
                      <span className="font-semibold text-slate-200">{m.label}</span>
                      <span className="text-[11px] text-slate-500 font-mono">({data.count} bills)</span>
                    </div>

                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-xs font-bold text-slate-400">
                        {pct.toFixed(1)}%
                      </span>
                      <span className="text-sm font-extrabold text-white">
                        {formatCurrency(data.amount)}
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className={`h-full ${m.barColor} transition-all duration-500`} 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Physical Cash Drawer Reconciliation (1 Column) */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Banknote className="w-4 h-4 text-emerald-400" />
              Cash Drawer Status (အံဆွဲငွေစာရင်း)
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              Live Float
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Opening Float (စတင်ငွေ):</span>
              <span className="font-bold text-white font-mono">{formatCurrency(currentShift.openingCash)}</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Cash Sales (ငွေသားအရောင်း):</span>
              <span className="font-bold text-emerald-400 font-mono">+{formatCurrency(shiftCashSales)}</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Petty Cash In:</span>
              <span className="font-bold text-blue-400 font-mono">+{formatCurrency(Math.max(0, totalCashIn - currentShift.openingCash))}</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Cash Payouts (အသုံးစရိတ်):</span>
              <span className="font-bold text-red-400 font-mono">-{formatCurrency(totalCashOut)}</span>
            </div>

            <div className="p-3.5 bg-gradient-to-r from-amber-500/10 to-emerald-500/10 rounded-xl border border-amber-500/30 flex justify-between items-center mt-3">
              <div>
                <span className="text-xs font-bold text-amber-300 block">Expected in Drawer:</span>
                <span className="text-[10px] text-slate-400">လက်ရှိရှိသင့်သော ငွေသား</span>
              </div>
              <span className="text-base font-extrabold text-amber-300 font-mono">
                {formatCurrency(expectedCashInDrawer)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Top Selling Products Leaderboard */}
      <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Top Selling Products Ranking (ရောင်းအားအကောင်းဆုံးပစ္စည်းများ)
          </h3>
          <span className="text-xs text-slate-400">Sorted by revenue</span>
        </div>

        {topProducts.length === 0 ? (
          <p className="text-center py-8 text-slate-500 text-xs">No sales recorded for the selected period.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {topProducts.map((p, idx) => (
              <div 
                key={p.code} 
                className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 transition space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-300 text-xs font-bold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">SKU: {p.code}</span>
                </div>

                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white truncate" title={p.name}>{p.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{p.qty} units sold</p>
                </div>

                <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs">
                  <span className="text-[10px] text-slate-500">Revenue:</span>
                  <span className="font-bold text-emerald-400 font-mono">{formatCurrency(p.revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

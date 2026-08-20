import React, { useState } from 'react';
import { 
  Clock, 
  Coins, 
  ArrowDownLeft, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle, 
  Banknote, 
  Smartphone, 
  Building2, 
  UserCheck, 
  Plus, 
  Receipt,
  RotateCcw
} from 'lucide-react';
import { ShiftSession, PaymentType, CashTransaction } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface ShiftManagementViewProps {
  currentShift: ShiftSession;
  onAddCashTransaction: (tx: CashTransaction) => void;
  onCloseShift: (closingCash: number, notes: string) => void;
  onStartNewShift: (cashierName: string, openingFloat: number) => void;
  soundEnabled: boolean;
}

export const ShiftManagementView: React.FC<ShiftManagementViewProps> = ({
  currentShift,
  onAddCashTransaction,
  onCloseShift,
  onStartNewShift,
  soundEnabled
}) => {
  const [showCashInOutModal, setShowCashInOutModal] = useState<boolean>(false);
  const [cashInOutType, setCashInOutType] = useState<'cash_in' | 'cash_out'>('cash_in');
  const [cashInOutAmount, setCashInOutAmount] = useState<number>(10000);
  const [cashInOutReason, setCashInOutReason] = useState<string>('');

  const [showCloseShiftModal, setShowCloseShiftModal] = useState<boolean>(false);
  const [actualCashCounted, setActualCashCounted] = useState<number>(0);
  const [closingNotes, setClosingNotes] = useState<string>('');

  const [showNewShiftModal, setShowNewShiftModal] = useState<boolean>(false);
  const [newCashierName, setNewCashierName] = useState<string>('Aung Aung');
  const [newOpeningFloat, setNewOpeningFloat] = useState<number>(50000);

  // Cash In and Out calculations
  const totalCashIn = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_in')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalCashOut = currentShift.cashTransactions
    .filter((tx) => tx.type === 'cash_out')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const cashSales = currentShift.salesByPaymentMethod[PaymentType.cash] || 0;
  const expectedCashInDrawer = currentShift.openingCash + cashSales + (totalCashIn - currentShift.openingCash) - totalCashOut;

  const cashDiscrepancy = actualCashCounted - expectedCashInDrawer;

  const handleRecordCashInOut = (e: React.FormEvent) => {
    e.preventDefault();
    if (cashInOutAmount <= 0) return;
    if (soundEnabled) sound.playClick();

    const tx: CashTransaction = {
      id: `ctx_${Date.now()}`,
      type: cashInOutType,
      amount: cashInOutAmount,
      reason: cashInOutReason.trim() || (cashInOutType === 'cash_in' ? 'Float Top-up' : 'Petty Cash Expense'),
      timestamp: new Date().toISOString(),
      cashier: currentShift.cashierName
    };

    onAddCashTransaction(tx);
    setShowCashInOutModal(false);
    setCashInOutAmount(10000);
    setCashInOutReason('');
  };

  const handleConfirmCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sound.playCashRegister();
    onCloseShift(actualCashCounted, closingNotes);
    setShowCloseShiftModal(false);
  };

  const handleStartShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sound.playClick();
    onStartNewShift(newCashierName, newOpeningFloat);
    setShowNewShiftModal(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Clock className="w-6 h-6 text-blue-400" />
            Shift & Cash Drawer Management
          </h1>
          <p className="text-xs text-slate-400">
            Real-time cash float reconciliation, live payment distribution, and End-of-Day Z-reports
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!currentShift.isClosed ? (
            <>
              <button
                onClick={() => {
                  setCashInOutType('cash_in');
                  setShowCashInOutModal(true);
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                Cash In / Out
              </button>

              <button
                onClick={() => {
                  setActualCashCounted(expectedCashInDrawer);
                  setShowCloseShiftModal(true);
                }}
                className="px-4 py-2 bg-red-600/90 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-red-600/30 transition"
              >
                <Receipt className="w-4 h-4" />
                End Shift & Close Drawer
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowNewShiftModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Open New Shift Session
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1">
        {/* Top Active Cashier Banner */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-extrabold text-lg">
              {currentShift.cashierName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">{currentShift.cashierName}</h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  currentShift.isClosed
                    ? 'bg-slate-800 text-slate-400 border-slate-700'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                }`}>
                  {currentShift.isClosed ? 'SHIFT CLOSED' : 'ACTIVE REGISTER'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Session Started: <span className="text-slate-200 font-mono">{formatDateTime(currentShift.startTime)}</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Total Shift Revenue</span>
            <span className="text-2xl font-extrabold text-emerald-400 font-mono">
              {formatCurrency(currentShift.totalSalesCollected)}
            </span>
          </div>
        </div>

        {/* 2-Column Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Column 1: Cash Drawer Reconciliation */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-emerald-400" />
                Cash Drawer Reconciliation
              </h3>
              <span className="text-[11px] text-slate-400">Physical Float & Cash Balance</span>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Opening Cash Float:</span>
                <span className="font-bold text-white font-mono">{formatCurrency(currentShift.openingCash)}</span>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                  Cash Sales Collected:
                </span>
                <span className="font-bold text-emerald-400 font-mono">+{formatCurrency(cashSales)}</span>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-blue-400" />
                  Additional Float Added (Cash In):
                </span>
                <span className="font-semibold text-blue-400 font-mono">
                  +{formatCurrency(Math.max(0, totalCashIn - currentShift.openingCash))}
                </span>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                  Petty Cash Payouts (Cash Out):
                </span>
                <span className="font-semibold text-red-400 font-mono">-{formatCurrency(totalCashOut)}</span>
              </div>

              {/* Expected Drawer Total */}
              <div className="p-4 bg-gradient-to-br from-slate-950 to-slate-900 rounded-xl border-2 border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-300">Expected Physical Cash in Drawer:</span>
                  <span className="text-[10px] text-slate-400 block">Float + Cash Sales - Payouts</span>
                </div>
                <span className="text-xl font-extrabold text-emerald-400 font-mono">
                  {formatCurrency(expectedCashInDrawer)}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Payment Distribution */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-400" />
                Sales by Payment Gateway
              </h3>
              <span className="text-[11px] text-slate-400">Total: {formatCurrency(currentShift.totalSalesCollected)}</span>
            </div>

            <div className="space-y-3">
              {[
                { type: PaymentType.cash, label: 'Cash Tendered', icon: Banknote, color: 'bg-emerald-500' },
                { type: PaymentType.kpay, label: 'KBZPay (KPay)', icon: Smartphone, color: 'bg-blue-500' },
                { type: PaymentType.wave, label: 'WavePay', icon: Smartphone, color: 'bg-yellow-500' },
                { type: PaymentType.kbzDirect, label: 'KBZ Direct Bank', icon: Building2, color: 'bg-cyan-500' },
                { type: PaymentType.credit, label: 'Customer Credit', icon: UserCheck, color: 'bg-purple-500' },
              ].map((m) => {
                const amount = currentShift.salesByPaymentMethod[m.type] || 0;
                const pct = currentShift.totalSalesCollected > 0
                  ? (amount / currentShift.totalSalesCollected) * 100
                  : 0;
                const Icon = m.icon;

                return (
                  <div key={m.type} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-semibold text-white">{m.label}</span>
                      </div>
                      <div className="space-x-2 font-mono">
                        <span className="text-slate-400 text-[11px]">({pct.toFixed(0)}%)</span>
                        <span className="font-bold text-slate-100">{formatCurrency(amount)}</span>
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${m.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cash Activity Log */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3 shadow-lg">
          <h3 className="text-sm font-bold text-white">Drawer Activity & Payout History</h3>
          {currentShift.cashTransactions.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">No cash movement logs in this session yet.</p>
          ) : (
            <div className="space-y-2">
              {currentShift.cashTransactions.map((tx) => (
                <div key={tx.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      tx.type === 'cash_in'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {tx.type === 'cash_in' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                        {tx.type.replace('_', ' ')}
                      </span>
                      <p className="text-[11px] text-slate-400">{tx.reason}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`font-mono font-bold ${tx.type === 'cash_in' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {tx.type === 'cash_in' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <span className="text-[10px] text-slate-500 block">{formatDateTime(tx.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal 1: Cash In / Out */}
      {showCashInOutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Record Cash Float or Payout</h3>

            <form onSubmit={handleRecordCashInOut} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCashInOutType('cash_in')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition ${
                    cashInOutType === 'cash_in'
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  + Cash In (Float Add)
                </button>
                <button
                  type="button"
                  onClick={() => setCashInOutType('cash_out')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition ${
                    cashInOutType === 'cash_out'
                      ? 'bg-red-600 text-white border-red-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  - Cash Out (Payout)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (Ks)</label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={cashInOutAmount}
                  onChange={(e) => setCashInOutAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reason / Expense Description</label>
                <input
                  type="text"
                  value={cashInOutReason}
                  onChange={(e) => setCashInOutReason(e.target.value)}
                  placeholder="e.g. Change breakdown or tea money payout"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCashInOutModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Close Shift Modal */}
      {showCloseShiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-red-400" />
              Close Shift & Reconcile Z-Report
            </h3>

            <form onSubmit={handleConfirmCloseShift} className="space-y-4">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Expected Drawer Cash:</span>
                  <span className="font-bold text-white">{formatCurrency(expectedCashInDrawer)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Total Sales Today:</span>
                  <span className="font-bold text-emerald-400">{formatCurrency(currentShift.totalSalesCollected)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Actual Physical Cash Counted in Drawer (Ks):
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={actualCashCounted}
                  onChange={(e) => setActualCashCounted(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Discrepancy indicator */}
              <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold ${
                cashDiscrepancy === 0
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : cashDiscrepancy > 0
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}>
                <span>{cashDiscrepancy === 0 ? 'Exact Match (0 Ks)' : cashDiscrepancy > 0 ? 'Overage' : 'Shortage'}:</span>
                <span className="font-mono">{formatCurrency(cashDiscrepancy)}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Shift Handover Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  placeholder="e.g. Verified with manager, handed over drawer key"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCloseShiftModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-600/30"
                >
                  Confirm & Close Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Start New Shift */}
      {showNewShiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Start New Cashier Shift</h3>

            <form onSubmit={handleStartShiftSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Cashier Name</label>
                <input
                  type="text"
                  value={newCashierName}
                  onChange={(e) => setNewCashierName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Opening Drawer Float (Ks)</label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={newOpeningFloat}
                  onChange={(e) => setNewOpeningFloat(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewShiftModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  Start Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

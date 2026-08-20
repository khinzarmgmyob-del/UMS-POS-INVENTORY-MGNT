import React, { useState } from 'react';
import { 
  Wallet, 
  Plus, 
  Search, 
  Phone, 
  MapPin, 
  ArrowDownLeft, 
  History, 
  CheckCircle2, 
  ShieldAlert, 
  UserPlus,
  Receipt
} from 'lucide-react';
import { CustomerCreditAccount, PaymentType } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface CreditDebtViewProps {
  customers: CustomerCreditAccount[];
  onAddCustomer: (customer: CustomerCreditAccount) => void;
  onRecordPayment: (customerId: string, amount: number, paymentType: PaymentType, reference: string) => void;
  soundEnabled: boolean;
}

export const CreditDebtView: React.FC<CreditDebtViewProps> = ({
  customers,
  onAddCustomer,
  onRecordPayment,
  soundEnabled
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] = useState<CustomerCreditAccount | null>(null);

  // Settlement Modal
  const [settlementCustomer, setSettlementCustomer] = useState<CustomerCreditAccount | null>(null);
  const [settlementAmount, setSettlementAmount] = useState<number>(0);
  const [settlementMethod, setSettlementMethod] = useState<PaymentType>(PaymentType.cash);
  const [settlementRef, setSettlementRef] = useState<string>('');

  // Add Customer Modal
  const [showAddCustomerModal, setShowAddCustomerModal] = useState<boolean>(false);
  const [newCustName, setNewCustName] = useState<string>('');
  const [newCustPhone, setNewCustPhone] = useState<string>('');
  const [newCustAddress, setNewCustAddress] = useState<string>('');
  const [newCustLimit, setNewCustLimit] = useState<number>(200000);

  // Overall metrics
  const totalOutstandingDebt = customers.reduce((sum, c) => sum + c.totalDebt, 0);
  const totalCreditLimitGranted = customers.reduce((sum, c) => sum + c.creditLimit, 0);
  const activeDebtors = customers.filter((c) => c.totalDebt > 0).length;

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      c.customerName.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  const handleOpenSettlement = (c: CustomerCreditAccount) => {
    if (soundEnabled) sound.playClick();
    setSettlementCustomer(c);
    setSettlementAmount(c.totalDebt);
    setSettlementRef('');
  };

  const handleConfirmSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlementCustomer || settlementAmount <= 0) return;

    if (soundEnabled) sound.playCashRegister();
    onRecordPayment(
      settlementCustomer.id,
      settlementAmount,
      settlementMethod,
      settlementRef || `${settlementMethod.toUpperCase()} Settlement #${Date.now().toString().slice(-4)}`
    );
    setSettlementCustomer(null);
  };

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    if (soundEnabled) sound.playClick();
    const newCust: CustomerCreditAccount = {
      id: `cust_${Date.now()}`,
      customerName: newCustName.trim(),
      phone: newCustPhone.trim(),
      address: newCustAddress.trim(),
      totalDebt: 0,
      creditLimit: Number(newCustLimit),
      transactions: []
    };

    onAddCustomer(newCust);
    setShowAddCustomerModal(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustAddress('');
    setNewCustLimit(200000);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-6 space-y-5">
      {/* Header & Metrics */}
      <div className="space-y-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2.5">
              <Wallet className="w-6 h-6 text-purple-400" />
              Customer Credit & Debt Ledger
            </h1>
            <p className="text-xs text-slate-400">
              Track retail credit accounts, record settlements, and enforce credit ceiling limits
            </p>
          </div>

          <button
            id="add-customer-account-btn"
            onClick={() => {
              if (soundEnabled) sound.playClick();
              setShowAddCustomerModal(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition"
          >
            <UserPlus className="w-4 h-4" />
            New Credit Account
          </button>
        </div>

        {/* 3 Metrics Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Outstanding Debt</span>
              <p className="text-2xl font-extrabold text-red-400 mt-0.5 font-mono">
                {formatCurrency(totalOutstandingDebt)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Credit Limit Granted</span>
              <p className="text-2xl font-extrabold text-purple-400 mt-0.5 font-mono">
                {formatCurrency(totalCreditLimitGranted)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Active Debtors</span>
              <p className="text-2xl font-extrabold text-amber-400 mt-0.5">
                {activeDebtors} / {customers.length} Accounts
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customers by name, phone number (e.g. 0912345678), or location..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-inner"
          />
        </div>
      </div>

      {/* Customer List Grid */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {filteredCustomers.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-500 space-y-2">
            <Wallet className="w-10 h-10 text-slate-600" />
            <p className="text-sm font-semibold text-slate-400">No matching customer accounts</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-6">
            {filteredCustomers.map((c) => {
              const debtPercent = (c.totalDebt / c.creditLimit) * 100;
              const isOverLimit = c.totalDebt > c.creditLimit;
              const isWarning = debtPercent >= 80 && !isOverLimit;

              return (
                <div
                  key={c.id}
                  id={`customer-card-${c.id}`}
                  className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between shadow-xl transition"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">{c.customerName}</h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                          <Phone className="w-3 h-3 text-blue-400" />
                          <span>{c.phone}</span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.totalDebt === 0
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : isOverLimit
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : isWarning
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      }`}>
                        {c.totalDebt === 0 ? 'CLEARED' : isOverLimit ? 'LIMIT EXCEEDED' : `${debtPercent.toFixed(0)}% LIMIT USED`}
                      </span>
                    </div>

                    {c.address && (
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mb-3">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{c.address}</span>
                      </p>
                    )}

                    {/* Debt vs Limit Card */}
                    <div className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Outstanding Balance:</span>
                        <span className="text-base font-extrabold text-red-400 font-mono">
                          {formatCurrency(c.totalDebt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Credit Limit:</span>
                        <span className="text-slate-200 font-semibold">{formatCurrency(c.creditLimit)}</span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            isOverLimit ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${Math.min(100, debtPercent)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-slate-800/80 mt-4">
                    <button
                      onClick={() => setSelectedCustomerForHistory(c)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border border-slate-700 transition"
                    >
                      <History className="w-3.5 h-3.5" />
                      Statement ({c.transactions?.length || 0})
                    </button>

                    {c.totalDebt > 0 && (
                      <button
                        onClick={() => handleOpenSettlement(c)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-lg shadow-emerald-600/30 transition"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        Record Payment
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal 1: Record Debt Settlement */}
      {settlementCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
                  Collect Debt Settlement
                </h3>
                <p className="text-xs text-blue-400 font-semibold">{settlementCustomer.customerName}</p>
              </div>
              <button
                onClick={() => setSettlementCustomer(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSettlement} className="space-y-4">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Total Outstanding Debt:</span>
                <span className="font-bold text-red-400">{formatCurrency(settlementCustomer.totalDebt)}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Amount (Ks)</label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  max={settlementCustomer.totalDebt}
                  value={settlementAmount}
                  onChange={(e) => setSettlementAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-lg font-bold text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Quick settlement buttons */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSettlementAmount(settlementCustomer.totalDebt)}
                  className="px-2.5 py-1 bg-slate-800 text-xs text-slate-200 rounded-lg border border-slate-700 font-semibold"
                >
                  Full Settlement
                </button>
                <button
                  type="button"
                  onClick={() => setSettlementAmount(Math.round(settlementCustomer.totalDebt / 2))}
                  className="px-2.5 py-1 bg-slate-800 text-xs text-slate-200 rounded-lg border border-slate-700 font-semibold"
                >
                  50% Partial
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Gateway / Channel</label>
                <select
                  value={settlementMethod}
                  onChange={(e) => setSettlementMethod(e.target.value as PaymentType)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                >
                  <option value={PaymentType.cash}>Cash Payment</option>
                  <option value={PaymentType.kpay}>KPay (KBZPay)</option>
                  <option value={PaymentType.wave}>WavePay</option>
                  <option value={PaymentType.kbzDirect}>KBZ Direct Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Receipt / Bank Slip Reference</label>
                <input
                  type="text"
                  value={settlementRef}
                  onChange={(e) => setSettlementRef(e.target.value)}
                  placeholder="e.g. KP-992140 or Cash Slip #104"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between text-xs">
                <span className="text-slate-400">Balance Remaining After:</span>
                <span className="font-bold text-white font-mono">
                  {formatCurrency(Math.max(0, settlementCustomer.totalDebt - settlementAmount))}
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSettlementCustomer(null)}
                  className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Customer Statement History */}
      {selectedCustomerForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-purple-400" />
                  Customer Credit Statement
                </h3>
                <p className="text-xs text-blue-400 font-semibold">{selectedCustomerForHistory.customerName}</p>
              </div>
              <button
                onClick={() => setSelectedCustomerForHistory(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">Current Outstanding Debt:</span>
              <span className="font-bold text-red-400">{formatCurrency(selectedCustomerForHistory.totalDebt)}</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
              {!selectedCustomerForHistory.transactions || selectedCustomerForHistory.transactions.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No credit transactions recorded yet.</p>
              ) : (
                selectedCustomerForHistory.transactions.map((tx) => (
                  <div key={tx.id} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          tx.type === 'charge' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {tx.type}
                        </span>
                        <span className="font-semibold text-white">{tx.reference}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 block">{formatDateTime(tx.date)}</span>
                    </div>

                    <div className="text-right">
                      <span className={`font-mono font-bold ${tx.type === 'charge' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {tx.type === 'charge' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        Bal: {formatCurrency(tx.balanceAfter)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setSelectedCustomerForHistory(null)}
              className="w-full py-2.5 bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold"
            >
              Close Statement
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: Add Customer Account */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-400" />
              Register Customer Credit Account
            </h3>

            <form onSubmit={handleAddCustomerSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Customer / Store Name</label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. U Hla (Retailer Mart)"
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="0912345678"
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Delivery / Store Address</label>
                <input
                  type="text"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  placeholder="e.g. Kamayut, Yangon"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Credit Limit Ceiling (Ks)</label>
                <input
                  type="number"
                  min="10000"
                  step="10000"
                  value={newCustLimit}
                  onChange={(e) => setNewCustLimit(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-bold focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

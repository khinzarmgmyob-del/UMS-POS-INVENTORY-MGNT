import React, { useState } from 'react';
import { 
  X, 
  Banknote, 
  Smartphone, 
  Building2, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle, 
  QrCode,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PaymentType, CartItem, CustomerCreditAccount } from '../../types';
import { formatCurrency } from '../../utils/format';
import { sound } from '../../utils/audio';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  globalDiscount: number;
  grandTotal: number;
  cashierName: string;
  customers: CustomerCreditAccount[];
  soundEnabled: boolean;
  onCompleteSale: (
    paymentType: PaymentType,
    paymentReference: string,
    customerCreditId?: string,
    amountReceived?: number,
    changeGiven?: number
  ) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  globalDiscount,
  grandTotal,
  cashierName,
  customers,
  soundEnabled,
  onCompleteSale
}) => {
  if (!isOpen) return null;

  const [selectedPayment, setSelectedPayment] = useState<PaymentType>(PaymentType.cash);
  const [cashTendered, setCashTendered] = useState<number>(grandTotal);
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const changeDue = Math.max(0, cashTendered - grandTotal);
  const isCashInsufficient = selectedPayment === PaymentType.cash && cashTendered < grandTotal;

  // Credit limit calculation
  const newProjectedDebt = (selectedCustomer?.totalDebt || 0) + grandTotal;
  const isCreditExceeded =
    selectedPayment === PaymentType.credit &&
    selectedCustomer &&
    newProjectedDebt > selectedCustomer.creditLimit;

  const quickDenominations = [
    { label: 'Exact', amount: grandTotal },
    { label: '+1,000', amount: Math.ceil((grandTotal + 1000) / 1000) * 1000 },
    { label: '10,000', amount: 10000 },
    { label: '20,000', amount: 20000 },
    { label: '50,000', amount: 50000 },
    { label: '100,000', amount: 100000 },
  ];

  const handleProcessCheckout = () => {
    if (isCashInsufficient) {
      if (soundEnabled) sound.playError();
      return;
    }
    if (isCreditExceeded) {
      if (soundEnabled) sound.playError();
      return;
    }

    setIsProcessing(true);
    if (soundEnabled) sound.playCashRegister();

    // Trigger visual confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      onCompleteSale(
        selectedPayment,
        paymentReference || (selectedPayment === PaymentType.cash ? 'CASH_REGISTER' : 'AUTO_VERIFIED'),
        selectedPayment === PaymentType.credit ? selectedCustomerId : undefined,
        selectedPayment === PaymentType.cash ? cashTendered : grandTotal,
        selectedPayment === PaymentType.cash ? changeDue : 0
      );
      setIsProcessing(false);
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div 
        id="checkout-payment-modal-card"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="p-5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Banknote className="w-5 h-5 text-blue-400" />
              Checkout & Payment Gateway
            </h3>
            <p className="text-xs text-slate-400">
              Cashier: <span className="text-slate-200 font-semibold">{cashierName}</span> • Items: {cartItems.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Payable Total Card */}
          <div className="p-4 bg-gradient-to-br from-slate-950 to-slate-900 rounded-xl border border-slate-800 flex items-center justify-between shadow-inner">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Payable Amount</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xl font-extrabold text-blue-400 font-mono">
                  {formatCurrency(grandTotal)}
                </span>
                {globalDiscount > 0 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                    Saved {formatCurrency(globalDiscount)}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right text-xs text-slate-400">
              <div>Subtotal: <span className="text-slate-200">{formatCurrency(subtotal)}</span></div>
              <div>Discount: <span className="text-red-400">-{formatCurrency(globalDiscount)}</span></div>
            </div>
          </div>

          {/* Payment Method Selector Grid */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5">
              Select Payment Method
            </label>
            <div className="grid grid-cols-5 gap-2.5">
              {[
                { type: PaymentType.cash, label: 'Cash', icon: Banknote, color: 'text-emerald-400 border-emerald-500/30' },
                { type: PaymentType.kpay, label: 'KPay (KBZ)', icon: Smartphone, color: 'text-blue-400 border-blue-500/30' },
                { type: PaymentType.wave, label: 'WavePay', icon: Smartphone, color: 'text-yellow-400 border-yellow-500/30' },
                { type: PaymentType.kbzDirect, label: 'KBZ Direct', icon: Building2, color: 'text-cyan-400 border-cyan-500/30' },
                { type: PaymentType.credit, label: 'Customer Credit', icon: UserCheck, color: 'text-purple-400 border-purple-500/30' },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = selectedPayment === m.type;
                return (
                  <button
                    key={m.type}
                    type="button"
                    onClick={() => {
                      if (soundEnabled) sound.playClick();
                      setSelectedPayment(m.type);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-600/20 ring-2 ring-blue-500/40'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-semibold">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Specific Panels */}
          {selectedPayment === PaymentType.cash && (
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Amount Tendered (Ks)</label>
                <span className="text-xs text-slate-400">Enter cash received from buyer</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Banknote className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(parseFloat(e.target.value) || 0)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Quick Cash Buttons */}
              <div className="flex flex-wrap gap-2">
                {quickDenominations.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      if (soundEnabled) sound.playClick();
                      setCashTendered(d.amount);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      cashTendered === d.amount
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Live Change Due Card */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                isCashInsufficient
                  ? 'bg-red-500/10 border-red-500/30 text-red-400'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              }`}>
                <div className="flex items-center gap-2">
                  {isCashInsufficient ? (
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-xs font-semibold">
                    {isCashInsufficient ? 'Insufficient Cash Tendered' : 'Change Return Due:'}
                  </span>
                </div>
                <span className="text-xl font-extrabold font-mono">
                  {isCashInsufficient ? `-${formatCurrency(grandTotal - cashTendered)}` : formatCurrency(changeDue)}
                </span>
              </div>
            </div>
          )}

          {(selectedPayment === PaymentType.kpay || selectedPayment === PaymentType.wave) && (
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-4 animate-fadeIn">
              <div className="flex items-center gap-4">
                {/* QR Code Container */}
                <div className="w-28 h-28 bg-white p-2 rounded-xl flex flex-col items-center justify-center shadow-lg shrink-0">
                  <QrCode className="w-20 h-20 text-slate-950" />
                  <span className="text-[9px] font-bold text-slate-800 uppercase tracking-tighter">
                    {selectedPayment === PaymentType.kpay ? 'Scan KBZPay' : 'Scan WavePay'}
                  </span>
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {selectedPayment === PaymentType.kpay ? 'KBZPay Merchant QR' : 'WavePay Merchant QR'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold">
                      Live 0% Fee
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Ask customer to scan with their mobile app to transfer{' '}
                    <strong className="text-white">{formatCurrency(grandTotal)}</strong>.
                  </p>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mt-2 mb-1">
                      Transaction Ref / Slip ID (Optional):
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. KP-90214810 or 6-digit TID"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedPayment === PaymentType.kbzDirect && (
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3 animate-fadeIn">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-cyan-400" />
                <span className="text-sm font-bold text-white">KBZ Corporate Direct Bank Transfer</span>
              </div>
              <p className="text-xs text-slate-400">
                A/C: <span className="text-slate-200 font-mono">009-103-0982-9912</span> (Hazel Enterprise Co., Ltd)
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bank Reference / Cheque Number:
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. TRF-2026-99120"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>
          )}

          {selectedPayment === PaymentType.credit && (
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-4 animate-fadeIn">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Customer Credit Account:
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customerName} ({c.phone}) - Current Debt: {formatCurrency(c.totalDebt)} / Limit: {formatCurrency(c.creditLimit)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCustomer && (
                <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-700/80 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Current Outstanding Debt:</span>
                    <span className="font-bold text-red-400">{formatCurrency(selectedCustomer.totalDebt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Credit Limit:</span>
                    <span className="font-semibold text-slate-200">{formatCurrency(selectedCustomer.creditLimit)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-800 pt-2">
                    <span className="text-slate-300 font-semibold">New Projected Debt:</span>
                    <span className={`font-bold ${isCreditExceeded ? 'text-red-400' : 'text-purple-300'}`}>
                      {formatCurrency(newProjectedDebt)}
                    </span>
                  </div>

                  {/* Limit exceeded warning */}
                  {isCreditExceeded && (
                    <div className="p-2.5 bg-red-500/20 border border-red-500/40 rounded-lg flex items-center gap-2 text-red-300">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
                      <span>Credit limit of {formatCurrency(selectedCustomer.creditLimit)} exceeded by {formatCurrency(newProjectedDebt - selectedCustomer.creditLimit)}! Admin approval required.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-5 bg-slate-950/90 border-t border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            id="confirm-checkout-btn"
            type="button"
            disabled={isCashInsufficient || isCreditExceeded || isProcessing}
            onClick={handleProcessCheckout}
            className={`flex-1 py-3 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
              isCashInsufficient || isCreditExceeded
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30'
            }`}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Processing Transaction...
              </span>
            ) : (
              <>
                <span>PROCESS & PRINT RECEIPT</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

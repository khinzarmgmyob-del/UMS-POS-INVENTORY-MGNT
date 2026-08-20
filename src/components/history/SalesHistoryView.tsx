import React, { useState } from 'react';
import { 
  ReceiptText, 
  Search, 
  Eye, 
  RotateCcw, 
  Printer, 
  CheckCircle2, 
  XCircle,
  Filter
} from 'lucide-react';
import { SaleInvoice, Role } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { sound } from '../../utils/audio';

interface SalesHistoryViewProps {
  invoices: SaleInvoice[];
  onViewReceipt: (invoice: SaleInvoice) => void;
  onVoidInvoice: (invoiceId: string) => void;
  currentRole: Role;
  soundEnabled: boolean;
}

export const SalesHistoryView: React.FC<SalesHistoryViewProps> = ({
  invoices,
  onViewReceipt,
  onVoidInvoice,
  currentRole,
  soundEnabled
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  const totalSalesSum = invoices
    .filter((inv) => inv.status === 'completed')
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesPay = paymentFilter === 'all' || inv.paymentType === paymentFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.cashierName.toLowerCase().includes(q) ||
      (inv.customerName && inv.customerName.toLowerCase().includes(q)) ||
      inv.items.some((it) => it.productName.toLowerCase().includes(q));

    return matchesPay && matchesSearch;
  });

  const handleVoid = (invId: string) => {
    if (confirm('Are you sure you want to void this invoice and restore inventory stock?')) {
      if (soundEnabled) sound.playClick();
      onVoidInvoice(invId);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-6 space-y-5">
      {/* Header & Metrics */}
      <div className="space-y-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2.5">
              <ReceiptText className="w-6 h-6 text-blue-400" />
              Sales Invoices & Transaction History
            </h1>
            <p className="text-xs text-slate-400">
              Audit past transactions, reprint thermal receipts, and void orders
            </p>
          </div>

          <div className="text-right p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Revenue Recorded</span>
            <div className="text-lg font-extrabold text-emerald-400 font-mono">
              {formatCurrency(totalSalesSum)}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Invoice # (e.g. INV-2026-0091), customer or item name..."
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
            >
              <option value="all">All Payment Types</option>
              <option value="cash">Cash</option>
              <option value="kpay">KPay</option>
              <option value="wave">WavePay</option>
              <option value="kbzDirect">KBZ Direct</option>
              <option value="credit">Customer Credit</option>
            </select>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="flex-1 overflow-auto bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
        {filteredInvoices.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <ReceiptText className="w-10 h-10 mx-auto text-slate-600" />
            <p className="text-sm font-semibold text-slate-400">No invoices found</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 sticky top-0 z-10">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Date & Time</th>
                <th className="p-3.5">Cashier / Customer</th>
                <th className="p-3.5">Items Summary</th>
                <th className="p-3.5">Payment Gateway</th>
                <th className="p-3.5">Grand Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/50 transition">
                  <td className="p-3.5 font-mono text-white font-bold">
                    {inv.invoiceNumber}
                  </td>
                  <td className="p-3.5 text-slate-300 whitespace-nowrap">
                    {formatDateTime(inv.timestamp)}
                  </td>
                  <td className="p-3.5">
                    <div className="font-semibold text-white">{inv.cashierName}</div>
                    {inv.customerName && (
                      <div className="text-[10px] text-purple-400 font-medium">Customer: {inv.customerName}</div>
                    )}
                  </td>
                  <td className="p-3.5 text-slate-300 max-w-xs truncate">
                    {inv.items.map((i) => `${i.productName} (${i.uomName} x${i.quantity})`).join(', ')}
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {inv.paymentType}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono font-extrabold text-emerald-400 text-sm">
                    {formatCurrency(inv.grandTotal)}
                  </td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                      inv.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border-red-500/30'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => {
                        if (soundEnabled) sound.playClick();
                        onViewReceipt(inv);
                      }}
                      className="px-2.5 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      Slip
                    </button>

                    {currentRole === Role.admin && inv.status === 'completed' && (
                      <button
                        onClick={() => handleVoid(inv.id)}
                        className="px-2 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Void
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

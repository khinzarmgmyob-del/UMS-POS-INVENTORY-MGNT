import React from 'react';
import { X, Printer, Check, ArrowLeft, Copy } from 'lucide-react';
import { SaleInvoice, PosSettings } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/format';

interface ReceiptModalProps {
  invoice: SaleInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onNewSale: () => void;
  settings?: PosSettings;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onNewSale,
  settings
}) => {
  if (!isOpen || !invoice) return null;

  const storeName = settings?.storeName || 'HAZEL ENTERPRISE';
  const branchName = settings?.branchName || 'All-in-One Retail & Wholesale Suite';
  const storeAddress = settings?.storeAddress || 'No. 108, Pyay Road, Yangon, Myanmar';
  const storePhone = settings?.storePhone || 'Tel: 01-2345678 / 09-98765432';
  const headerNote = settings?.receiptHeaderNote || 'Welcome to Hazel POS / မင်္ဂလာပါ';
  const footerNote = settings?.receiptFooterNote || 'THANK YOU FOR YOUR PURCHASE! / ကျေးဇူးတင်ပါသည်';
  const is58mm = settings?.receiptPaperSize === '58mm';
  const showBarcode = settings?.showBarcodeOnReceipt !== false;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    const text = `
=== ${storeName.toUpperCase()} ===
${branchName}
Invoice: ${invoice.invoiceNumber}
Date: ${formatDateTime(invoice.timestamp)}
Cashier: ${invoice.cashierName}
Payment: ${invoice.paymentType.toUpperCase()}
--------------------------------
${invoice.items.map(i => `${i.productName} (${i.uomName}) x${i.quantity} = ${i.isFoc ? 'FOC (0 Ks)' : formatCurrency(i.lineTotal)}`).join('\n')}
--------------------------------
Subtotal: ${formatCurrency(invoice.subtotal)}
Discount: -${formatCurrency(invoice.globalDiscount)}
GRAND TOTAL: ${formatCurrency(invoice.grandTotal)}
================================
${footerNote}
    `.trim();

    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div 
        id="receipt-modal-card"
        className={`w-full ${is58mm ? 'max-w-xs' : 'max-w-md'} bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all`}
      >
        {/* Modal Top Bar */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-white">Payment Successful</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="p-6 overflow-y-auto bg-slate-950/50 flex justify-center">
          <div 
            id="printable-thermal-receipt"
            className={`w-full ${is58mm ? 'max-w-[260px] p-4 text-[11px]' : 'max-w-sm p-6 text-xs'} bg-white text-slate-900 rounded-xl shadow-xl font-mono space-y-3 print:shadow-none print:p-0 print:w-full transition-all`}
          >
            {/* Header */}
            <div className="text-center border-b border-dashed border-slate-300 pb-3 space-y-1">
              <h2 className="text-base font-extrabold tracking-wider text-black">{storeName}</h2>
              <p className="text-[11px] text-slate-600">{branchName}</p>
              <p className="text-[10px] text-slate-500">{storeAddress}</p>
              <p className="text-[10px] text-slate-500">{storePhone}</p>
              {headerNote && (
                <p className="text-[10px] text-slate-700 font-semibold pt-1 border-t border-slate-200">{headerNote}</p>
              )}
            </div>

            {/* Metadata Info */}
            <div className="text-[11px] space-y-1 border-b border-dashed border-slate-300 pb-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice:</span>
                <span className="font-bold">{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span>{formatDateTime(invoice.timestamp)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cashier:</span>
                <span>{invoice.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment:</span>
                <span className="font-bold uppercase">{invoice.paymentType}</span>
              </div>
              {invoice.customerName && (
                <div className="flex justify-between text-purple-700 font-semibold">
                  <span>Customer:</span>
                  <span>{invoice.customerName}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
              <div className="flex justify-between font-bold text-slate-700 text-[10px] uppercase border-b border-slate-200 pb-1">
                <span>Item / Unit</span>
                <span>Qty & Rate</span>
                <span>Total</span>
              </div>
              {invoice.items.map((it, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="font-semibold text-slate-900 flex justify-between">
                    <span>{it.productName}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-600">
                    <span>
                      {it.uomName} {it.variantName ? `(${it.variantName})` : ''}
                      {it.lineDiscountPercent > 0 ? ` [${it.lineDiscountPercent}% off]` : ''}
                    </span>
                    <span>{it.quantity} x {formatCurrency(it.unitPrice)}</span>
                    <span className="font-bold text-slate-900">
                      {it.isFoc ? 'FOC (0 Ks)' : formatCurrency(it.lineTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 pt-1 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.globalDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount:</span>
                  <span>-{formatCurrency(invoice.globalDiscount)}</span>
                </div>
              )}
              {invoice.taxTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax:</span>
                  <span>+{formatCurrency(invoice.taxTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-black border-t-2 border-slate-800 pt-1.5">
                <span>GRAND TOTAL:</span>
                <span>{formatCurrency(invoice.grandTotal)}</span>
              </div>

              {invoice.paymentType === 'cash' && invoice.amountReceived !== undefined && (
                <div className="border-t border-dashed border-slate-200 pt-1.5 space-y-0.5 text-[10px] text-slate-600">
                  <div className="flex justify-between">
                    <span>Cash Tendered:</span>
                    <span>{formatCurrency(invoice.amountReceived)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Change Due:</span>
                    <span>{formatCurrency(invoice.changeGiven || 0)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer barcode graphic */}
            <div className="text-center pt-3 border-t border-dashed border-slate-300 space-y-1">
              {showBarcode && (
                <div className="h-7 bg-slate-900 mx-auto w-3/4 rounded flex items-center justify-center text-white tracking-widest text-[8px]">
                  ||| | |||| || ||| || ||||
                </div>
              )}
              <p className="text-[10px] font-bold text-slate-700">{footerNote}</p>
              <p className="text-[9px] text-slate-400">Goods sold are non-refundable after 7 days</p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={handleCopyText}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Copy className="w-4 h-4" />
            Copy
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700 transition"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>

          <button
            onClick={() => {
              onClose();
              onNewSale();
            }}
            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/30 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            New Order
          </button>
        </div>
      </div>
    </div>
  );
};

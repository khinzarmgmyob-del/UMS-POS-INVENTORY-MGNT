export enum Role {
  admin = 'admin',
  cashier = 'cashier'
}

export enum PaymentType {
  cash = 'cash',
  kpay = 'kpay',
  wave = 'wave',
  kbzDirect = 'kbzDirect',
  credit = 'credit'
}

export enum AdjustmentReason {
  shortage = 'shortage',
  damage = 'damage',
  expired = 'expired',
  storeUse = 'storeUse'
}

export interface UnitOfMeasure {
  id: string;
  name: string; // e.g., "Box", "Pack", "Pcs", "Carton", "Bottle"
  conversionFactor: number; // Base Unit = 1.0, Pack = 10.0, Pcs = 100.0 (Base is largest unit, or smallest unit)
}

export interface ProductVariant {
  id: string;
  name: string; // e.g., "200ml Regular", "500ml Jumbo", "Red / L"
  sku: string;
  additionalPrice: number;
}

export interface StockBatch {
  batchNumber: string;
  serialNumber?: string;
  expiryDate?: string; // ISO date string
  baseQuantity: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  baseUom: UnitOfMeasure;
  availableUoms: UnitOfMeasure[];
  variants: ProductVariant[];
  baseUnitPrice: number; // Price per base UOM
  costPrice?: number;
  baseStockQty: number; // Stored in base units
  minStockAlertLimit: number;
  batches: StockBatch[];
  barcode?: string;
}

export interface CartItem {
  id: string; // unique item line id
  product: Product;
  selectedVariant?: ProductVariant;
  selectedUom: UnitOfMeasure;
  quantity: number;
  unitPrice: number;
  lineDiscountPercent: number;
  lineTaxPercent: number;
  isFoc: boolean; // Free Of Charge
  selectedBatch?: StockBatch;
}

export interface CashTransaction {
  id: string;
  type: 'cash_in' | 'cash_out' | 'sale';
  amount: number;
  reason: string;
  timestamp: string;
  cashier: string;
}

export interface ShiftSession {
  id: string;
  cashierName: string;
  startTime: string;
  endTime?: string;
  openingCash: number;
  closingCash?: number;
  totalSalesCollected: number;
  salesByPaymentMethod: Record<PaymentType, number>;
  cashTransactions: CashTransaction[];
  isClosed: boolean;
  notes?: string;
}

export interface CustomerCreditAccount {
  id: string;
  customerName: string;
  phone: string;
  address?: string;
  totalDebt: number;
  creditLimit: number;
  transactions: {
    id: string;
    date: string;
    type: 'charge' | 'payment';
    amount: number;
    reference: string;
    balanceAfter: number;
  }[];
}

export interface StockAdjustmentLog {
  id: string;
  productId: string;
  productName: string;
  adjustedBaseQty: number;
  displayUom: UnitOfMeasure;
  reason: AdjustmentReason;
  remark: string;
  cashierName: string;
  timestamp: string;
}

export interface SaleInvoice {
  id: string;
  invoiceNumber: string;
  timestamp: string;
  cashierName: string;
  items: {
    productId: string;
    productName: string;
    variantName?: string;
    uomName: string;
    conversionFactor: number;
    quantity: number;
    baseQuantity: number;
    unitPrice: number;
    lineDiscountPercent: number;
    lineTaxPercent: number;
    isFoc: boolean;
    lineTotal: number;
    batchNumber?: string;
    expiryDate?: string;
  }[];
  subtotal: number;
  globalDiscount: number;
  taxTotal: number;
  grandTotal: number;
  paymentType: PaymentType;
  paymentReference?: string;
  customerCreditId?: string;
  customerName?: string;
  amountReceived?: number;
  changeGiven?: number;
  status: 'completed' | 'refunded' | 'voided';
}

export interface PosSettings {
  storeName: string;
  branchName: string;
  storePhone: string;
  storeAddress: string;
  taxNumber: string;
  currencySymbol: string;
  defaultTaxPercent: number;
  receiptPaperSize: '80mm' | '58mm';
  autoPrintReceipt: boolean;
  showBarcodeOnReceipt: boolean;
  receiptHeaderNote: string;
  receiptFooterNote: string;
  scannerBeep: boolean;
  quickCashPresets: number[];
}

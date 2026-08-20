import {
  Product,
  UnitOfMeasure,
  ShiftSession,
  CustomerCreditAccount,
  StockAdjustmentLog,
  PaymentType,
  AdjustmentReason,
  SaleInvoice,
  PosSettings
} from '../types';

export const standardUoms: Record<string, UnitOfMeasure> = {
  box: { id: 'u_box', name: 'Box', conversionFactor: 1.0 },
  pack: { id: 'u_pack', name: 'Pack', conversionFactor: 10.0 },
  pcs: { id: 'u_pcs', name: 'Pcs', conversionFactor: 100.0 },
  carton: { id: 'u_carton', name: 'Carton', conversionFactor: 1.0 },
  cartonPack: { id: 'u_cpack', name: 'Pack', conversionFactor: 20.0 },
  bottle: { id: 'u_bottle', name: 'Bottle', conversionFactor: 24.0 },
  sachet: { id: 'u_sachet', name: 'Sachet', conversionFactor: 50.0 },
  can: { id: 'u_can', name: 'Can', conversionFactor: 24.0 },
};

export const initialProducts: Product[] = [
  {
    id: 'p1',
    code: 'BEV-001',
    name: "Brand's Essence of Chicken 42ml",
    category: 'Beverage',
    baseUom: standardUoms.box,
    availableUoms: [
      standardUoms.box,
      { id: 'u1_pack', name: 'Pack (6s)', conversionFactor: 6.0 },
      { id: 'u1_bottle', name: 'Bottle', conversionFactor: 36.0 }
    ],
    variants: [],
    baseUnitPrice: 45000.0,
    costPrice: 38000.0,
    baseStockQty: 30.0,
    minStockAlertLimit: 5.0,
    barcode: '8850029011234',
    batches: [
      {
        batchNumber: 'BT-2026-A1',
        serialNumber: 'SN-09881',
        expiryDate: '2026-10-15',
        baseQuantity: 12.0
      },
      {
        batchNumber: 'BT-2027-B2',
        serialNumber: 'SN-10244',
        expiryDate: '2027-08-20',
        baseQuantity: 18.0
      }
    ]
  },
  {
    id: 'p2',
    code: 'COS-002',
    name: 'Hazel Thailand Whitening Lotion',
    category: 'Cosmetics',
    baseUom: standardUoms.box,
    availableUoms: [
      standardUoms.box,
      { id: 'u2_pack', name: 'Pack (6s)', conversionFactor: 6.0 },
      { id: 'u2_pcs', name: 'Bottle (1s)', conversionFactor: 24.0 }
    ],
    variants: [
      { id: 'v1', name: '200ml Regular', sku: 'COS-200R', additionalPrice: 0.0 },
      { id: 'v2', name: '500ml Jumbo', sku: 'COS-500J', additionalPrice: 35000.0 }
    ],
    baseUnitPrice: 85000.0,
    costPrice: 68000.0,
    baseStockQty: 14.0,
    minStockAlertLimit: 5.0,
    barcode: '8851122334455',
    batches: [
      {
        batchNumber: 'HZ-LOT-04A',
        expiryDate: '2026-11-30',
        baseQuantity: 4.0
      },
      {
        batchNumber: 'HZ-LOT-05B',
        expiryDate: '2027-05-15',
        baseQuantity: 10.0
      }
    ]
  },
  {
    id: 'p3',
    code: 'MED-003',
    name: 'Vitamin C 1000mg Supplement (Zinc+D3)',
    category: 'Healthcare',
    baseUom: standardUoms.box,
    availableUoms: [
      standardUoms.box,
      { id: 'u3_pack', name: 'Pack (10 Blisters)', conversionFactor: 10.0 },
      { id: 'u3_strip', name: 'Strip (10 Tablets)', conversionFactor: 100.0 }
    ],
    variants: [],
    baseUnitPrice: 30000.0,
    costPrice: 22000.0,
    baseStockQty: 50.0,
    minStockAlertLimit: 10.0,
    barcode: '8859944112200',
    batches: [
      {
        batchNumber: 'VTC-9921-EARLY',
        expiryDate: '2026-12-25',
        baseQuantity: 15.0
      },
      {
        batchNumber: 'VTC-9930-FRESH',
        expiryDate: '2027-11-20',
        baseQuantity: 35.0
      }
    ]
  },
  {
    id: 'p4',
    code: 'BEV-004',
    name: 'Premier 3-in-1 Coffee Mix (30 Sticks)',
    category: 'Beverage',
    baseUom: { id: 'u4_carton', name: 'Carton', conversionFactor: 1.0 },
    availableUoms: [
      { id: 'u4_carton', name: 'Carton (20 Bags)', conversionFactor: 1.0 },
      { id: 'u4_bag', name: 'Bag (30 Sticks)', conversionFactor: 20.0 },
      { id: 'u4_stick', name: 'Single Stick', conversionFactor: 600.0 }
    ],
    variants: [
      { id: 'v_prem_orig', name: 'Original Rich', sku: 'PREM-ORIG', additionalPrice: 0.0 },
      { id: 'v_prem_extra', name: 'Extra Creamy', sku: 'PREM-CREAM', additionalPrice: 3000.0 }
    ],
    baseUnitPrice: 96000.0,
    costPrice: 82000.0,
    baseStockQty: 28.0,
    minStockAlertLimit: 4.0,
    barcode: '8858800112233',
    batches: [
      {
        batchNumber: 'PRM-202604',
        expiryDate: '2026-09-30',
        baseQuantity: 8.0
      },
      {
        batchNumber: 'PRM-202701',
        expiryDate: '2027-04-10',
        baseQuantity: 20.0
      }
    ]
  },
  {
    id: 'p5',
    code: 'MED-005',
    name: 'Royal-D Electrolyte Drink Powder 25g',
    category: 'Healthcare',
    baseUom: standardUoms.box,
    availableUoms: [
      standardUoms.box,
      { id: 'u5_pack', name: 'Pack (10 Sachets)', conversionFactor: 5.0 },
      { id: 'u5_sachet', name: 'Sachet (1s)', conversionFactor: 50.0 }
    ],
    variants: [
      { id: 'v_rd_orange', name: 'Orange Flavor', sku: 'RD-ORG', additionalPrice: 0.0 },
      { id: 'v_rd_lemon', name: 'Lemon Flavor', sku: 'RD-LMN', additionalPrice: 0.0 }
    ],
    baseUnitPrice: 22500.0,
    costPrice: 17500.0,
    baseStockQty: 35.0,
    minStockAlertLimit: 5.0,
    barcode: '8853311998822',
    batches: [
      {
        batchNumber: 'RD-5509',
        expiryDate: '2026-10-31',
        baseQuantity: 10.0
      },
      {
        batchNumber: 'RD-6002',
        expiryDate: '2028-02-14',
        baseQuantity: 25.0
      }
    ]
  },
  {
    id: 'p6',
    code: 'BEV-006',
    name: 'Red Bull Gold Energy Drink 250ml',
    category: 'Beverage',
    baseUom: { id: 'u6_carton', name: 'Carton (24 Cans)', conversionFactor: 1.0 },
    availableUoms: [
      { id: 'u6_carton', name: 'Carton', conversionFactor: 1.0 },
      { id: 'u6_pack', name: '6-Pack', conversionFactor: 4.0 },
      { id: 'u6_can', name: 'Can (1s)', conversionFactor: 24.0 }
    ],
    variants: [],
    baseUnitPrice: 48000.0,
    costPrice: 40000.0,
    baseStockQty: 18.0,
    minStockAlertLimit: 3.0,
    barcode: '8850228001122',
    batches: [
      {
        batchNumber: 'RB-9901-A',
        expiryDate: '2026-12-15',
        baseQuantity: 6.0
      },
      {
        batchNumber: 'RB-9902-B',
        expiryDate: '2027-09-30',
        baseQuantity: 12.0
      }
    ]
  }
];

export const initialCustomerAccounts: CustomerCreditAccount[] = [
  {
    id: 'c1',
    customerName: 'U Ba (Store A - Downtown)',
    phone: '0912345678',
    address: 'No. 45, Bogyoke Road, Pabedan, Yangon',
    totalDebt: 125000.0,
    creditLimit: 300000.0,
    transactions: [
      {
        id: 'tx_c1_1',
        date: new Date(Date.now() - 86400000 * 3).toISOString(),
        type: 'charge',
        amount: 150000.0,
        reference: 'INV-2026-0041 (Hazel Lotion 2 Boxes)',
        balanceAfter: 150000.0
      },
      {
        id: 'tx_c1_2',
        date: new Date(Date.now() - 86400000 * 1).toISOString(),
        type: 'payment',
        amount: 25000.0,
        reference: 'Cash Settlement #8801',
        balanceAfter: 125000.0
      }
    ]
  },
  {
    id: 'c2',
    customerName: 'Daw Mya (Retail Mart - Sanchaung)',
    phone: '0998765432',
    address: 'No. 12, Baho Road, Sanchaung, Yangon',
    totalDebt: 45000.0,
    creditLimit: 150000.0,
    transactions: [
      {
        id: 'tx_c2_1',
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        type: 'charge',
        amount: 45000.0,
        reference: 'INV-2026-0049 (Essence of Chicken)',
        balanceAfter: 45000.0
      }
    ]
  },
  {
    id: 'c3',
    customerName: 'Ko Zaw Win (Wholesale Agent)',
    phone: '0977665544',
    address: 'Pinlon Housing, North Dagon, Yangon',
    totalDebt: 80000.0,
    creditLimit: 500000.0,
    transactions: [
      {
        id: 'tx_c3_1',
        date: new Date(Date.now() - 86400000 * 5).toISOString(),
        type: 'charge',
        amount: 180000.0,
        reference: 'INV-2026-0032 (Premier Coffee + Vitamin C)',
        balanceAfter: 180000.0
      },
      {
        id: 'tx_c3_2',
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        type: 'payment',
        amount: 100000.0,
        reference: 'KPay Transfer #KP-99120',
        balanceAfter: 80000.0
      }
    ]
  },
  {
    id: 'c4',
    customerName: 'Ma Thida (Corner Mini-Mart)',
    phone: '0945001122',
    address: 'Hledan Center 2nd Floor, Kamayut',
    totalDebt: 0.0,
    creditLimit: 200000.0,
    transactions: []
  }
];

export const initialAdjustmentLogs: StockAdjustmentLog[] = [
  {
    id: 'adj-01',
    productId: 'p1',
    productName: "Brand's Essence of Chicken 42ml",
    adjustedBaseQty: 1.0,
    displayUom: standardUoms.box,
    reason: AdjustmentReason.damage,
    remark: 'Broken outer seal during forklift transit',
    cashierName: 'Aung Aung',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'adj-02',
    productId: 'p2',
    productName: 'Hazel Thailand Whitening Lotion',
    adjustedBaseQty: 0.5,
    displayUom: { id: 'u_sample', name: 'Pack (6s)', conversionFactor: 6.0 },
    reason: AdjustmentReason.storeUse,
    remark: 'Floor tester sample for cosmetic showroom',
    cashierName: 'Aung Aung',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

export const initialInvoices: SaleInvoice[] = [
  {
    id: 'inv-101',
    invoiceNumber: 'INV-2026-0091',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    cashierName: 'Aung Aung',
    items: [
      {
        productId: 'p1',
        productName: "Brand's Essence of Chicken 42ml",
        uomName: 'Box',
        conversionFactor: 1.0,
        quantity: 1,
        baseQuantity: 1,
        unitPrice: 45000,
        lineDiscountPercent: 0,
        lineTaxPercent: 0,
        isFoc: false,
        lineTotal: 45000
      },
      {
        productId: 'p5',
        productName: 'Royal-D Electrolyte Drink Powder 25g',
        variantName: 'Orange Flavor',
        uomName: 'Box',
        conversionFactor: 1.0,
        quantity: 2,
        baseQuantity: 2,
        unitPrice: 22500,
        lineDiscountPercent: 5,
        lineTaxPercent: 0,
        isFoc: false,
        lineTotal: 42750
      }
    ],
    subtotal: 87750,
    globalDiscount: 2750,
    taxTotal: 0,
    grandTotal: 85000,
    paymentType: PaymentType.kpay,
    paymentReference: 'KP-2026-88390',
    amountReceived: 85000,
    changeGiven: 0,
    status: 'completed'
  }
];

export const initialShift: ShiftSession = {
  id: 'shift_today_1',
  cashierName: 'Aung Aung',
  startTime: new Date(Date.now() - 3600000 * 4).toISOString(),
  openingCash: 50000.0,
  totalSalesCollected: 85000.0,
  salesByPaymentMethod: {
    [PaymentType.cash]: 0,
    [PaymentType.kpay]: 85000,
    [PaymentType.wave]: 0,
    [PaymentType.kbzDirect]: 0,
    [PaymentType.credit]: 0
  },
  cashTransactions: [
    {
      id: 'ctx-1',
      type: 'cash_in',
      amount: 50000,
      reason: 'Opening float balance',
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
      cashier: 'Aung Aung'
    }
  ],
  isClosed: false
};

export const defaultPosSettings: PosSettings = {
  storeName: 'Hazel Wholesale & Retail Supermarket',
  branchName: 'Main Branch (Kamayut, Yangon)',
  storePhone: '09 778 899 001 / 01 554 433',
  storeAddress: 'No. 45, Pyay Road, Kamayut Township, Yangon',
  taxNumber: 'TX-MM-2026-9901',
  currencySymbol: 'Ks',
  defaultTaxPercent: 0,
  receiptPaperSize: '80mm',
  autoPrintReceipt: true,
  showBarcodeOnReceipt: true,
  receiptHeaderNote: 'Welcome to Hazel POS / မင်္ဂလာပါ',
  receiptFooterNote: 'Thank you for your visit! ပစ္စည်းမှန် ဈေးနှုန်းမှန်',
  scannerBeep: true,
  quickCashPresets: [1000, 5000, 10000, 20000, 50000, 100000]
};

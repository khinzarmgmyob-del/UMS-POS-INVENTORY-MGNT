import React, { useState, useEffect } from 'react';
import { 
  Role, 
  PaymentType, 
  Product, 
  CartItem, 
  UnitOfMeasure, 
  ProductVariant, 
  StockAdjustmentLog, 
  CashTransaction, 
  ShiftSession, 
  CustomerCreditAccount, 
  SaleInvoice,
  PosSettings,
  StockBatch
} from './types';
import { 
  initialProducts, 
  initialCustomerAccounts, 
  initialAdjustmentLogs, 
  initialInvoices, 
  initialShift,
  defaultPosSettings
} from './data/initialData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { PosTerminalView } from './components/pos/PosTerminalView';
import { PosSideDrawer } from './components/pos/PosSideDrawer';
import { CartModal } from './components/pos/CartModal';
import { LineConfigModal } from './components/pos/LineConfigModal';
import { CheckoutModal } from './components/pos/CheckoutModal';
import { ReceiptModal } from './components/pos/ReceiptModal';
import { InventoryControlView } from './components/inventory/InventoryControlView';
import { StockAdjustmentModal } from './components/inventory/StockAdjustmentModal';
import { ProductFormModal } from './components/inventory/ProductFormModal';
import { ShiftManagementView } from './components/shifts/ShiftManagementView';
import { CreditDebtView } from './components/credit/CreditDebtView';
import { SalesHistoryView } from './components/history/SalesHistoryView';
import { ReportsView } from './components/reports/ReportsView';
import { SettingsView } from './components/settings/SettingsView';
import { sound } from './utils/audio';

export default function App() {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<number>(0);
  const [currentRole, setCurrentRole] = useState<Role>(Role.admin);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // Master Data State
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('hazel_pos_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [customerAccounts, setCustomerAccounts] = useState<CustomerCreditAccount[]>(() => {
    const saved = localStorage.getItem('hazel_pos_customers');
    return saved ? JSON.parse(saved) : initialCustomerAccounts;
  });

  const [adjustmentLogs, setAdjustmentLogs] = useState<StockAdjustmentLog[]>(() => {
    const saved = localStorage.getItem('hazel_pos_adj_logs');
    return saved ? JSON.parse(saved) : initialAdjustmentLogs;
  });

  const [invoices, setInvoices] = useState<SaleInvoice[]>(() => {
    const saved = localStorage.getItem('hazel_pos_invoices');
    return saved ? JSON.parse(saved) : initialInvoices;
  });

  const [currentShift, setCurrentShift] = useState<ShiftSession>(() => {
    const saved = localStorage.getItem('hazel_pos_shift');
    return saved ? JSON.parse(saved) : initialShift;
  });

  const [posSettings, setPosSettings] = useState<PosSettings>(() => {
    const saved = localStorage.getItem('hazel_pos_settings');
    return saved ? JSON.parse(saved) : defaultPosSettings;
  });

  // Theme State (Classic Light / Dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('hazel_pos_theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  useEffect(() => {
    localStorage.setItem('hazel_pos_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // POS Slide Drawer State (Report & Settings)
  const [isPosDrawerOpen, setIsPosDrawerOpen] = useState<boolean>(false);
  const [posDrawerTab, setPosDrawerTab] = useState<'report' | 'settings'>('report');

  // Full Screen Cart Modal State (Triggered by floating button with noti badge)
  const [isCartModalOpen, setIsCartModalOpen] = useState<boolean>(false);

  // Active Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);
  const [heldOrders, setHeldOrders] = useState<{ id: string; cart: CartItem[]; timestamp: Date; name: string }[]>([]);

  // Modals State
  const [lineConfigItem, setLineConfigItem] = useState<CartItem | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [activeReceipt, setActiveReceipt] = useState<SaleInvoice | null>(null);
  const [adjustmentProduct, setAdjustmentProduct] = useState<Product | null>(null);
  const [productFormTarget, setProductFormTarget] = useState<Product | null | 'new'>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('hazel_pos_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('hazel_pos_customers', JSON.stringify(customerAccounts));
  }, [customerAccounts]);

  useEffect(() => {
    localStorage.setItem('hazel_pos_adj_logs', JSON.stringify(adjustmentLogs));
  }, [adjustmentLogs]);

  useEffect(() => {
    localStorage.setItem('hazel_pos_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('hazel_pos_shift', JSON.stringify(currentShift));
  }, [currentShift]);

  useEffect(() => {
    localStorage.setItem('hazel_pos_settings', JSON.stringify(posSettings));
  }, [posSettings]);

  const handleSaveSettings = (newSettings: PosSettings) => {
    setPosSettings(newSettings);
    setSoundEnabled(newSettings.scannerBeep);
  };

  const handleResetAllData = () => {
    setProducts(initialProducts);
    setCustomerAccounts(initialCustomerAccounts);
    setAdjustmentLogs(initialAdjustmentLogs);
    setInvoices(initialInvoices);
    setCurrentShift(initialShift);
    setPosSettings(defaultPosSettings);
    localStorage.clear();
  };

  // Derived values
  const lowStockCount = products.filter((p) => p.baseStockQty <= p.minStockAlertLimit).length;
  const totalCustomerDebt = customerAccounts.reduce((sum, c) => sum + c.totalDebt, 0);

  // Cart Calculations
  const cartSubtotal = cart.reduce((sum, item) => {
    if (item.isFoc) return sum;
    const additionalPrice = item.selectedVariant?.additionalPrice || 0;
    const rate = item.unitPrice + additionalPrice;
    const gross = item.quantity * rate;
    const dis = gross * (item.lineDiscountPercent / 100);
    const taxable = gross - dis;
    const tax = taxable * (item.lineTaxPercent / 100);
    return sum + (taxable + tax);
  }, 0);

  const cartGrandTotal = Math.max(0, cartSubtotal - globalDiscount);

  // Cart Actions
  const handleAddToCart = (product: Product, selectedVariant?: ProductVariant) => {
    const variantId = selectedVariant?.id;
    const defaultBatch = product.batches && product.batches.length > 0 ? product.batches[0] : undefined;
    const existingIdx = cart.findIndex(
      (i) => i.product.id === product.id && i.selectedVariant?.id === variantId && !i.isFoc
    );

    if (existingIdx >= 0) {
      const updated = [...cart];
      updated[existingIdx].quantity += 1;
      setCart(updated);
    } else {
      const newItem: CartItem = {
        id: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        product,
        selectedVariant,
        selectedUom: product.baseUom,
        selectedBatch: defaultBatch,
        quantity: 1,
        unitPrice: product.baseUnitPrice,
        lineDiscountPercent: 0,
        lineTaxPercent: 0,
        isFoc: false
      };
      setCart([...cart, newItem]);
    }
  };

  const handleUpdateCartBatch = (index: number, batch: StockBatch) => {
    const updated = [...cart];
    updated[index].selectedBatch = batch;
    setCart(updated);
  };

  const handleScanBarcode = (query: string) => {
    const q = query.toLowerCase().trim();
    const foundProduct = products.find(
      (p) =>
        p.barcode === q ||
        p.code.toLowerCase() === q ||
        p.name.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase() === q)
    );

    if (foundProduct) {
      // Find specific variant if matched sku
      const matchedVariant = foundProduct.variants.find((v) => v.sku.toLowerCase() === q);
      handleAddToCart(foundProduct, matchedVariant);
    } else {
      if (soundEnabled) sound.playError();
      alert(`No product found matching code or barcode "${query}".`);
    }
  };

  const handleUpdateCartQuantity = (index: number, delta: number) => {
    const updated = [...cart];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      handleRemoveCartItem(index);
    } else {
      updated[index].quantity = newQty;
      setCart(updated);
    }
  };

  const handleSetCartQuantity = (index: number, qty: number) => {
    const updated = [...cart];
    updated[index].quantity = Math.max(1, qty);
    setCart(updated);
  };

  const handleUpdateCartUom = (index: number, newUom: UnitOfMeasure) => {
    const updated = [...cart];
    const item = updated[index];
    item.selectedUom = newUom;
    // Calculate converted unit price: baseUnitPrice * (conversionFactor / base conversionFactor)
    item.unitPrice = item.product.baseUnitPrice * newUom.conversionFactor;
    setCart(updated);
  };

  const handleUpdateLineDiscountPercent = (index: number, discountPercent: number) => {
    const updated = [...cart];
    updated[index].lineDiscountPercent = Math.max(0, Math.min(100, discountPercent));
    setCart(updated);
  };

  const handleToggleLineFoc = (index: number) => {
    if (soundEnabled) sound.playClick();
    const updated = [...cart];
    updated[index].isFoc = !updated[index].isFoc;
    setCart(updated);
  };

  const handleRemoveCartItem = (index: number) => {
    if (soundEnabled) sound.playClick();
    setCart(cart.filter((_, i) => i !== index));
  };

  const handleSaveLineConfig = (updatedItem: CartItem) => {
    const updated = cart.map((i) => (i.id === updatedItem.id ? updatedItem : i));
    setCart(updated);
  };

  const handleClearCart = () => {
    setCart([]);
    setGlobalDiscount(0);
  };

  const handleHoldCart = () => {
    if (cart.length === 0) return;
    const newHeld = {
      id: `held_${Date.now()}`,
      cart: [...cart],
      timestamp: new Date(),
      name: `Order #${heldOrders.length + 1} (${cart.length} items)`
    };
    setHeldOrders([...heldOrders, newHeld]);
    setCart([]);
    setGlobalDiscount(0);
  };

  const handleRecallHeldCart = (id: string) => {
    const target = heldOrders.find((h) => h.id === id);
    if (target) {
      setCart(target.cart);
      setHeldOrders(heldOrders.filter((h) => h.id !== id));
    }
  };

  // Complete Sale
  const handleCompleteSale = (
    paymentType: PaymentType,
    paymentReference: string,
    customerCreditId?: string,
    amountReceived?: number,
    changeGiven?: number
  ) => {
    const customer = customerAccounts.find((c) => c.id === customerCreditId);

    // 1. Deduct Inventory stock in base units
    const updatedProducts = products.map((prod) => {
      const itemsOfThisProd = cart.filter((i) => i.product.id === prod.id);
      if (itemsOfThisProd.length === 0) return prod;

      const totalBaseQtyDeducted = itemsOfThisProd.reduce((sum, it) => {
        return sum + it.quantity * it.selectedUom.conversionFactor;
      }, 0);

      return {
        ...prod,
        baseStockQty: Math.max(0, prod.baseStockQty - totalBaseQtyDeducted)
      };
    });

    setProducts(updatedProducts);

    // 2. Generate Sale Invoice
    const invoiceNum = `INV-${new Date().getFullYear()}-${String(invoices.length + 101).padStart(4, '0')}`;
    const newInvoice: SaleInvoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: invoiceNum,
      timestamp: new Date().toISOString(),
      cashierName: currentShift.cashierName,
      items: cart.map((it) => {
        const additionalPrice = it.selectedVariant?.additionalPrice || 0;
        const lineTotal = it.isFoc
          ? 0
          : (it.unitPrice + additionalPrice) * it.quantity * (1 - it.lineDiscountPercent / 100);
        return {
          productId: it.product.id,
          productName: it.product.name,
          variantName: it.selectedVariant?.name,
          uomName: it.selectedUom.name,
          conversionFactor: it.selectedUom.conversionFactor,
          quantity: it.quantity,
          baseQuantity: it.quantity * it.selectedUom.conversionFactor,
          unitPrice: it.unitPrice,
          lineDiscountPercent: it.lineDiscountPercent,
          lineTaxPercent: it.lineTaxPercent,
          isFoc: it.isFoc,
          lineTotal
        };
      }),
      subtotal: cartSubtotal,
      globalDiscount,
      taxTotal: 0,
      grandTotal: cartGrandTotal,
      paymentType,
      paymentReference,
      customerCreditId,
      customerName: customer?.customerName,
      amountReceived,
      changeGiven,
      status: 'completed'
    };

    setInvoices([newInvoice, ...invoices]);

    // 3. Update Shift Session
    const updatedShift: ShiftSession = {
      ...currentShift,
      totalSalesCollected: currentShift.totalSalesCollected + cartGrandTotal,
      salesByPaymentMethod: {
        ...currentShift.salesByPaymentMethod,
        [paymentType]: (currentShift.salesByPaymentMethod[paymentType] || 0) + cartGrandTotal
      }
    };
    setCurrentShift(updatedShift);

    // 4. Update Customer Credit Account (if paid on credit)
    if (paymentType === PaymentType.credit && customer) {
      const updatedCustomers = customerAccounts.map((c) => {
        if (c.id === customer.id) {
          const newDebt = c.totalDebt + cartGrandTotal;
          const newTx = {
            id: `tx_${Date.now()}`,
            date: new Date().toISOString(),
            type: 'charge' as const,
            amount: cartGrandTotal,
            reference: `${invoiceNum} (${cart.length} items)`,
            balanceAfter: newDebt
          };
          return {
            ...c,
            totalDebt: newDebt,
            transactions: [newTx, ...(c.transactions || [])]
          };
        }
        return c;
      });
      setCustomerAccounts(updatedCustomers);
    }

    // 5. Clean up & Launch Receipt Modal
    setIsCheckoutOpen(false);
    setCart([]);
    setGlobalDiscount(0);
    setActiveReceipt(newInvoice);
  };

  // Void Invoice
  const handleVoidInvoice = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'voided') return;

    // Restore stock
    const updatedProducts = products.map((prod) => {
      const matchingItems = inv.items.filter((it) => it.productId === prod.id);
      if (matchingItems.length === 0) return prod;
      const totalBaseToRestore = matchingItems.reduce((sum, it) => sum + it.baseQuantity, 0);
      return {
        ...prod,
        baseStockQty: prod.baseStockQty + totalBaseToRestore
      };
    });

    setProducts(updatedProducts);

    // Mark invoice voided
    setInvoices(
      invoices.map((i) => (i.id === invoiceId ? { ...i, status: 'voided' } : i))
    );
  };

  // Stock Adjustment Confirmation
  const handleConfirmStockAdjustment = (log: StockAdjustmentLog, updatedProduct: Product) => {
    setAdjustmentLogs([log, ...adjustmentLogs]);
    setProducts(products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)));
  };

  // Product Save / Edit
  const handleSaveProduct = (savedProd: Product) => {
    const exists = products.some((p) => p.id === savedProd.id);
    if (exists) {
      setProducts(products.map((p) => (p.id === savedProd.id ? savedProd : p)));
    } else {
      setProducts([savedProd, ...products]);
    }
  };

  // Cash In/Out in Shift
  const handleAddCashTransaction = (tx: CashTransaction) => {
    setCurrentShift({
      ...currentShift,
      cashTransactions: [tx, ...currentShift.cashTransactions]
    });
  };

  // Close Shift
  const handleCloseShift = (closingCash: number, notes: string) => {
    setCurrentShift({
      ...currentShift,
      isClosed: true,
      closingCash,
      endTime: new Date().toISOString(),
      notes
    });
  };

  // Start New Shift
  const handleStartNewShift = (cashierName: string, openingFloat: number) => {
    const newS: ShiftSession = {
      id: `shift_${Date.now()}`,
      cashierName,
      startTime: new Date().toISOString(),
      openingCash: openingFloat,
      totalSalesCollected: 0,
      salesByPaymentMethod: {
        [PaymentType.cash]: 0,
        [PaymentType.kpay]: 0,
        [PaymentType.wave]: 0,
        [PaymentType.kbzDirect]: 0,
        [PaymentType.credit]: 0
      },
      cashTransactions: [
        {
          id: `ctx_${Date.now()}`,
          type: 'cash_in',
          amount: openingFloat,
          reason: 'Initial float balance',
          timestamp: new Date().toISOString(),
          cashier: cashierName
        }
      ],
      isClosed: false
    };
    setCurrentShift(newS);
  };

  // Customer Payment Settlement
  const handleRecordCustomerPayment = (
    customerId: string,
    amount: number,
    paymentType: PaymentType,
    reference: string
  ) => {
    const updatedCustomers = customerAccounts.map((c) => {
      if (c.id === customerId) {
        const newDebt = Math.max(0, c.totalDebt - amount);
        const newTx = {
          id: `tx_${Date.now()}`,
          date: new Date().toISOString(),
          type: 'payment' as const,
          amount,
          reference: `${reference} (${paymentType.toUpperCase()})`,
          balanceAfter: newDebt
        };
        return {
          ...c,
          totalDebt: newDebt,
          transactions: [newTx, ...(c.transactions || [])]
        };
      }
      return c;
    });

    setCustomerAccounts(updatedCustomers);

    // Also register in shift if cash/kpay/wave
    if (!currentShift.isClosed) {
      setCurrentShift({
        ...currentShift,
        totalSalesCollected: currentShift.totalSalesCollected + amount,
        salesByPaymentMethod: {
          ...currentShift.salesByPaymentMethod,
          [paymentType]: (currentShift.salesByPaymentMethod[paymentType] || 0) + amount
        }
      });
    }
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans antialiased transition-colors ${
      theme === 'light' ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-100'
    }`}>
      {/* 1. Sidebar Navigation (Collapsible with 7 modules) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        cartCount={cart.length}
        lowStockCount={lowStockCount}
        totalCustomerDebt={totalCustomerDebt}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        cashierName={currentShift.cashierName}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        theme={theme}
      />

      {/* 2. Main Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <Header
          onScanBarcode={handleScanBarcode}
          shiftSales={currentShift.totalSalesCollected}
          lowStockCount={lowStockCount}
          onResetCart={handleClearCart}
          soundEnabled={soundEnabled}
          onNavigateToStock={() => setActiveTab(1)}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isSidebarCollapsed={isSidebarCollapsed}
          cartCount={cart.length}
          cartTotal={cartGrandTotal}
          onOpenCart={() => setIsCartModalOpen(true)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* View Switcher Container */}
        <main className="flex-1 flex overflow-hidden relative">
          {/* Tab 0: POS Terminal (Full Screen View + Floating Cart Trigger) */}
          {activeTab === 0 && (
            <div className="flex-1 flex h-full overflow-hidden relative">
              <PosTerminalView
                products={products}
                onAddToCart={handleAddToCart}
                soundEnabled={soundEnabled}
                cartCount={cart.length}
                cartTotal={cartGrandTotal}
                onOpenCart={() => setIsCartModalOpen(true)}
                theme={theme}
                onOpenDrawer={(tab) => {
                  setPosDrawerTab(tab);
                  setIsPosDrawerOpen(true);
                }}
              />
            </div>
          )}

          {/* Tab 1: Inventory Control & Stock Matrix */}
          {activeTab === 1 && (
            <InventoryControlView
              products={products}
              adjustmentLogs={adjustmentLogs}
              onOpenAdjustmentModal={(p) => setAdjustmentProduct(p)}
              onOpenProductFormModal={(p) => setProductFormTarget(p || 'new')}
              currentRole={currentRole}
              soundEnabled={soundEnabled}
            />
          )}

          {/* Tab 2: Shift & Cash Drawer */}
          {activeTab === 2 && (
            <ShiftManagementView
              currentShift={currentShift}
              onAddCashTransaction={handleAddCashTransaction}
              onCloseShift={handleCloseShift}
              onStartNewShift={handleStartNewShift}
              soundEnabled={soundEnabled}
            />
          )}

          {/* Tab 3: Debt / Customer Credit */}
          {activeTab === 3 && (
            <CreditDebtView
              customers={customerAccounts}
              onAddCustomer={(newC) => setCustomerAccounts([...customerAccounts, newC])}
              onRecordPayment={handleRecordCustomerPayment}
              soundEnabled={soundEnabled}
            />
          )}

          {/* Tab 4: Sales Invoices History */}
          {activeTab === 4 && (
            <SalesHistoryView
              invoices={invoices}
              onViewReceipt={(inv) => setActiveReceipt(inv)}
              onVoidInvoice={handleVoidInvoice}
              currentRole={currentRole}
              soundEnabled={soundEnabled}
            />
          )}

          {/* Tab 5: Sales Reports & Analytics Dashboard */}
          {activeTab === 5 && (
            <ReportsView
              invoices={invoices}
              products={products}
              currentShift={currentShift}
              soundEnabled={soundEnabled}
            />
          )}

          {/* Tab 6: POS & Thermal Printer Settings */}
          {activeTab === 6 && (
            <SettingsView
              settings={posSettings}
              onSaveSettings={handleSaveSettings}
              onResetData={handleResetAllData}
              soundEnabled={soundEnabled}
              setSoundEnabled={setSoundEnabled}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      {/* Modal 0: Full Screen Popup Cart Order Modal */}
      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onSetQuantity={handleSetCartQuantity}
        onUpdateUom={handleUpdateCartUom}
        onUpdateBatch={handleUpdateCartBatch}
        onUpdateLineDiscountPercent={handleUpdateLineDiscountPercent}
        onToggleLineFoc={handleToggleLineFoc}
        onRemoveItem={handleRemoveCartItem}
        onOpenLineConfig={(item) => setLineConfigItem(item)}
        onClearCart={handleClearCart}
        globalDiscount={globalDiscount}
        setGlobalDiscount={setGlobalDiscount}
        onProceedCheckout={() => {
          setIsCartModalOpen(false);
          setIsCheckoutOpen(true);
        }}
        heldOrders={heldOrders}
        onHoldCurrentCart={handleHoldCart}
        onRecallHeldCart={handleRecallHeldCart}
        soundEnabled={soundEnabled}
        theme={theme}
      />

      {/* Modal 1: Line Item Configuration */}
      {lineConfigItem && (
        <LineConfigModal
          item={lineConfigItem}
          isOpen={!!lineConfigItem}
          onClose={() => setLineConfigItem(null)}
          onSave={handleSaveLineConfig}
        />
      )}

      {/* Modal 2: Multi-Payment Checkout */}
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cartItems={cart}
          subtotal={cartSubtotal}
          globalDiscount={globalDiscount}
          grandTotal={cartGrandTotal}
          cashierName={currentShift.cashierName}
          customers={customerAccounts}
          soundEnabled={soundEnabled}
          onCompleteSale={handleCompleteSale}
        />
      )}

      {/* Modal 3: Thermal Receipt Preview */}
      {activeReceipt && (
        <ReceiptModal
          invoice={activeReceipt}
          isOpen={!!activeReceipt}
          onClose={() => setActiveReceipt(null)}
          onNewSale={handleClearCart}
          settings={posSettings}
        />
      )}

      {/* Modal 4: Stock Damage / Shortage Adjustment */}
      {adjustmentProduct && (
        <StockAdjustmentModal
          product={adjustmentProduct}
          isOpen={!!adjustmentProduct}
          onClose={() => setAdjustmentProduct(null)}
          cashierName={currentShift.cashierName}
          soundEnabled={soundEnabled}
          onConfirmAdjustment={handleConfirmStockAdjustment}
        />
      )}

      {/* Modal 5: Add / Edit Product */}
      {productFormTarget && (
        <ProductFormModal
          product={productFormTarget === 'new' ? null : productFormTarget}
          isOpen={!!productFormTarget}
          onClose={() => setProductFormTarget(null)}
          onSave={handleSaveProduct}
          theme={theme}
        />
      )}

      {/* Side Slide Popup Drawer (Report & Settings) */}
      <PosSideDrawer
        isOpen={isPosDrawerOpen}
        onClose={() => setIsPosDrawerOpen(false)}
        initialTab={posDrawerTab}
        products={products}
        invoices={invoices}
        currentShift={currentShift}
        settings={posSettings}
        onSaveSettings={handleSaveSettings}
        onResetData={handleResetAllData}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
      />
    </div>
  );
}

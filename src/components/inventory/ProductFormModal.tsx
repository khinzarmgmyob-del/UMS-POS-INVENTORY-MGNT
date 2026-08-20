import React, { useState } from 'react';
import { X, Plus, Trash2, Check, PackagePlus, Layers, Calendar, Tag } from 'lucide-react';
import { Product, UnitOfMeasure, ProductVariant, StockBatch } from '../../types';

interface ProductFormModalProps {
  product: Product | null; // null for creating new product
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  theme?: 'light' | 'dark';
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
  theme = 'light'
}) => {
  if (!isOpen) return null;
  const isLight = theme === 'light';

  const [code, setCode] = useState(product?.code || `SKU-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(product?.category || 'Beverage');
  const [baseUomName, setBaseUomName] = useState(product?.baseUom.name || 'Box');
  const [baseUnitPrice, setBaseUnitPrice] = useState(product?.baseUnitPrice || 25000);
  const [costPrice, setCostPrice] = useState(product?.costPrice || 20000);
  const [baseStockQty, setBaseStockQty] = useState(product?.baseStockQty || 20);
  const [minStockAlertLimit, setMinStockAlertLimit] = useState(product?.minStockAlertLimit || 5);
  const [barcode, setBarcode] = useState(product?.barcode || `88500${Math.floor(10000000 + Math.random() * 90000000)}`);
  
  // Available UOMs
  const [availableUoms, setAvailableUoms] = useState<UnitOfMeasure[]>(
    product?.availableUoms || [
      { id: 'u_base', name: 'Box', conversionFactor: 1.0 },
      { id: 'u_pack', name: 'Pack (6s)', conversionFactor: 6.0 },
      { id: 'u_pcs', name: 'Bottle (1s)', conversionFactor: 24.0 },
    ]
  );

  // Variants
  const [variants, setVariants] = useState<ProductVariant[]>(product?.variants || []);
  const [newVarName, setNewVarName] = useState('');
  const [newVarPrice, setNewVarPrice] = useState(0);

  // New UOM inputs
  const [newUomName, setNewUomName] = useState('');
  const [newUomFactor, setNewUomFactor] = useState(1.0);

  // Multi-Batches with Custom Expiry Date (User requested feature!)
  const [batches, setBatches] = useState<StockBatch[]>(
    product?.batches && product.batches.length > 0 
      ? product.batches 
      : [
          {
            batchNumber: `BT-2026-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
            expiryDate: '2026-10-15',
            baseQuantity: product?.baseStockQty ? Math.floor(product.baseStockQty / 2) : 10
          },
          {
            batchNumber: `BT-2027-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
            expiryDate: '2027-08-20',
            baseQuantity: product?.baseStockQty ? Math.ceil(product.baseStockQty / 2) : 10
          }
        ]
  );

  const [newBatchNo, setNewBatchNo] = useState('');
  const [newBatchExp, setNewBatchExp] = useState('2027-12-31');
  const [newBatchQty, setNewBatchQty] = useState(10);

  const handleAddBatch = () => {
    if (!newBatchNo.trim()) return;
    setBatches([
      ...batches,
      {
        batchNumber: newBatchNo.trim().toUpperCase(),
        expiryDate: newBatchExp,
        baseQuantity: Number(newBatchQty) || 1
      }
    ]);
    setNewBatchNo('');
    setNewBatchExp('2027-12-31');
    setNewBatchQty(10);
  };

  const handleRemoveBatch = (index: number) => {
    if (batches.length <= 1) return;
    setBatches(batches.filter((_, i) => i !== index));
  };

  const handleAddUom = () => {
    if (!newUomName.trim() || newUomFactor <= 0) return;
    setAvailableUoms([
      ...availableUoms,
      {
        id: `u_${Date.now()}`,
        name: newUomName.trim(),
        conversionFactor: newUomFactor
      }
    ]);
    setNewUomName('');
    setNewUomFactor(1.0);
  };

  const handleRemoveUom = (idx: number) => {
    if (availableUoms.length <= 1) return;
    setAvailableUoms(availableUoms.filter((_, i) => i !== idx));
  };

  const handleAddVariant = () => {
    if (!newVarName.trim()) return;
    setVariants([
      ...variants,
      {
        id: `var_${Date.now()}`,
        name: newVarName.trim(),
        sku: `${code}-${newVarName.substring(0, 3).toUpperCase()}`,
        additionalPrice: newVarPrice
      }
    ]);
    setNewVarName('');
    setNewVarPrice(0);
  };

  const handleRemoveVariant = (idx: number) => {
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const baseUom: UnitOfMeasure = availableUoms[0] || {
      id: 'u_base',
      name: baseUomName,
      conversionFactor: 1.0
    };

    // Calculate total stock from batches if batches exist
    const totalBatchQty = batches.reduce((sum, b) => sum + (b.baseQuantity || 0), 0);
    const calculatedBaseStock = totalBatchQty > 0 ? totalBatchQty : Number(baseStockQty);

    const newOrUpdatedProduct: Product = {
      id: product?.id || `prod_${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      category: category.trim(),
      baseUom,
      availableUoms,
      variants,
      baseUnitPrice: Number(baseUnitPrice),
      costPrice: Number(costPrice),
      baseStockQty: calculatedBaseStock,
      minStockAlertLimit: Number(minStockAlertLimit),
      barcode: barcode.trim(),
      batches: batches
    };

    onSave(newOrUpdatedProduct);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div 
        id="product-form-modal-card"
        className={`w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border ${
          isLight 
            ? 'bg-white border-slate-200 text-slate-800' 
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-600/20 text-emerald-400'
            }`}>
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {product ? 'Edit Product & Stock Batches' : 'Register New Product & Stock'}
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                သတ်မှတ်ကုန်ပစ္စည်း၊ အသုတ် (Batches) နှင့် Expired Date စိတ်ကြိုက်ထည့်သွင်းပါ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition ${
              isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Row 1: Code, Name, Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>SKU / Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Product Title (ပစ္စည်းအမည်)</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Brand's Essence of Chicken 42ml"
                required
                className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Row 2: Category, Barcode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              >
                <option value="Beverage">Beverage</option>
                <option value="Cosmetics">Cosmetics</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Snacks & Bakery">Snacks & Bakery</option>
                <option value="General Retail">General Retail</option>
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>EAN / Barcode</label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Row 3: Pricing & Initial Stock */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Base Price (Ks)</label>
              <input
                type="number"
                min="0"
                step="500"
                value={baseUnitPrice}
                onChange={(e) => setBaseUnitPrice(parseFloat(e.target.value) || 0)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold focus:outline-none border font-mono ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-emerald-800 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Cost Price (Ks)</label>
              <input
                type="number"
                min="0"
                step="500"
                value={costPrice}
                onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none border font-mono ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-700 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-slate-300 focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Total Stock Qty</label>
              <input
                type="number"
                min="0"
                step="1"
                value={baseStockQty}
                onChange={(e) => setBaseStockQty(parseFloat(e.target.value) || 0)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold focus:outline-none border font-mono ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Min Alert Limit</label>
              <input
                type="number"
                min="1"
                value={minStockAlertLimit}
                onChange={(e) => setMinStockAlertLimit(parseFloat(e.target.value) || 1)}
                className={`w-full px-3 py-2 rounded-xl text-xs text-red-600 focus:outline-none border font-mono ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 focus:ring-1 focus:ring-emerald-500' 
                    : 'bg-slate-950 border-slate-700 focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Custom Stock Batches & Expired Date Section (Explicit User Request) */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold flex items-center gap-1.5 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                <Calendar className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                Stock Batches & Custom Expired Dates (အသုတ်နှင့် သက်တမ်းကုန်ရက်များ)
              </span>
              <span className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {batches.length} Batch(es) Configured
              </span>
            </div>

            {/* Existing Batches List */}
            <div className="space-y-1.5">
              {batches.map((b, idx) => (
                <div 
                  key={b.batchNumber || idx} 
                  className={`flex items-center justify-between text-xs p-2.5 rounded-xl border ${
                    isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">{b.batchNumber}</span>
                    <span className={`text-[11px] font-mono ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      Expired: <strong className={isLight ? 'text-slate-800' : 'text-white'}>{b.expiryDate}</strong>
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded-md font-bold ${
                      isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-950 text-slate-300'
                    }`}>
                      Qty: {b.baseQuantity} Units
                    </span>
                  </div>
                  {batches.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBatch(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Custom Batch & Expired Date */}
            <div className={`p-3 rounded-xl border space-y-2 ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
            }`}>
              <span className={`text-[11px] font-bold block ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                + Add Another Custom Batch (အသုတ်အသစ်နှင့် Expired ထည့်ရန်):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Batch # (e.g. BT-2026-X)"
                  value={newBatchNo}
                  onChange={(e) => setNewBatchNo(e.target.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                      : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                  }`}
                />
                <input
                  type="date"
                  value={newBatchExp}
                  onChange={(e) => setNewBatchExp(e.target.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                      : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                  }`}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Qty"
                    min="1"
                    value={newBatchQty}
                    onChange={(e) => setNewBatchQty(parseFloat(e.target.value) || 1)}
                    className={`w-20 px-3 py-1.5 rounded-lg text-xs border focus:outline-none font-mono ${
                      isLight 
                        ? 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-1 focus:ring-emerald-500' 
                        : 'bg-slate-950 border-slate-700 text-white focus:ring-1 focus:ring-emerald-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleAddBatch}
                    className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Batch
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Unit of Measures (UOMs) Config */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold flex items-center gap-1.5 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                <Layers className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                Units of Measure (UOMs) & Conversion Factors
              </span>
              <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Base Unit = Factor 1.0</span>
            </div>

            <div className="space-y-1.5">
              {availableUoms.map((u, idx) => (
                <div 
                  key={u.id || idx} 
                  className={`flex items-center gap-2 text-xs p-2 rounded-lg border ${
                    isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <span className={`font-semibold w-1/3 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {u.name} {idx === 0 ? '(Base)' : ''}
                  </span>
                  <span className={`text-[11px] flex-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    1 {availableUoms[0]?.name || 'Base'} = {u.conversionFactor} {u.name}
                  </span>
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveUom(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add UOM */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Unit Name (e.g. Pack, Bottle)"
                value={newUomName}
                onChange={(e) => setNewUomName(e.target.value)}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${
                  isLight 
                    ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400' 
                    : 'bg-slate-900 border-slate-700 text-white placeholder-slate-500'
                }`}
              />
              <input
                type="number"
                placeholder="Factor"
                min="0.1"
                step="0.5"
                value={newUomFactor}
                onChange={(e) => setNewUomFactor(parseFloat(e.target.value) || 1)}
                className={`w-24 px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
              <button
                type="button"
                onClick={handleAddUom}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add UOM
              </button>
            </div>
          </div>

          {/* Product Variants Config */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
          }`}>
            <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
              Product Variants (အရွယ်အစား/အရောင် စိတ်ကြိုက်ခွဲခြင်း)
            </span>

            {variants.length > 0 && (
              <div className="space-y-1.5">
                {variants.map((v, idx) => (
                  <div 
                    key={v.id || idx} 
                    className={`flex items-center justify-between text-xs p-2 rounded-lg border ${
                      isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>{v.name}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">+{v.additionalPrice} Ks</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Variant Name (e.g. 500ml Jumbo, Size L)"
                value={newVarName}
                onChange={(e) => setNewVarName(e.target.value)}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
              <input
                type="number"
                placeholder="Extra Price"
                min="0"
                step="500"
                value={newVarPrice}
                onChange={(e) => setNewVarPrice(parseFloat(e.target.value) || 0)}
                className={`w-28 px-3 py-1.5 rounded-lg text-xs border focus:outline-none font-mono ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
              <button
                type="button"
                onClick={handleAddVariant}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 border transition ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Variant
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-xl text-xs font-semibold transition border ${
                isLight 
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition"
            >
              <Check className="w-4 h-4" />
              Save Product & Batches
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

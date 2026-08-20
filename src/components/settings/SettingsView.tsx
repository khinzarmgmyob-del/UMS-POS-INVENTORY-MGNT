import React, { useState } from 'react';
import { 
  Settings, 
  Store, 
  Printer, 
  Volume2, 
  VolumeX, 
  Coins, 
  Download, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  Receipt, 
  ShieldCheck, 
  Sparkles, 
  Smartphone, 
  Building2, 
  Sliders
} from 'lucide-react';
import { PosSettings } from '../../types';
import { formatCurrency } from '../../utils/format';
import { sound } from '../../utils/audio';

interface SettingsViewProps {
  settings: PosSettings;
  onSaveSettings: (newSettings: PosSettings) => void;
  onResetData: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
  soundEnabled,
  setSoundEnabled
}) => {
  const [form, setForm] = useState<PosSettings>(settings);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  React.useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sound.playClick();
    onSaveSettings(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportData = () => {
    if (soundEnabled) sound.playClick();
    const backup = {
      exportDate: new Date().toISOString(),
      settings: form,
      appVersion: '1.0.0'
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hazel_pos_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="pos-settings-view" className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-950/40 p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-900/30 ring-1 ring-purple-400/30">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              POS ဆက်တင် (System & Hardware Configuration)
            </h1>
            <p className="text-xs text-slate-400">
              ဆိုင်အချက်အလက်၊ အပူပေးဘောက်ချာပရင်တာ၊ အသံနှင့် မြန်မာကျပ်ငွေ အမြန်ခလုတ်များ
            </p>
          </div>
        </div>

        {savedSuccess && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings Saved Successfully! (ဆက်တင်များသိမ်းဆည်းပြီးပါပြီ)</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section 1: Store & Branch Profile */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-md">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Store className="w-4 h-4 text-blue-400" />
              Store & Counter Profile (ဆိုင်နှင့် ကောင်တာ အချက်အလက်)
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Store / Company Name (ဆိုင်အမည်)
                </label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Branch / Terminal Name (ဘဏ်ခွဲ / ကောင်တာ အမည်)
                </label>
                <input
                  type="text"
                  value={form.branchName}
                  onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Phone Numbers (ဖုန်းနံပါတ်)
                  </label>
                  <input
                    type="text"
                    value={form.storePhone}
                    onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Tax ID / TIN (အခွန်နံပါတ်)
                  </label>
                  <input
                    type="text"
                    value={form.taxNumber}
                    onChange={(e) => setForm({ ...form, taxNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Store Address (လိပ်စာ)
                </label>
                <input
                  type="text"
                  value={form.storeAddress}
                  onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Thermal Receipt & Printing Setup */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-md">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Printer className="w-4 h-4 text-purple-400" />
              Thermal Receipt & Slip Format (အပူပေးဘောက်ချာ ပရင်တာ ဆက်တင်)
            </h3>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Paper Roll Size (စက္ကူအရွယ်အစား)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, receiptPaperSize: '80mm' })}
                    className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                      form.receiptPaperSize === '80mm'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <Receipt className="w-4 h-4" />
                    80mm Thermal (Standard Width)
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, receiptPaperSize: '58mm' })}
                    className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                      form.receiptPaperSize === '58mm'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <Receipt className="w-4 h-4" />
                    58mm Thermal (Compact Size)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="text-xs font-bold text-white block">Auto Print Receipt on Sale</span>
                  <span className="text-[11px] text-slate-400">ငွေရှင်းပြီးသည်နှင့် ဘောက်ချာ အလိုအလျောက်ပရင့်ထုတ်ရန်</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.autoPrintReceipt}
                  onChange={(e) => setForm({ ...form, autoPrintReceipt: e.target.checked })}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="text-xs font-bold text-white block">Show Barcode Graphic on Slip</span>
                  <span className="text-[11px] text-slate-400">ပြေစာအောက်ခြေတွင် ဘားကုဒ်ပုံ ထည့်သွင်းပြသရန်</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.showBarcodeOnReceipt}
                  onChange={(e) => setForm({ ...form, showBarcodeOnReceipt: e.target.checked })}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Receipt Header Note (ဘောက်ချာထိပ်စီး နှုတ်ခွန်းဆက်)
                </label>
                <input
                  type="text"
                  value={form.receiptHeaderNote}
                  onChange={(e) => setForm({ ...form, receiptHeaderNote: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Receipt Footer Note (ဘောက်ချာအောက်ခြေ မှတ်ချက်)
                </label>
                <input
                  type="text"
                  value={form.receiptFooterNote}
                  onChange={(e) => setForm({ ...form, receiptFooterNote: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Audio & Scanner Hardware */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-md">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              Audio Feedback & Scanner (အသံနှင့် စကင်နာ စနစ်)
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3">
                  {soundEnabled ? <Volume2 className="w-5 h-5 text-emerald-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
                  <div>
                    <span className="text-xs font-bold text-white block">System Sound Effects</span>
                    <span className="text-[11px] text-slate-400">စကင်ဖတ်သံ၊ ငွေရှင်းသံနှင့် ခလုတ်နှိပ်သံများ ဖွင့်/ပိတ်ရန်</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sound.playCashRegister()}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-lg text-xs font-bold border border-slate-700 transition"
                  >
                    Test Sound
                  </button>
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={(e) => setSoundEnabled(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Quick Cash Presets */}
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-200 block">
                  Quick Cash Buttons (မြန်မာကျပ်ငွေ အမြန်ခလုတ်များ):
                </label>
                <div className="flex flex-wrap gap-2">
                  {form.quickCashPresets.map((amt, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-amber-300 font-mono"
                    >
                      +{formatCurrency(amt)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Data Backup & Reset */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 shadow-md">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Download className="w-4 h-4 text-cyan-400" />
              Data Backup & Factory Reset (ဒေတာ သိမ်းဆည်းခြင်းနှင့် ပြန်လည်စတင်ခြင်း)
            </h3>

            <div className="space-y-3">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Export JSON Database Backup</span>
                  <span className="text-[11px] text-slate-400">အရောင်းမှတ်တမ်း၊ ကုန်ပစ္စည်းနှင့် ဆက်တင်များ Backup ယူရန်</span>
                </div>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
              </div>

              <div className="p-3.5 bg-red-950/20 rounded-xl border border-red-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-red-300 block">Reset Demo Sample Data</span>
                  <span className="text-[11px] text-slate-400">နမူနာ ကုန်ပစ္စည်းများနှင့် စာရင်းများကို မူလအခြေအနေသို့ ပြန်ထားရန်</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to reset all demo items, shifts, and settings to default?')) {
                      if (soundEnabled) sound.playClick();
                      onResetData();
                    }
                  }}
                  className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All Data
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="sticky bottom-4 bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-slate-800 shadow-2xl flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save All POS Settings (ဆက်တင်များ အားလုံး သိမ်းဆည်းရန်)</span>
          </button>
        </div>
      </form>
    </div>
  );
};

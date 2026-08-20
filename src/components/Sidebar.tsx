import React from 'react';
import { 
  ShoppingBag, 
  Package, 
  Clock, 
  Wallet, 
  ReceiptText, 
  BarChart3,
  Settings,
  ShieldCheck, 
  UserCheck, 
  Volume2, 
  VolumeX,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Role } from '../types';
import { formatCurrency } from '../utils/format';

interface SidebarProps {
  activeTab: number;
  setActiveTab: (tab: number) => void;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  cartCount: number;
  lowStockCount: number;
  totalCustomerDebt: number;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  cashierName: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  theme?: 'light' | 'dark';
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  setCurrentRole,
  cartCount,
  lowStockCount,
  totalCustomerDebt,
  soundEnabled,
  setSoundEnabled,
  cashierName,
  isCollapsed = false,
  onToggleCollapse,
  theme = 'light'
}) => {
  const isLight = theme === 'light';

  const navItems = [
    {
      id: 0,
      label: 'POS Terminal',
      sublabel: 'အရောင်းကောင်တာ',
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
      badgeColor: isLight ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-slate-950 font-bold'
    },
    {
      id: 1,
      label: 'Stock Control',
      sublabel: 'စတော့ထိန်းချုပ်မှု',
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
      badgeColor: isLight ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-red-500/20 text-red-400 border border-red-500/40'
    },
    {
      id: 2,
      label: 'Shift & Cashier',
      sublabel: 'အဆိုင်းနှင့် ငွေစာရင်း',
      icon: Clock,
      badge: 'Live',
      badgeColor: isLight ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
    },
    {
      id: 3,
      label: 'Debt / Credit',
      sublabel: 'အကြွေးစာရင်း',
      icon: Wallet,
      badge: totalCustomerDebt > 0 ? formatCurrency(totalCustomerDebt) : undefined,
      badgeColor: isLight ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
    },
    {
      id: 4,
      label: 'Sales Invoices',
      sublabel: 'အရောင်းဘောက်ချာများ',
      icon: ReceiptText,
    },
    {
      id: 5,
      label: 'Sales Reports',
      sublabel: 'အရောင်းအစီရင်ခံစာ',
      icon: BarChart3,
    },
    {
      id: 6,
      label: 'POS Settings',
      sublabel: 'POS ဆက်တင်',
      icon: Settings,
    }
  ];

  if (isCollapsed) {
    return (
      <aside 
        id="sidebar-navigation-collapsed"
        className={`w-16 border-r flex flex-col justify-between shrink-0 h-screen select-none transition-all duration-200 ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800/80'
        }`}
      >
        <div>
          {/* Collapsed Brand Icon & Expand Button */}
          <div className={`p-3 border-b flex flex-col items-center gap-2 ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/30 text-white">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand Navigation Menu (မနူးဖွင့်ရန်)"
                className={`p-1.5 rounded-lg transition ${
                  isLight ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Collapsed Nav Icon Buttons */}
          <nav className="p-2 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-compact-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  title={`${item.label} (${item.sublabel})`}
                  className={`w-full relative flex items-center justify-center p-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : isLight
                        ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.badge && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Collapsed Bottom Controls */}
        <div className={`p-2 border-t space-y-2 flex flex-col items-center ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Sounds' : 'Enable Sounds'}
            className={`p-2 rounded-lg transition ${
              isLight ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {soundEnabled ? <Volume2 className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside 
      id="sidebar-navigation"
      className={`w-64 border-r flex flex-col justify-between shrink-0 h-screen select-none transition-all duration-200 ${
        isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800/80'
      }`}
    >
      {/* Brand Header with Collapse Toggle */}
      <div>
        <div className={`p-4 border-b flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/30 text-white ring-1 ring-emerald-400/40">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`font-extrabold text-base tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>HAZEL</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">POS</span>
              </div>
              <p className={`text-[10px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Classic Suite</p>
            </div>
          </div>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse Sidebar (Menu သိမ်းဆည်းရန်)"
              className={`p-1.5 rounded-lg transition ${
                isLight ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1" id="sidebar-menu-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 text-left ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-bold'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : isLight ? 'text-slate-500' : 'text-slate-400'}`} />
                  <div>
                    <span className="block leading-tight">{item.label}</span>
                    <span className={`text-[10px] font-normal block leading-tight ${isActive ? 'text-emerald-100' : isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                      {item.sublabel}
                    </span>
                  </div>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: Cashier Info & Role Switcher */}
      <div className={`p-3 border-t space-y-2.5 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800/80'}`}>
        {/* Active Cashier Banner */}
        <div className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center gap-2 overflow-hidden">
            <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
              isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-800 border-slate-700 text-emerald-400'
            }`}>
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div className="truncate">
              <p className={`text-xs font-semibold truncate ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{cashierName}</p>
              <p className={`text-[9px] flex items-center gap-1 font-medium ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Shift Active
              </p>
            </div>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Sounds' : 'Enable Sounds'}
            className={`p-1.5 rounded-lg transition ${
              isLight ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {soundEnabled ? <Volume2 className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>

        {/* Role Switcher */}
        <div 
          id="role-switch-container"
          className={`p-2 rounded-xl border flex items-center justify-between ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800/80'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className={`w-4 h-4 ${currentRole === Role.admin ? 'text-amber-500' : isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                {currentRole}
              </span>
              <span className={`text-[9px] block leading-tight ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {currentRole === Role.admin ? 'Full Super Access' : 'POS & Cashier'}
              </span>
            </div>
          </div>
          <button
            id="toggle-role-btn"
            onClick={() => setCurrentRole(currentRole === Role.admin ? Role.cashier : Role.admin)}
            className={`px-2 py-0.5 text-[11px] font-bold rounded-lg transition-colors border ${
              currentRole === Role.admin
                ? isLight 
                  ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200' 
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : isLight 
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200' 
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            Switch
          </button>
        </div>
      </div>
    </aside>
  );
};



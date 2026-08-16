import React from 'react';
import { 
  Building2, 
  ShieldCheck, 
  ShoppingCart, 
  Sparkles, 
  HelpCircle, 
  Calculator, 
  FileCheck2, 
  AlertTriangle,
  LayoutDashboard,
  Layers,
  ClipboardList,
  FolderKanban,
  FolderLock,
  Compass,
  MapPin,
  BookOpen,
  X,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  LogIn,
  LogOut,
  User,
  Scale,
  TrendingUp,
  Bell,
  Users
} from 'lucide-react';
import { Establishment, UserRole, UserAccount, AuthMode } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeEstablishment: Establishment;
  establishments: Establishment[];
  onSelectEstablishment: (est: Establishment) => void;
  cartItemsCount: number;
  onOpenCart: () => void;
  onOpenAI: () => void;
  onOpenGoalSelector: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  urgentAlertsCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  currentUser?: UserAccount | null;
  onGoToLanding?: () => void;
  onOpenAuth?: (mode: AuthMode) => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  setCurrentRole,
  activeEstablishment,
  establishments,
  onSelectEstablishment,
  cartItemsCount,
  onOpenCart,
  onOpenAI,
  onOpenGoalSelector,
  activeTab,
  setActiveTab,
  urgentAlertsCount,
  isOpenMobile,
  onCloseMobile,
  currentUser,
  onGoToLanding,
  onOpenAuth,
  onLogout,
}) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'لوحة التحكم الرئيسية',
      icon: LayoutDashboard,
      badge: null,
      description: 'نظرة عامة وملخص الإجراءات'
    },
    {
      id: 'proactive_alerts',
      label: 'التنبيه الذكي بالاستباق',
      icon: Bell,
      badge: '60/30/7 يوم',
      badgeColor: 'bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold',
      description: 'إنذارات الانتهاء المبكرة للوثائق والتراخيص'
    },
    {
      id: 'risk_center',
      label: 'مؤشر المخاطر والامتثال',
      icon: AlertTriangle,
      badge: urgentAlertsCount > 0 ? urgentAlertsCount : null,
      badgeColor: 'bg-rose-500 text-white',
      description: 'الرصد الوقائي والمخالفات'
    },
    {
      id: 'sector_benchmark',
      label: 'مقارنة متوسط القطاع',
      icon: Scale,
      badge: 'معياري',
      badgeColor: 'bg-purple-100 text-purple-800 font-semibold',
      description: 'مقارنة الامتثال بنفس النشاط والمدينة'
    },
    {
      id: 'geo_map',
      label: 'الخريطة الجغرافية للمخاطر',
      icon: Compass,
      badge: 'خريطة',
      badgeColor: 'bg-teal-100 text-teal-800 font-semibold',
      description: 'رصد الفروع ونطاقات التفتيش'
    },
    {
      id: 'licenses',
      label: 'مراقبة التراخيص',
      icon: Clock,
      badge: null,
      description: 'تنبيهات الانتهاء والتجديد'
    },
    {
      id: 'company_documents',
      label: 'محفظة مستندات الشركة',
      icon: FolderLock,
      badge: 'حافظة',
      badgeColor: 'bg-indigo-100 text-indigo-800 font-semibold',
      description: 'أرشيف وحافظة الأوراق والتراخيص'
    },
    {
      id: 'fees_planning',
      label: 'التخطيط المالي والرسوم المتراكمة',
      icon: TrendingUp,
      badge: 'تنبؤي',
      badgeColor: 'bg-emerald-100 text-emerald-800 font-semibold',
      description: 'منحنى الرسوم الحكومية التقديرية المتراكمة'
    },
    {
      id: 'calculator',
      label: 'حاسبة الرسوم التقديرية',
      icon: Calculator,
      badge: 'جديد',
      badgeColor: 'bg-emerald-100 text-emerald-800 font-semibold',
      description: 'احتساب الرسوم البلدية والتراخيص'
    },
    {
      id: 'services',
      label: 'دليل الخدمات والمعاملات',
      icon: Layers,
      badge: null,
      description: 'إصدار وتعديل التراخيص'
    },
    {
      id: 'orders',
      label: 'متابعة الطلبات',
      icon: ClipboardList,
      badge: null,
      description: 'المعاملات الجارية وعروض الأسعار'
    },
    {
      id: 'team_permissions',
      label: 'إدارة الفريق والصلاحيات',
      icon: Users,
      badge: 'جديد',
      badgeColor: 'bg-indigo-100 text-indigo-800 font-semibold',
      description: 'أدوار الموظفين وسجل التدقيق والنشاط'
    },
    {
      id: 'profile',
      label: 'الملف الرقمي الموحد',
      icon: FolderKanban,
      badge: null,
      description: 'المستندات، الفروع، والسجلات'
    },
    {
      id: 'rules',
      label: 'سجل القواعد والاشتراطات',
      icon: BookOpen,
      badge: null,
      description: 'الأنظمة واللوائح الحكومية'
    },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    if (isOpenMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 right-0 z-50 w-72 bg-white border-l border-slate-200/90 shadow-xl lg:shadow-none flex flex-col transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header / Brand Logo */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-gradient-to-b from-slate-50/80 to-white">
          <button 
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 text-right focus:outline-none group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-md shadow-emerald-900/15 group-hover:scale-105 transition-transform shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg text-slate-900 tracking-tight font-['Cairo']">
                  سبّـاق
                </span>
                <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
                  الامتثال
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 block -mt-0.5">
                المنصة الوطنية لإدارة التراخيص
              </span>
            </div>
          </button>

          {/* Close button on mobile */}
          <button 
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Establishment Selector & Context Card */}
        <div className="p-3 border-b border-slate-100 bg-slate-50/60">
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                المنشأة الحالية:
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                نشط
              </span>
            </div>
            
            <div className="relative">
              <select
                value={activeEstablishment.id}
                onChange={(e) => {
                  const found = establishments.find(es => es.id === e.target.value);
                  if (found) onSelectEstablishment(found);
                }}
                className="w-full bg-slate-50 hover:bg-slate-100/80 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-1.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer truncate"
              >
                {establishments.map(est => (
                  <option key={est.id} value={est.id}>
                    {est.name} ({est.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 px-0.5">
              <span>س.ت: {activeEstablishment.crNumber}</span>
              <span>{activeEstablishment.city}</span>
            </div>
          </div>

          {/* Role Toggle */}
          <div className="mt-2.5 flex items-center bg-slate-200/70 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setCurrentRole('client')}
              className={`flex-1 py-1 rounded-md text-[11px] font-bold transition-all text-center ${
                currentRole === 'client'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              بوابة المنشأة
            </button>
            <button
              onClick={() => setCurrentRole('admin')}
              className={`flex-1 py-1 rounded-md text-[11px] font-bold transition-all text-center ${
                currentRole === 'admin'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              إدارة سبّاق
            </button>
          </div>
        </div>

        {/* Navigation Items (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {currentRole === 'client' ? (
            <>
              <div className="px-3 pb-1 text-[11px] font-bold text-slate-400">
                القائمة الرئيسية
              </div>

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-right group ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm font-bold shadow-emerald-900/10'
                        : 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                        isActive 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200 group-hover:text-emerald-700'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="leading-tight truncate">{item.label}</div>
                      </div>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                        isActive 
                          ? 'bg-white text-emerald-800' 
                          : (item.badgeColor || 'bg-slate-100 text-slate-700')
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </>
          ) : (
            <div className="space-y-2 py-2">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-blue-900 text-xs">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Shield className="w-4 h-4 text-blue-700" />
                  <span>لوحة عمليات سبّاق</span>
                </div>
                <p className="text-[11px] text-blue-700 leading-relaxed">
                  أنت تعمل حالياً بصلاحية «إدارة العمليات»، لإسناد المعاملات وإصدار الفواتير وتحديث أرقام المعاملات الحكومية.
                </p>
              </div>

              <button
                onClick={() => handleNavClick('dashboard')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-right ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>لوحة التحكم والمتابعة الحكومية</span>
              </button>
            </div>
          )}
        </div>

        {/* Action Widgets in Sidebar (Bottom Area) */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/80 space-y-2">
          {/* Smart AI Assistant Button */}
          <button
            onClick={() => {
              onOpenAI();
              if (isOpenMobile) onCloseMobile();
            }}
            className="w-full flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white p-2.5 rounded-xl shadow-xs transition-all text-right group"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <span className="text-xs font-bold block leading-none">اسأل سبّاق الذكي</span>
                <span className="text-[10px] text-emerald-100 block mt-0.5">استشارة فورية بالأنظمة</span>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-emerald-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* Goal Launcher */}
          <button
            onClick={() => {
              onOpenGoalSelector();
              if (isOpenMobile) onCloseMobile();
            }}
            className="w-full flex items-center justify-between bg-white hover:bg-slate-100/80 text-slate-800 p-2.5 rounded-xl border border-slate-200/80 shadow-2xs transition-all text-right text-xs font-bold"
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>ماذا تريد أن تنجز اليوم؟</span>
            </div>
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Cart Drawer Trigger */}
          <button
            onClick={() => {
              onOpenCart();
              if (isOpenMobile) onCloseMobile();
            }}
            className="w-full flex items-center justify-between bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl shadow-xs transition-all text-xs font-bold text-right"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-emerald-400" />
              <span>سلة الطلبات</span>
            </div>
            {cartItemsCount > 0 ? (
              <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                {cartItemsCount} خدمات
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 font-normal">فارغة</span>
            )}
          </button>

          {/* Landing Page Link */}
          {onGoToLanding && (
            <button
              onClick={() => {
                onGoToLanding();
                if (isOpenMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-between bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 text-slate-700 p-2.5 rounded-xl border border-slate-200/80 transition-all text-xs font-bold text-right"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>صفحة الهبوط والمميزات</span>
              </div>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>
          )}

          {/* User Profile / Auth Status Widget */}
          <div className="pt-1.5 border-t border-slate-200/60">
            {currentUser ? (
              <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{currentUser.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{currentUser.establishmentName}</div>
                  </div>
                </div>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                    title="تسجيل الخروج"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth && onOpenAuth('login')}
                className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>تسجيل الدخول / إنشاء حساب</span>
              </button>
            )}
          </div>

          {/* System Badge */}
          <div className="pt-0.5 text-center">
            <span className="text-[10px] text-slate-400 font-medium">
              الربط مع: التجارة • بلدي • سلامة • قوى
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};

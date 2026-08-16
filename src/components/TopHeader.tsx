import React from 'react';
import { 
  Menu, 
  Sparkles, 
  ShoppingCart, 
  HelpCircle, 
  ShieldCheck, 
  AlertTriangle,
  Building2,
  Calculator,
  Layers,
  Clock,
  FolderKanban,
  FolderLock,
  Compass,
  ClipboardList,
  BookOpen,
  LayoutDashboard,
  Globe,
  LogIn,
  LogOut,
  User,
  Bell,
  Scale,
  Users,
  TrendingUp
} from 'lucide-react';
import { Establishment, UserRole, UserAccount, AuthMode, License, DocumentItem, Branch, InAppNotification } from '../types';
import { InAppNotificationBell } from './InAppNotificationBell';
import { SmartProactiveNotificationDropdown } from './SmartProactiveNotificationDropdown';

interface TopHeaderProps {
  currentRole: UserRole;
  activeEstablishment: Establishment;
  activeTab: string;
  cartItemsCount: number;
  urgentAlertsCount: number;
  licenses?: License[];
  documents?: DocumentItem[];
  branches?: Branch[];
  notifications?: InAppNotification[];
  onMarkNotificationAsRead?: (id: string) => void;
  onMarkAllNotificationsAsRead?: () => void;
  onDeleteNotification?: (id: string) => void;
  onClearReadNotifications?: () => void;
  onAddNotification?: (notification: Omit<InAppNotification, 'id' | 'createdAt'>) => void;
  onNavigateToTab?: (tab: string, entityId?: string, entityType?: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenCart: () => void;
  onOpenAI: () => void;
  onOpenGoalSelector: () => void;
  onOpenAlertsCenter?: () => void;
  onInstantRenewLicense?: (license: License) => void;
  onOpenRenewalProposal?: (docItem: DocumentItem) => void;
  onConsultSpecialist?: (topic: string) => void;
  currentUser?: UserAccount | null;
  onGoToLanding?: () => void;
  onOpenAuth?: (mode: AuthMode) => void;
  onLogout?: () => void;
  showToast?: (msg: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentRole,
  activeEstablishment,
  activeTab,
  cartItemsCount,
  urgentAlertsCount,
  licenses = [],
  documents = [],
  branches = [],
  notifications = [],
  onMarkNotificationAsRead = () => {},
  onMarkAllNotificationsAsRead = () => {},
  onDeleteNotification = () => {},
  onClearReadNotifications = () => {},
  onAddNotification = () => {},
  onNavigateToTab,
  onOpenMobileSidebar,
  onOpenCart,
  onOpenAI,
  onOpenGoalSelector,
  onOpenAlertsCenter,
  onInstantRenewLicense,
  onOpenRenewalProposal,
  onConsultSpecialist,
  currentUser,
  onGoToLanding,
  onOpenAuth,
  onLogout,
  showToast = () => {},
}) => {
  const getTabInfo = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'الرئيسية وملخص الامتثال', icon: LayoutDashboard };
      case 'proactive_alerts':
        return { title: 'مركز التنبيه الذكي بالاستباق (60 / 30 / 7 أيام)', icon: Bell };
      case 'sector_benchmark':
        return { title: 'مقارنة متوسط القطاع والمعايير النظامية', icon: Scale };
      case 'risk_center':
        return { title: 'مؤشر المخاطر والرصد الوقائي', icon: AlertTriangle };
      case 'geo_map':
        return { title: 'الخريطة الجغرافية للمخاطر ورصد الفروع', icon: Compass };
      case 'licenses':
        return { title: 'نظام مراقبة التراخيص الحكومية', icon: Clock };
      case 'company_documents':
        return { title: 'محفظة مستندات الشركة والحافظة الرقمية', icon: FolderLock };
      case 'fees_planning':
        return { title: 'التخطيط المالي والرسوم الحكومية المتراكمة', icon: TrendingUp };
      case 'team_permissions':
        return { title: 'إدارة صلاحيات المنشأة وفريق العمل والتدقيق الأمني', icon: Users };
      case 'calculator':
        return { title: 'حاسبة الرسوم التقديرية للبلديات والتراخيص', icon: Calculator };
      case 'services':
        return { title: 'دليل الخدمات والمعاملات الحكومية', icon: Layers };
      case 'orders':
        return { title: 'متابعة الطلبات والمعاملات الجارية', icon: ClipboardList };
      case 'profile':
        return { title: 'الملف الرقمي الموحد والمستندات', icon: FolderKanban };
      case 'rules':
        return { title: 'سجل القواعد والاشتراطات واللوائح', icon: BookOpen };
      default:
        return { title: 'منصة سبّاق الامتثال', icon: ShieldCheck };
    }
  };

  const currentTabInfo = getTabInfo(activeTab);
  const TabIcon = currentTabInfo.icon;

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left section in RTL (Right visually): Mobile toggle + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Sidebar Toggle Button */}
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            title="فتح القائمة الجانبية"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Current Page Breadcrumb / Title */}
          <div className="flex items-center gap-2.5 truncate">
            <div className="hidden sm:flex w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 items-center justify-center shrink-0 border border-emerald-100">
              <TabIcon className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h2 className="text-sm sm:text-base font-black text-slate-900 font-['Cairo'] tracking-tight truncate">
                {currentRole === 'admin' ? 'لوحة تحكم إدارة العمليات (Admin)' : currentTabInfo.title}
              </h2>
              <span className="hidden md:inline text-[11px] text-slate-500">
                {activeEstablishment.name} • {activeEstablishment.city}
              </span>
            </div>
          </div>
        </div>

        {/* Right section in RTL (Left visually): Quick Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Live In-App Notifications Bell (مخالفات جديدة، انتهاء وثائق وتراخيص، تحديثات نظامية) */}
          {currentRole === 'client' && (
            <InAppNotificationBell
              establishment={activeEstablishment}
              notifications={notifications}
              onMarkAsRead={onMarkNotificationAsRead}
              onMarkAllAsRead={onMarkAllNotificationsAsRead}
              onDeleteNotification={onDeleteNotification}
              onClearReadNotifications={onClearReadNotifications}
              onAddNotification={onAddNotification}
              onNavigateToTab={onNavigateToTab}
              onInstantRenewLicense={(licId) => {
                const lic = licenses.find(l => l.id === licId);
                if (lic && onInstantRenewLicense) onInstantRenewLicense(lic);
              }}
              onOpenRenewalProposal={(docId) => {
                const doc = documents.find(d => d.id === docId);
                if (doc && onOpenRenewalProposal) onOpenRenewalProposal(doc);
              }}
              showToast={showToast}
            />
          )}

          {/* Urgent Risk Badge (if any) */}
          {urgentAlertsCount > 0 && currentRole === 'client' && (
            <button
              onClick={onOpenAlertsCenter}
              className="hidden sm:flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse cursor-pointer transition-colors"
              title="عرض التنبيهات الاستباقية العاجلة"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>{urgentAlertsCount} تنبيهات عاجلة</span>
            </button>
          )}

          {/* Goal Launcher Button */}
          <button
            onClick={onOpenGoalSelector}
            className="hidden md:flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>ماذا تود أن تنجز؟</span>
          </button>

          {/* AI Button */}
          <button
            onClick={onOpenAI}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs transition-all hover:scale-[1.02] cursor-pointer"
            title="المساعد الذكي: اسأل سبّاق"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">اسأل سبّاق الذكي</span>
          </button>

          {/* Landing Page Showcase Button */}
          {onGoToLanding && (
            <button
              onClick={onGoToLanding}
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200/80 px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer"
              title="الرجوع لصفحة الهبوط والتعريف"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>صفحة الهبوط</span>
            </button>
          )}

          {/* User Account / Login Button */}
          {currentUser ? (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-bold text-slate-800 truncate max-w-[110px]">
                {currentUser.name.split(' ')[0]}
              </span>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="text-slate-400 hover:text-rose-600 p-0.5 ml-1 rounded transition-colors"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth && onOpenAuth('login')}
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>تسجيل الدخول</span>
            </button>
          )}

          {/* Cart Trigger */}
          <button
            onClick={onOpenCart}
            className="relative p-2 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/60 cursor-pointer"
            title="سلة الطلبات"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-extrabold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center shadow-xs">
                {cartItemsCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
};


import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Clock, 
  Calculator, 
  ShoppingCart, 
  PlusCircle, 
  RotateCw, 
  AlertTriangle, 
  FileText, 
  FolderLock,
  Upload,
  Compass,
  MapPin,
  Sparkles, 
  CheckCircle2, 
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  TrendingUp,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Check,
  Scale,
  Bell,
  Users
} from 'lucide-react';
import { 
  Establishment, 
  Branch, 
  License, 
  DocumentItem, 
  ComplianceViolation, 
  MasterOrder, 
  OrderItem, 
  ServiceCatalogItem, 
  ActionItemToday, 
  UserRole, 
  CustomerGoalType,
  InspectionHotspot,
  UserAccount,
  AuthMode,
  TeamMember,
  UserActivityLog,
  InAppNotification
} from './types';
import { 
  INITIAL_ESTABLISHMENTS, 
  INITIAL_BRANCHES, 
  INITIAL_LICENSES, 
  INITIAL_DOCUMENTS, 
  INITIAL_VIOLATIONS, 
  INITIAL_ORDERS, 
  INITIAL_ACTION_ITEMS, 
  INITIAL_INSPECTION_HOTSPOTS,
  SERVICE_CATALOG, 
  COMPLIANCE_RULES 
} from './data/complianceData';
import {
  INITIAL_TEAM_MEMBERS,
  INITIAL_ACTIVITY_LOGS
} from './data/teamPermissionsData';
import {
  INITIAL_IN_APP_NOTIFICATIONS
} from './data/inAppNotificationsData';
import { calculateEstablishmentRisk, getRiskLevelBadge, formatSAR } from './utils/complianceEngine';

// Components
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { LiveNotificationToastBanner } from './components/LiveNotificationToastBanner';
import { GoalSelectorModal } from './components/GoalSelectorModal';
import { ActionCenterToday } from './components/ActionCenterToday';
import { FeeCalculator } from './components/FeeCalculator';
import { CumulativeFeesPlanningChart } from './components/CumulativeFeesPlanningChart';
import { ServiceCatalog } from './components/ServiceCatalog';
import { CartDrawer } from './components/CartDrawer';
import { LicensesMonitor } from './components/LicensesMonitor';
import { CompanyDocumentsVault } from './components/CompanyDocumentsVault';
import { GeographicRiskMap } from './components/GeographicRiskMap';
import { RiskCenter } from './components/RiskCenter';
import { SectorBenchmarkDashboard } from './components/SectorBenchmarkDashboard';
import { SmartProactiveAlertsCenter } from './components/SmartProactiveAlertsCenter';
import { PerformanceSummaryCards } from './components/PerformanceSummaryCards';
import { TeamPermissionsManager } from './components/TeamPermissionsManager';
import { EstablishmentProfile } from './components/EstablishmentProfile';
import { OrdersManager } from './components/OrdersManager';
import { AdminDashboard } from './components/AdminDashboard';
import { AskSabbaqAI } from './components/AskSabbaqAI';
import { ObjectionModal } from './components/ObjectionModal';
import { ComplianceRulesRegistry } from './components/ComplianceRulesRegistry';
import { ComplianceCalendar } from './components/ComplianceCalendar';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';

export default function App() {
  // Authentication & Landing View State
  const [viewMode, setViewMode] = useState<'app' | 'landing'>('app');
  const [currentUser, setCurrentUser] = useState<UserAccount | null>({
    id: 'usr-1',
    name: 'سلطان بن عبدالعزيز المقرن',
    email: 'sultan@arabianflavors.sa',
    phone: '0501234567',
    nationalId: '1088776655',
    establishmentName: 'شركة المذاق العربي للخدمات الغذائية',
    crNumber: '1010458921',
    role: 'owner',
    isVerified: true
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<AuthMode>('login');

  // Global State
  const [currentRole, setCurrentRole] = useState<UserRole>('client');
  const [establishments, setEstablishments] = useState<Establishment[]>(INITIAL_ESTABLISHMENTS);
  const [activeEstablishmentId, setActiveEstablishmentId] = useState<string>(INITIAL_ESTABLISHMENTS[0].id);
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [licenses, setLicenses] = useState<License[]>(INITIAL_LICENSES);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [violations, setViolations] = useState<ComplianceViolation[]>(INITIAL_VIOLATIONS);
  const [orders, setOrders] = useState<MasterOrder[]>(INITIAL_ORDERS);
  const [actionItems, setActionItems] = useState<ActionItemToday[]>(INITIAL_ACTION_ITEMS);
  const [hotspots, setHotspots] = useState<InspectionHotspot[]>(INITIAL_INSPECTION_HOTSPOTS);
  const [servicesList] = useState<ServiceCatalogItem[]>(SERVICE_CATALOG);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [activityLogs, setActivityLogs] = useState<UserActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [notifications, setNotifications] = useState<InAppNotification[]>(INITIAL_IN_APP_NOTIFICATIONS);
  const [latestIncomingNotification, setLatestIncomingNotification] = useState<InAppNotification | null>(null);

  // Navigation and Modals State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isAIOpen, setIsAIOpen] = useState<boolean>(false);
  const [isGoalSelectorOpen, setIsGoalSelectorOpen] = useState<boolean>(false);
  const [objectionViolation, setObjectionViolation] = useState<ComplianceViolation | null>(null);

  // Notifications Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleOpenAuth = (mode: AuthMode = 'login') => {
    setAuthInitialMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    setViewMode('app');
    showToast(`مرحباً بك مجدداً، ${user.name}`);
  };

  const handleRegisterSuccess = (user: UserAccount, establishmentData?: any) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    
    // If new establishment was registered, add it to state and select it
    if (establishmentData) {
      const newEst: Establishment = {
        id: `est-${Date.now()}`,
        name: establishmentData.name || 'منشأة جديدة',
        crNumber: establishmentData.crNumber || '1010998877',
        legalForm: 'شركة ذات مسؤولية محدودة',
        city: establishmentData.city || 'الرياض',
        district: establishmentData.district || 'العليا',
        nationalAddress: `الرياض - ${establishmentData.district || 'العليا'}`,
        mainActivity: establishmentData.activity || 'مطاعم وتقديم وجبات',
        isicActivities: [establishmentData.activity || 'مطاعم وتقديم وجبات'],
        branchesCount: 1,
        totalEmployees: 12,
        saudiEmployees: 4,
        saudizationPercentage: 33.3,
        complianceScore: 92,
        riskScore: 25,
        contactPerson: user.name,
        contactPhone: user.phone || '0500000000',
        contactEmail: user.email,
        registrationDate: new Date().toISOString().split('T')[0]
      };
      setEstablishments(prev => [newEst, ...prev]);
      setActiveEstablishmentId(newEst.id);
    }
    
    setViewMode('app');
    showToast(`أهلاً بك في منصة سبّاق، تم إنشاء الحساب وربط المنشأة بنجاح.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast('تم تسجيل الخروج بنجاح.');
  };

  const activeEstablishment = establishments.find(e => e.id === activeEstablishmentId) || establishments[0];

  // Calculated Metrics
  const activeRisk = calculateEstablishmentRisk(
    activeEstablishment,
    licenses,
    documents,
    violations,
    orders
  );

  const urgentAlertsCount = licenses.filter(
    l => l.establishmentId === activeEstablishment.id && (l.status === 'expired' || l.daysRemaining <= 15)
  ).length + violations.filter(v => v.establishmentId === activeEstablishment.id && v.status !== 'rectified').length;

  // Handlers
  const handleAddToCart = (service: ServiceCatalogItem, customOptions?: any) => {
    const newItem: OrderItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      serviceId: service.id,
      serviceName: service.name,
      authority: service.authority,
      govFee: service.govFeeEstimated,
      sabbaqFee: service.sabbaqFee,
      vat: service.vatAmount,
      total: service.totalEstimated,
      status: 'pending',
    };

    setCartItems(prev => [...prev, newItem]);
    showToast(`تمت إضافة «${service.name}» إلى سلة الطلبات.`);
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
    showToast('تم حذف الخدمة من السلة.');
  };

  const handleSubmitOrder = (customNotes: string) => {
    const orderNumber = `SBQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalGov = cartItems.reduce((s, i) => s + i.govFee, 0);
    const totalSabbaq = cartItems.reduce((s, i) => s + i.sabbaqFee, 0);
    const totalVat = cartItems.reduce((s, i) => s + i.vat, 0);

    const newOrder: MasterOrder = {
      id: `order-${Date.now()}`,
      orderNumber,
      establishmentId: activeEstablishment.id,
      status: 'awaiting_approval',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: [...cartItems],
      govFeeTotal: totalGov,
      sabbaqFeeTotal: totalSabbaq,
      vatTotal: totalVat,
      totalAmount: totalGov + totalSabbaq + totalVat,
      notes: customNotes,
      assignedSpecialist: 'سعد بن فهد (أخصائي بلدي وسلامة)',
      govTransactionNumbers: [],
    };

    setOrders(prev => [newOrder, ...prev]);
    setCartItems([]);

    // Add to Action items
    const newAction: ActionItemToday = {
      id: `act-${Date.now()}`,
      establishmentId: activeEstablishment.id,
      type: 'approve_quote',
      title: `اعتماد عرض سعر الطلب ${orderNumber}`,
      subtitle: `تم تدقيق الرسوم الحكومية ورسوم سبّاق بإجمالي ${formatSAR(newOrder.totalAmount)}`,
      actionLabel: 'اعتماد عرض السعر والدفع',
      actionUrl: `/orders/${newOrder.id}`,
      priority: 'high',
      relatedEntityId: newOrder.id,
      dueDate: 'خلال 48 ساعة',
    };
    setActionItems(prev => [newAction, ...prev]);

    showToast(`تم إنشاء الطلب بنجاح برقم مرجعي: ${orderNumber}`);
    setActiveTab('orders');
  };

  const handleInstantRenewLicense = (license: License) => {
    const renewService: ServiceCatalogItem = {
      id: `renew-${license.id}`,
      code: 'RENEW-INSTANT',
      name: `تجديد ترخيص: ${license.name}`,
      category: 'municipal',
      authority: license.authority,
      type: 'renewal',
      description: `طلب تجديد فوري للترخيص رقم ${license.licenseNumber} التابع للمنشأة قبل انتهاء المهلة النظامية.`,
      requiredDocuments: ['الترخيص السابق', 'عقد الإيجار الإلكتروني', 'السجل التجاري'],
      govFeeEstimated: license.costGov,
      sabbaqFee: license.costSabbaq,
      vatAmount: license.costSabbaq * 0.15,
      totalEstimated: license.costGov + license.costSabbaq + (license.costSabbaq * 0.15),
      recurringAnnualGov: license.costGov,
      estimatedDays: '1-3 أيام عمل',
    };

    handleAddToCart(renewService);
    setIsCartOpen(true);
  };

  const handleApproveQuote = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: 'awaiting_payment', updatedAt: new Date().toISOString() };
      }
      return o;
    }));
    showToast('تم اعتماد عرض السعر بنجاح! يرجى سداد الفاتورة للبدء بالتنفيذ.');
  };

  const handlePayOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { 
          ...o, 
          status: 'in_progress', 
          updatedAt: new Date().toISOString(),
          govTransactionNumbers: [`GOV-1447-${Math.floor(10000 + Math.random() * 90000)}`] 
        };
      }
      return o;
    }));
    setActionItems(prev => prev.filter(a => a.relatedEntityId !== orderId));
    showToast('تم استلام الدفعة بنجاح وبدأ فريق سبّاق التنفيذ ورفع المعاملة الحكومية.');
  };

  const handleSendSpecialistMessage = (orderId: string, message: string) => {
    showToast('تم إرسال رسالتك لمستشار المعاملة بنجاح.');
  };

  const handleActionItemClick = (item: ActionItemToday) => {
    if (item.type === 'approve_quote' || item.type === 'pay_invoice') {
      setActiveTab('orders');
    } else if (item.type === 'renew_license') {
      setActiveTab('licenses');
    } else if (item.type === 'handle_violation') {
      setActiveTab('risk_center');
    } else if (item.type === 'upload_doc') {
      setActiveTab('company_documents');
    } else {
      setActiveTab('orders');
    }
  };

  const handleSelectGoal = (goal: CustomerGoalType) => {
    switch (goal) {
      case 'calculate_cost':
        setActiveTab('calculator');
        break;
      case 'fees_planning':
        setActiveTab('fees_planning');
        break;
      case 'sector_benchmark':
        setActiveTab('sector_benchmark');
        break;
      case 'proactive_alerts':
        setActiveTab('proactive_alerts');
        break;
      case 'team_permissions':
        setActiveTab('team_permissions');
        break;
      case 'issue_service':
        setActiveTab('services');
        break;
      case 'renew_license':
        setActiveTab('licenses');
        break;
      case 'monitor_licenses':
        setActiveTab('licenses');
        break;
      case 'resolve_violation':
        setActiveTab('risk_center');
        break;
      case 'build_compliance_file':
        setActiveTab('company_documents');
        break;
      case 'ai_consultation':
        setIsAIOpen(true);
        break;
      default:
        setActiveTab('dashboard');
    }
  };

  const handleScanDocumentAI = async (fileData: string, mimeType: string) => {
    try {
      const res = await fetch('/api/gemini/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileData, mimeType }),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleAddTeamMember = (newMemberData: Omit<TeamMember, 'id' | 'joinedAt'>) => {
    const newId = `user-emp-${Date.now()}`;
    const newMember: TeamMember = {
      ...newMemberData,
      id: newId,
      joinedAt: new Date().toISOString().split('T')[0],
    };
    setTeamMembers(prev => [newMember, ...prev]);

    const newLog: UserActivityLog = {
      id: `log-${Date.now()}`,
      establishmentId: activeEstablishmentId,
      userId: currentUser?.id || 'usr-1',
      userName: currentUser?.name || 'عبدالعزيز السبيعي',
      userRoleTitle: 'مالك المنشأة / المفوض الرئيسي',
      userAvatar: '👨‍💼',
      actionType: 'team_member_added',
      actionTitle: `إضافة عضو فريق وتعيين دور «${newMember.roleTitle}»`,
      actionDetails: `تمت دعوة ${newMember.name} (${newMember.jobTitle}) وتعيين صلاحيات ${newMember.permissions.length} إجراء نظامي.`,
      timestamp: new Date().toLocaleString('sv-SE').replace('T', ' '),
      ipAddress: '212.138.112.45',
      device: 'Chrome 127 - Windows 11',
      status: 'success',
      relatedEntityId: newId,
      relatedEntityType: 'team_member'
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateTeamMember = (updatedMember: TeamMember) => {
    setTeamMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
    const newLog: UserActivityLog = {
      id: `log-${Date.now()}`,
      establishmentId: activeEstablishmentId,
      userId: currentUser?.id || 'usr-1',
      userName: currentUser?.name || 'عبدالعزيز السبيعي',
      userRoleTitle: 'مالك المنشأة / المفوض الرئيسي',
      userAvatar: '👨‍💼',
      actionType: 'permission_changed',
      actionTitle: `تحديث صلاحيات الموظف «${updatedMember.name}»`,
      actionDetails: `تم تعديل الصلاحيات الممنوحة إلى (${updatedMember.permissions.length}) صلاحية بدور (${updatedMember.roleTitle}).`,
      timestamp: new Date().toLocaleString('sv-SE').replace('T', ' '),
      ipAddress: '212.138.112.45',
      device: 'Chrome 127 - Windows 11',
      status: 'success',
      relatedEntityId: updatedMember.id,
      relatedEntityType: 'team_member'
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const handleDeleteTeamMember = (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    setTeamMembers(prev => prev.filter(m => m.id !== memberId));
    if (member) {
      const newLog: UserActivityLog = {
        id: `log-${Date.now()}`,
        establishmentId: activeEstablishmentId,
        userId: currentUser?.id || 'usr-1',
        userName: currentUser?.name || 'عبدالعزيز السبيعي',
        userRoleTitle: 'مالك المنشأة / المفوض الرئيسي',
        userAvatar: '👨‍💼',
        actionType: 'team_member_status',
        actionTitle: `حذف حساب الموظف «${member.name}»`,
        actionDetails: `تم إلغاء وصول وصلاحيات الحساب نهائياً من المنشأة.`,
        timestamp: new Date().toLocaleString('sv-SE').replace('T', ' '),
        ipAddress: '212.138.112.45',
        device: 'Chrome 127 - Windows 11',
        status: 'warning',
        relatedEntityId: memberId,
        relatedEntityType: 'team_member'
      };
      setActivityLogs(prev => [newLog, ...prev]);
      showToast(`تم حذف حساب «${member.name}» بنجاح.`);
    }
  };

  const handleToggleMemberStatus = (memberId: string) => {
    setTeamMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const newStatus = m.status === 'suspended' ? 'active' : 'suspended';
        showToast(`تم ${newStatus === 'active' ? 'تفعيل' : 'تجميد'} حساب «${m.name}» بنجاح.`);
        
        const newLog: UserActivityLog = {
          id: `log-${Date.now()}`,
          establishmentId: activeEstablishmentId,
          userId: currentUser?.id || 'usr-1',
          userName: currentUser?.name || 'عبدالعزيز السبيعي',
          userRoleTitle: 'مالك المنشأة / المفوض الرئيسي',
          userAvatar: '👨‍💼',
          actionType: 'team_member_status',
          actionTitle: `${newStatus === 'active' ? 'تفعيل' : 'تجميد'} حساب الموظف «${m.name}»`,
          actionDetails: `تم تغيير حالة الحساب إلى (${newStatus === 'active' ? 'نشط ومفعل' : 'معلق ومجمد'}).`,
          timestamp: new Date().toLocaleString('sv-SE').replace('T', ' '),
          ipAddress: '212.138.112.45',
          device: 'Chrome 127 - Windows 11',
          status: newStatus === 'active' ? 'success' : 'warning',
          relatedEntityId: memberId,
          relatedEntityType: 'team_member'
        };
        setActivityLogs(lPrev => [newLog, ...lPrev]);
        
        return { ...m, status: newStatus };
      }
      return m;
    }));
  };

  // In-App Notifications Handlers
  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    showToast('تم تحديد كافة الإشعارات كمقروءة');
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearReadNotifications = () => {
    const readCount = notifications.filter(n => n.isRead).length;
    setNotifications(prev => prev.filter(n => !n.isRead));
    showToast(`تم مسح ${readCount} إشعار مقروء بنجاح.`);
  };

  const handleAddNotification = (newNotifData: Omit<InAppNotification, 'id' | 'createdAt'>) => {
    const newNotif: InAppNotification = {
      ...newNotifData,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [newNotif, ...prev]);
    setLatestIncomingNotification(newNotif);
  };

  const handleNavigateFromNotification = (tab: string, entityId?: string, entityType?: string) => {
    setActiveTab(tab);
    if (entityType === 'violation' && entityId) {
      const v = violations.find(item => item.id === entityId);
      if (v) {
        setObjectionViolation(v);
      }
    }
  };

  if (viewMode === 'landing') {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white" dir="rtl">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in slide-in-from-bottom duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <LandingPage
          onOpenAuth={handleOpenAuth}
          onEnterApp={() => setViewMode('app')}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode={authInitialMode}
          onLoginSuccess={handleLoginSuccess}
          onRegisterSuccess={handleRegisterSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex font-sans selection:bg-emerald-100 selection:text-emerald-900" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Live In-App Notification Toast Banner */}
      <LiveNotificationToastBanner
        latestNotification={latestIncomingNotification}
        onClose={() => setLatestIncomingNotification(null)}
        onAction={(notif) => {
          if (notif.targetTab) {
            handleNavigateFromNotification(notif.targetTab, notif.targetEntityId, notif.targetEntityType);
          }
        }}
      />

      {/* Main Sidebar Navigation */}
      <Sidebar
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        activeEstablishment={activeEstablishment}
        establishments={establishments}
        onSelectEstablishment={(est) => {
          setActiveEstablishmentId(est.id);
          showToast(`تم التبديل إلى: ${est.name}`);
        }}
        cartItemsCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAI={() => setIsAIOpen(true)}
        onOpenGoalSelector={() => setIsGoalSelectorOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        urgentAlertsCount={urgentAlertsCount}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        currentUser={currentUser}
        onGoToLanding={() => setViewMode('landing')}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Main Content Area (offset by sidebar width on desktop) */}
      <div className="flex-1 flex flex-col min-w-0 lg:mr-72 transition-all duration-300">
        
        {/* Top Header Bar */}
        <TopHeader
          currentRole={currentRole}
          activeEstablishment={activeEstablishment}
          activeTab={activeTab}
          cartItemsCount={cartItems.length}
          urgentAlertsCount={urgentAlertsCount}
          licenses={licenses}
          documents={documents}
          branches={branches}
          notifications={notifications}
          onMarkNotificationAsRead={handleMarkNotificationAsRead}
          onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
          onDeleteNotification={handleDeleteNotification}
          onClearReadNotifications={handleClearReadNotifications}
          onAddNotification={handleAddNotification}
          onNavigateToTab={handleNavigateFromNotification}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenAI={() => setIsAIOpen(true)}
          onOpenGoalSelector={() => setIsGoalSelectorOpen(true)}
          onOpenAlertsCenter={() => setActiveTab('proactive_alerts')}
          onInstantRenewLicense={handleInstantRenewLicense}
          onConsultSpecialist={(topic) => {
            setIsAIOpen(true);
            showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
          }}
          currentUser={currentUser}
          onGoToLanding={() => setViewMode('landing')}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          showToast={showToast}
        />

        {/* Main Application Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        
        {/* VIEW: Admin Role Active */}
        {currentRole === 'admin' ? (
          <AdminDashboard
            orders={orders}
            establishments={establishments}
            licenses={licenses}
            violations={violations}
            services={servicesList}
            onUpdateOrderStatus={(orderId, newStatus, notes) => {
              setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o));
              showToast(`تم تحديث حالة الطلب إلى: ${newStatus}`);
            }}
            onAssignSpecialist={(orderId, spec) => {
              setOrders(prev => prev.map(o => o.id === orderId ? { ...o, assignedSpecialist: spec } : o));
              showToast(`تم تعيين المستشار: ${spec}`);
            }}
            onUpdateGovTransactionNumber={(orderId, govTx) => {
              setOrders(prev => prev.map(o => o.id === orderId ? { ...o, govTransactionNumbers: [...(o.govTransactionNumbers || []), govTx] } : o));
              showToast(`تم إضافة رقم المعاملة الحكومية: ${govTx}`);
            }}
          />
        ) : (
          /* VIEW: Client Role Active */
          <>
            {/* Dashboard Home View */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                
                {/* Hero / Quick Action Header */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-7 shadow-md border border-slate-800 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="relative z-10 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-0.8 rounded-full border border-emerald-500/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>الملف الرقمي الموحد للامتثال الحكومي</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold font-['Cairo'] tracking-tight">
                      مرحباً بك في سبّاق الامتثال، {activeEstablishment.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                      منصتك الوطنية الشاملة لمتابعة التراخيص والمستندات، حساب الرسوم الحكومية بشفافية، والرصد الوقائي للمخالفات قبل وقوعها.
                    </p>
                  </div>

                  <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => setIsGoalSelectorOpen(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>ماذا تريد أن تنجز اليوم؟</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('calculator')}
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-3 rounded-xl transition-colors flex items-center gap-1.5 border border-white/10"
                    >
                      <Calculator className="w-4 h-4 text-emerald-400" />
                      <span>حاسبة الرسوم</span>
                    </button>
                  </div>
                </div>

                {/* Section: Performance Summary KPI Cards (بطاقات ملخص الأداء: التراخيص، الفروع، نسبة الامتثال) */}
                <PerformanceSummaryCards
                  establishment={activeEstablishment}
                  licenses={licenses}
                  branches={branches}
                  documents={documents}
                  violations={violations}
                  orders={orders}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  showToast={showToast}
                />

                {/* Section: Action Center Today ("المطلوب منك اليوم") */}
                <ActionCenterToday
                  actionItems={actionItems.filter(a => a.establishmentId === activeEstablishment.id)}
                  onActionClick={handleActionItemClick}
                />

                {/* Section: Smart Proactive Alerts Center (التنبيه الذكي بالاستباق - 60، 30، 7 أيام) */}
                <div className="space-y-4">
                  <SmartProactiveAlertsCenter
                    establishment={activeEstablishment}
                    licenses={licenses}
                    documents={documents}
                    branches={branches}
                    onInstantRenewLicense={handleInstantRenewLicense}
                    onOpenRenewalProposal={(doc) => {
                      setActiveTab('company_documents');
                      showToast(`تم فتح مسودة التجديد التلقائي لـ: ${doc.title}`);
                    }}
                    onConsultSpecialist={(topic) => {
                      setIsAIOpen(true);
                      showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
                    }}
                    onNavigateToTab={(tab) => setActiveTab(tab)}
                    showToast={showToast}
                  />
                </div>

                {/* Section: Quick Two-Column Overview (Risk Gauge Peek + Licenses Summary) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Risk Overview Peek (5 Cols) */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-amber-600" />
                          <h3 className="font-bold text-slate-900 text-base font-['Cairo']">
                            مؤشر مخاطر الامتثال
                          </h3>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getRiskLevelBadge(activeRisk.level).bg}`}>
                          المستوى: {getRiskLevelBadge(activeRisk.level).label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-2">
                        <div>
                          <span className="text-3xl font-black text-slate-900 font-['Cairo']">
                            {activeRisk.overallScore}
                          </span>
                          <span className="text-xs text-slate-400 font-bold block">من 100 نقطة</span>
                        </div>
                        <div className="text-right text-xs">
                          <span className="text-slate-500 block">غرامات محتملة مرصودة:</span>
                          <strong className="text-base font-extrabold text-rose-700 font-['Cairo']">
                            {formatSAR(activeRisk.potentialFinesEstimated)}
                          </strong>
                        </div>
                      </div>

                      <div className="space-y-1 text-xs text-slate-600 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <span className="font-bold text-slate-700 block text-[11px]">أبرز عوامل الخطر الحالية:</span>
                        {activeRisk.factors.slice(0, 2).map((f) => (
                          <div key={f.id} className="truncate">
                            • {f.factor} (+{f.points} نقطة)
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('risk_center')}
                      className="w-full py-2.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-emerald-200"
                    >
                      <span>عرض تفاصيل الرصد الوقائي والمخالفات</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Licenses Quick Status Peek (7 Cols) */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-emerald-600" />
                          <h3 className="font-bold text-slate-900 text-base font-['Cairo']">
                            التراخيص والشهادات المستحقة
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          إجمالي التراخيص المسجلة: {licenses.filter(l => l.establishmentId === activeEstablishment.id).length}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {[...licenses]
                          .filter(l => l.establishmentId === activeEstablishment.id)
                          .sort((a, b) => a.daysRemaining - b.daysRemaining)
                          .slice(0, 4)
                          .map((lic, index) => (
                            <div key={lic.id} className="py-2.5 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-mono font-bold w-5 h-5 rounded flex items-center justify-center ${
                                  lic.daysRemaining < 0 
                                    ? 'bg-rose-100 text-rose-700' 
                                    : lic.daysRemaining <= 15 
                                    ? 'bg-amber-100 text-amber-800' 
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  #{index + 1}
                                </span>
                                <div>
                                  <h4 className="font-bold text-slate-900">{lic.name}</h4>
                                  <span className="text-[11px] text-slate-400">{lic.authority} • {lic.licenseNumber}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                  lic.daysRemaining < 0 
                                    ? 'bg-red-50 text-red-700 border border-red-200' 
                                    : lic.daysRemaining <= 15 
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200' 
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}>
                                  {lic.daysRemaining < 0 ? `منتهي (${Math.abs(lic.daysRemaining)} يوم)` : `متبقي ${lic.daysRemaining} يوم`}
                                </span>

                                <button
                                  onClick={() => handleInstantRenewLicense(lic)}
                                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                                >
                                  <span>تجديد</span>
                                  <RotateCw className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('licenses')}
                      className="w-full py-2.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <span>الانتقال لنظام مراقبة جميع التراخيص</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>

                {/* Section: Cumulative Fees Planning Chart Highlight Banner */}
                <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-900 text-white p-5 rounded-2xl border border-teal-800/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 border border-teal-400/30">
                      <TrendingUp className="w-6 h-6 text-teal-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base font-['Cairo']">
                          المخطط المالي التنبؤي للرسوم الحكومية المتراكمة
                        </h3>
                        <span className="bg-teal-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded">
                          سنة مالية كاملة
                        </span>
                      </div>
                      <p className="text-xs text-teal-100/80 mt-1 max-w-xl">
                        رسم بياني تفاعلي يوضح الرسوم الحكومية التقديرية المتراكمة والشهرية لكل منشأة على مدار 12 شهراً قادمة لتسهيل التخطيط المالي وتفادي الغرامات.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('fees_planning')}
                      className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>عرض الرسم البياني المالي</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section: Sector Benchmark Comparison Banner (مقارنة متوسط القطاع) */}
                <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white p-5 rounded-2xl border border-purple-800/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 border border-purple-400/30">
                      <Scale className="w-6 h-6 text-purple-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base font-['Cairo']">
                          مقارنة متوسط القطاع والمعايير النظامية (Sector Benchmark)
                        </h3>
                        <span className="bg-purple-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded">
                          معياري ومقارن
                        </span>
                      </div>
                      <p className="text-xs text-purple-100/80 mt-1 max-w-xl">
                        قارن نسبة امتثال منشأتك «{activeEstablishment.name}» مع متوسط المنشآت المماثلة في {activeEstablishment.city || 'الرياض'} ورسم الرادار للمحاور الستة.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('sector_benchmark')}
                      className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Scale className="w-4 h-4" />
                      <span>فعل مقارنة متوسط القطاع</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section: Geographic Risk Map Highlight Banner */}
                <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white p-5 rounded-2xl border border-emerald-800/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/30">
                      <Compass className="w-6 h-6 text-emerald-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base font-['Cairo']">
                          الخريطة الجغرافية للمخاطر ونطاقات التفتيش الرقابي
                        </h3>
                        <span className="bg-emerald-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded">
                          خريطة تفاعلية
                        </span>
                      </div>
                      <p className="text-xs text-emerald-100/80 mt-1 max-w-xl">
                        تتبع جغرافي دقيق لجميع فروعك ومطابقتها مع نطاقات البلديات التفتيشية ورادار الحملات الرقابية الحية في الرياض، جدة، والشرقية.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('geo_map')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>فتح الخريطة الجغرافية</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section: Company Documents Vault Highlight Banner */}
                <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 text-white p-5 rounded-2xl border border-indigo-800/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 border border-indigo-400/30">
                      <FolderLock className="w-6 h-6 text-indigo-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base font-['Cairo']">
                          محفظة مستندات الشركة والحافظة الرقمية
                        </h3>
                        <span className="bg-indigo-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded">
                          جديد
                        </span>
                      </div>
                      <p className="text-xs text-indigo-100/80 mt-1 max-w-xl">
                        احفظ صور وأصول كافة أوراقك الرسمية (السجل التجاري، التراخيص البلدية، شهادات الدفاع والزكاة) لسهولة الوصول والمشاركة والتجديد الفوري.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('company_documents')}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Upload className="w-4 h-4" />
                      <span>فتح الحافظة ورفع مستند</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section: Team & Permissions Highlight Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-2xl border border-indigo-500/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 text-indigo-300 flex items-center justify-center shrink-0 border border-indigo-400/30">
                      <Users className="w-6 h-6 text-indigo-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base font-['Cairo']">
                          إدارة صلاحيات المنشأة وفريق العمل وسجل النشاط
                        </h3>
                        <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">
                          {teamMembers.length} موظفين مفوضين
                        </span>
                      </div>
                      <p className="text-xs text-indigo-100/80 mt-1 max-w-xl">
                        إضافة وتفويض الموظفين وتعيين صلاحياتهم المحددة (أخصائي محاسبة، مسؤول تراخيص، مدير فرع) مع ربط التحقق بالنفاذ الوطني وسجل نشاط مفصل لكل مستخدم.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('team_permissions')}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      <span>إدارة الفريق والصلاحيات</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section: Interactive Compliance Calendar */}
                <ComplianceCalendar
                  establishment={activeEstablishment}
                  licenses={licenses}
                  documents={documents}
                  violations={violations}
                  onRenewLicense={handleInstantRenewLicense}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />

                {/* Section: Quick Services Catalog Grid Preview */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg font-['Cairo']">
                        الخدمات والتراخيص الحكومية الأكثر طلباً
                      </h3>
                      <p className="text-xs text-slate-500">إصدار وتجديد التراخيص البلدية، رخص السلامة، ومنصات الأعمال</p>
                    </div>

                    <button
                      onClick={() => setActiveTab('services')}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                    >
                      <span>عرض كامل الدليل ({servicesList.length} خدمة)</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {servicesList.slice(0, 3).map((srv) => (
                      <div
                        key={srv.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3 hover:border-emerald-500 transition-colors"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {srv.authority}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm font-['Cairo'] mt-2">
                            {srv.name}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                            {srv.description}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-emerald-700 font-['Cairo']">
                            {formatSAR(srv.totalEstimated)}
                          </span>
                          <button
                            onClick={() => handleAddToCart(srv)}
                            className="text-xs font-bold bg-slate-900 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl transition-colors"
                          >
                            + إضافة للطلب
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* VIEW: Cumulative Fees Planning Chart */}
            {activeTab === 'fees_planning' && (
              <CumulativeFeesPlanningChart
                establishments={establishments}
                activeEstablishment={activeEstablishment}
                licenses={licenses}
                branches={branches}
                onSelectEstablishment={(est) => {
                  setActiveEstablishmentId(est.id);
                  showToast(`تم التبديل إلى: ${est.name}`);
                }}
                onInstantRenewLicense={handleInstantRenewLicense}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* VIEW: Fee Calculator */}
            {activeTab === 'calculator' && (
              <FeeCalculator
                onAddToCart={handleAddToCart}
                establishmentCity={activeEstablishment.city}
                establishmentActivity={activeEstablishment.isicActivities[0]}
                onNavigateToPlanning={() => setActiveTab('fees_planning')}
              />
            )}

            {/* VIEW: Service Catalog */}
            {activeTab === 'services' && (
              <ServiceCatalog
                services={servicesList}
                onAddToCart={handleAddToCart}
                cartItemIds={cartItems.map(i => i.serviceId)}
              />
            )}

            {/* VIEW: Licenses Monitor */}
            {activeTab === 'licenses' && (
              <LicensesMonitor
                licenses={licenses}
                branches={branches}
                activeEstablishment={activeEstablishment}
                onInstantRenew={handleInstantRenewLicense}
                onAddNewLicense={() => {
                  setActiveTab('services');
                  showToast('اختر نوع الترخيص المراد إضافته أو إصداره من دليل الخدمات.');
                }}
              />
            )}

            {/* VIEW: Company Documents Vault (محفظة مستندات الشركة) */}
            {activeTab === 'company_documents' && (
              <CompanyDocumentsVault
                establishment={activeEstablishment}
                branches={branches}
                documents={documents}
                licenses={licenses}
                onUploadDocument={(newDoc) => {
                  setDocuments(prev => [newDoc, ...prev]);
                }}
                onDeleteDocument={(docId) => {
                  setDocuments(prev => prev.filter(d => d.id !== docId));
                }}
                onRenewLicense={(licId) => {
                  const found = licenses.find(l => l.id === licId);
                  if (found) handleInstantRenewLicense(found);
                }}
                onConsultSpecialist={(topic) => {
                  setIsAIOpen(true);
                  showToast(`جاري فتح استشارة سبّاق الذكي: ${topic}`);
                }}
                onScanDocumentAI={handleScanDocumentAI}
                showToast={showToast}
              />
            )}

            {/* VIEW: Geographic Risk Map (الخريطة الجغرافية للمخاطر) */}
            {activeTab === 'geo_map' && (
              <GeographicRiskMap
                establishment={activeEstablishment}
                branches={branches}
                licenses={licenses}
                violations={violations}
                hotspots={hotspots}
                onAddBranch={(newBranchData) => {
                  const newBranch: Branch = {
                    id: `branch-${Date.now()}`,
                    establishmentId: activeEstablishment.id,
                    name: newBranchData.name || 'فرع جديد',
                    city: newBranchData.city || 'الرياض',
                    district: newBranchData.district || 'حي النزهة',
                    areaSquareMeters: newBranchData.areaSquareMeters || 120,
                    employeesCount: newBranchData.employeesCount || 5,
                    nationalAddress: newBranchData.nationalAddress || 'المملكة العربية السعودية',
                    crNumber: newBranchData.crNumber,
                    coordinates: newBranchData.coordinates || { lat: 24.7136, lng: 46.6753 },
                    municipality: newBranchData.municipality || 'بلدية العليا الفرعية',
                    inspectionZoneDensity: newBranchData.inspectionZoneDensity || 'medium',
                    lastInspectionDate: newBranchData.lastInspectionDate || new Date().toISOString().split('T')[0],
                    activeCampaigns: newBranchData.activeCampaigns || ['حملة الامتثال البلدي']
                  };
                  setBranches(prev => [...prev, newBranch]);
                  showToast(`تمت إضافة الفرع بنجاح: ${newBranch.name}`);
                }}
                onRenewLicense={(licId) => {
                  const found = licenses.find(l => l.id === licId);
                  if (found) handleInstantRenewLicense(found);
                }}
                onOpenObjectionModal={(viol) => setObjectionViolation(viol)}
                onConsultSpecialist={(topic) => {
                  setIsAIOpen(true);
                  showToast(`جاري استشارة سبّاق الذكي: ${topic}`);
                }}
                showToast={showToast}
              />
            )}

            {/* VIEW: Proactive Risk Center & Violations */}
            {activeTab === 'risk_center' && (
              <RiskCenter
                establishment={activeEstablishment}
                branches={branches}
                licenses={licenses}
                documents={documents}
                violations={violations}
                orders={orders}
                onRenewLicense={(licId) => {
                  const found = licenses.find(l => l.id === licId);
                  if (found) handleInstantRenewLicense(found);
                }}
                onUploadDoc={() => setActiveTab('company_documents')}
                onOpenObjectionModal={(viol) => setObjectionViolation(viol)}
                onConsultSpecialist={(topic) => {
                  setIsAIOpen(true);
                  showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
                }}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* VIEW: Unified Digital File & Profile */}
            {activeTab === 'profile' && (
              <EstablishmentProfile
                establishment={activeEstablishment}
                branches={branches}
                documents={documents}
                onUpdateEstablishment={(updated) => {
                  setEstablishments(prev => prev.map(e => e.id === updated.id ? updated : e));
                  showToast('تم حفظ بيانات المنشأة بنجاح.');
                }}
                onAddBranch={(newBranch) => {
                  const b: Branch = {
                    id: `branch-${Date.now()}`,
                    establishmentId: activeEstablishment.id,
                    name: newBranch.name || 'فرع جديد',
                    city: newBranch.city || activeEstablishment.city,
                    district: newBranch.district || 'حي جديد',
                    areaSquareMeters: newBranch.areaSquareMeters || 100,
                    nationalAddress: newBranch.nationalAddress || 'المملكة العربية السعودية',
                    crNumber: newBranch.crNumber,
                    employeesCount: newBranch.employeesCount || 2,
                    isMainBranch: false,
                  };
                  setBranches(prev => [...prev, b]);
                  showToast(`تمت إضافة الفرع «${b.name}» بنجاح.`);
                }}
                onUploadDocument={(newDoc) => {
                  const d: DocumentItem = {
                    id: `doc-${Date.now()}`,
                    establishmentId: activeEstablishment.id,
                    title: newDoc.title || 'مستند رسمي',
                    category: newDoc.category || 'commercial',
                    status: 'valid',
                    expiryDate: newDoc.expiryDate || '2027-12-30',
                    fileUrl: newDoc.fileUrl || '#',
                    fileSize: '1.4 MB',
                    isMandatory: true,
                    lastVerifiedAt: new Date().toISOString().split('T')[0],
                  };
                  setDocuments(prev => [d, ...prev]);
                  showToast(`تم حفظ المستند «${d.title}» في الأرشيف الرقمي.`);
                }}
                onScanDocumentAI={handleScanDocumentAI}
              />
            )}

            {/* VIEW: Orders Manager */}
            {activeTab === 'orders' && (
              <OrdersManager
                orders={orders}
                activeEstablishment={activeEstablishment}
                onApproveQuote={handleApproveQuote}
                onPayOrder={handlePayOrder}
                onSendSpecialistMessage={handleSendSpecialistMessage}
                onUploadMissingDoc={(orderId, docName) => {
                  showToast(`تم استلام المستند: ${docName}`);
                }}
              />
            )}

            {/* VIEW: Saudi Compliance Rules Registry */}
            {activeTab === 'rules' && (
              <ComplianceRulesRegistry rules={COMPLIANCE_RULES} />
            )}

            {/* VIEW: Sector Benchmark Dashboard (مقارنة متوسط القطاع) */}
            {activeTab === 'sector_benchmark' && (
              <SectorBenchmarkDashboard
                establishment={activeEstablishment}
                branches={branches}
                licenses={licenses}
                violations={violations}
                orders={orders}
                onRenewLicense={(licId) => {
                  const found = licenses.find(l => l.id === licId);
                  if (found) handleInstantRenewLicense(found);
                }}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                onConsultSpecialist={(topic) => {
                  setIsAIOpen(true);
                  showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
                }}
                showToast={showToast}
              />
            )}

            {/* VIEW: Smart Proactive Alerts Center (مركز التنبيه الذكي بالاستباق - 60، 30، 7 أيام) */}
            {activeTab === 'proactive_alerts' && (
              <div className="space-y-6">
                <SmartProactiveAlertsCenter
                  establishment={activeEstablishment}
                  licenses={licenses}
                  documents={documents}
                  branches={branches}
                  onInstantRenewLicense={handleInstantRenewLicense}
                  onOpenRenewalProposal={(doc) => {
                    setActiveTab('company_documents');
                    showToast(`تم فتح مسودة التجديد التلقائي لـ: ${doc.title}`);
                  }}
                  onConsultSpecialist={(topic) => {
                    setIsAIOpen(true);
                    showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
                  }}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  showToast={showToast}
                />
              </div>
            )}

            {/* VIEW: Team & Permissions Management (إدارة صلاحيات المنشأة وفريق العمل وسجل التدقيق) */}
            {activeTab === 'team_permissions' && (
              <div className="space-y-6">
                <TeamPermissionsManager
                  establishment={activeEstablishment}
                  branches={branches}
                  teamMembers={teamMembers}
                  activityLogs={activityLogs}
                  onAddMember={handleAddTeamMember}
                  onUpdateMember={handleUpdateTeamMember}
                  onDeleteMember={handleDeleteTeamMember}
                  onToggleMemberStatus={handleToggleMemberStatus}
                  onConsultSpecialist={(topic) => {
                    setIsAIOpen(true);
                    showToast(`جاري استشارة سبّاق الذكي بخصوص: ${topic}`);
                  }}
                  showToast={showToast}
                />
              </div>
            )}
          </>
        )}

      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onSubmitOrder={handleSubmitOrder}
        activeEstablishment={activeEstablishment}
      />

      {/* Goal Selector Modal ("ماذا تريد أن تنجز اليوم؟") */}
      <GoalSelectorModal
        isOpen={isGoalSelectorOpen}
        onClose={() => setIsGoalSelectorOpen(false)}
        onSelectGoal={handleSelectGoal}
        establishmentName={activeEstablishment.name}
      />

      {/* AI Assistant Modal ("اسأل سبّاق") */}
      <AskSabbaqAI
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        activeEstablishment={activeEstablishment}
        licenses={licenses}
        violations={violations}
      />

      {/* Smart Objection Letter Generator Modal */}
      <ObjectionModal
        isOpen={!!objectionViolation}
        onClose={() => setObjectionViolation(null)}
        violation={objectionViolation}
        establishment={activeEstablishment}
      />

      {/* User Login & Register Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />

      {/* Global Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-white font-bold font-['Cairo'] text-sm mb-1">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>منصة سبّاق الامتثال (Sabbaq Compliance)</span>
            </div>
            <p className="text-[11px] text-slate-500">
              المنصة الوطنية الموحدة لإدارة التراخيص والمستندات الحكومية، وحساب الرسوم، والرصد الوقائي للمخالفات.
            </p>
          </div>

          <div className="text-[11px] text-slate-500">
            جميع الحقوق محفوظة © 2026 • متوافق مع لوائح التجارة، بلدي، الدفاع المدني، وقوى
          </div>
        </div>
      </footer>

      </div>

    </div>
  );
}

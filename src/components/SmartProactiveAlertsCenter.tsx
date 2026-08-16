import React, { useState, useMemo } from 'react';
import { 
  Bell, 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  RotateCw, 
  CheckCircle2, 
  FileText, 
  Send, 
  ExternalLink, 
  Filter, 
  Calendar, 
  Download, 
  Info, 
  Zap, 
  ArrowLeft,
  ChevronRight,
  Printer,
  Share2,
  Check,
  RefreshCw,
  Building2,
  Layers
} from 'lucide-react';
import { 
  Establishment, 
  License, 
  DocumentItem, 
  Branch, 
  ProactiveAlertItem,
  ProactiveAlertWindow,
  CustomerGoalType
} from '../types';
import { 
  analyzeEstablishmentProactiveAlerts, 
  buildProactiveWhatsAppMessage 
} from '../utils/proactiveAlertEngine';
import { formatSAR } from '../utils/complianceEngine';

interface SmartProactiveAlertsCenterProps {
  establishment: Establishment;
  licenses: License[];
  documents: DocumentItem[];
  branches: Branch[];
  onInstantRenewLicense: (license: License) => void;
  onOpenRenewalProposal?: (docItem: DocumentItem) => void;
  onConsultSpecialist?: (topic: string) => void;
  onNavigateToTab?: (tab: string) => void;
  showToast: (msg: string) => void;
}

export const SmartProactiveAlertsCenter: React.FC<SmartProactiveAlertsCenterProps> = ({
  establishment,
  licenses,
  documents,
  branches,
  onInstantRenewLicense,
  onOpenRenewalProposal,
  onConsultSpecialist,
  onNavigateToTab,
  showToast,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | ProactiveAlertWindow>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [isRescanning, setIsRescanning] = useState(false);
  const [copiedAlertId, setCopiedAlertId] = useState<string | null>(null);

  // Compute proactive alerts report
  const alertSummary = useMemo(() => {
    return analyzeEstablishmentProactiveAlerts(
      establishment,
      licenses,
      documents,
      branches
    );
  }, [establishment, licenses, documents, branches]);

  // Filtered items based on window, search, and branch
  const filteredItems = useMemo(() => {
    return alertSummary.items.filter(item => {
      // Filter by alert window
      if (activeFilter !== 'all' && item.alertWindow !== activeFilter) {
        return false;
      }
      // Filter by branch
      if (selectedBranchId !== 'all' && item.branchId !== selectedBranchId) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesAuth = item.authority.toLowerCase().includes(q);
        const matchesNum = item.documentNumber.toLowerCase().includes(q);
        const matchesBranch = (item.branchName || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesAuth && !matchesNum && !matchesBranch) {
          return false;
        }
      }
      return true;
    });
  }, [alertSummary, activeFilter, selectedBranchId, searchQuery]);

  // Simulate AI Rescan
  const handleRescan = () => {
    setIsRescanning(true);
    setTimeout(() => {
      setIsRescanning(false);
      showToast(`تم اكتمال الفحص الذكي: تم تحليل ${alertSummary.totalAnalyzed} وثيقة وترخيص بنجاح.`);
    }, 900);
  };

  // Handle WhatsApp Notification share
  const handleSendWhatsApp = (item: ProactiveAlertItem) => {
    const encoded = buildProactiveWhatsAppMessage(item, establishment);
    const phone = establishment.contactPhone || '0500000000';
    const cleanPhone = phone.replace(/^0/, '966').replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(url, '_blank');
    showToast(`تم فتح تطبيق واتساب لإرسال الإشعار الاستباقي للرقم ${phone}`);
  };

  // Handle Copy Alert Text
  const handleCopyAlert = (item: ProactiveAlertItem) => {
    const text = `${item.title} (${item.authority}) - رقم: ${item.documentNumber}\nتاريخ الانتهاء: ${item.expiryDate} (متبقي ${item.daysRemaining} يوم)\nالتوصية: ${item.proactiveAdvice}`;
    navigator.clipboard.writeText(text);
    setCopiedAlertId(item.id);
    showToast('تم نسخ نص الإشعار الاستباقي إلى الحافظة.');
    setTimeout(() => setCopiedAlertId(null), 2500);
  };

  // Find underlying object for quick action
  const handleActionClick = (item: ProactiveAlertItem) => {
    if (item.sourceType === 'license') {
      const lic = licenses.find(l => l.id === item.sourceId);
      if (lic) {
        onInstantRenewLicense(lic);
        return;
      }
    } else {
      const doc = documents.find(d => d.id === item.sourceId);
      if (doc) {
        if ((doc.isRecurring || doc.category === 'lease_contract' || doc.renewalDraftProposal) && onOpenRenewalProposal) {
          onOpenRenewalProposal(doc);
          return;
        }
        if (onNavigateToTab) {
          onNavigateToTab('company_documents');
          showToast(`تم الانتقال لمحفظة المستندات لمتابعة «${doc.title}».`);
          return;
        }
      }
    }

    if (onConsultSpecialist) {
      onConsultSpecialist(`تجديد ومتابعة ${item.title} رقم ${item.documentNumber}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Hero Card with AI Pulse & Statistics */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-500/30 shadow-xl relative overflow-hidden">
        {/* Background decorative glows */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/25 border border-indigo-400/40">
                <Bell className="w-7 h-7 text-amber-300 animate-bounce" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-black font-['Cairo'] text-white">
                    نظام «التنبيه الذكي بالاستباق»
                  </h2>
                  <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[11px] px-2.5 py-0.5 rounded-full shadow-xs">
                    محرك التنبؤ 60 / 30 / 7 أيام
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                  يقوم الذكاء الاصطناعي بفحص دوري لتواريخ انتهاء جميع التراخيص والسجلات والعقود والمستندات، وتوليد إشعارات بصرية استباقية قبل <span className="text-amber-300 font-bold">60 يوماً</span> (للتخطيط والميزانية)، و<span className="text-amber-400 font-bold">30 يوماً</span> (لبدء الإجراءات الحكومية)، و<span className="text-rose-300 font-bold">7 أيام</span> (للسداد الفوري وتفادي الغرامات).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
              <button
                type="button"
                onClick={handleRescan}
                disabled={isRescanning}
                className="bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-indigo-400/30 transition-all flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                title="إعادة فحص التواريخ والمستندات الآن بالذكاء الاصطناعي"
              >
                <RefreshCw className={`w-4 h-4 ${isRescanning ? 'animate-spin text-amber-300' : ''}`} />
                <span>{isRescanning ? 'جاري الفحص الذكي...' : 'إعادة الفحص الذكي الآن'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
                title="طباعة جدول التنبيهات الاستباقية"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden sm:inline">طباعة التقرير</span>
              </button>
            </div>
          </div>

          {/* 4 Multi-Milestone Stat Pills (60d / 30d / 7d / Expired) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {/* Milestone: 7 Days (Critical) */}
            <div 
              onClick={() => setActiveFilter(activeFilter === '7_days' ? 'all' : '7_days')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                activeFilter === '7_days' 
                  ? 'bg-rose-500/25 border-rose-400 text-white ring-2 ring-rose-400/50 shadow-lg' 
                  : 'bg-slate-800/60 hover:bg-slate-800 border-rose-500/30 text-rose-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-300 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  إنذار حرج (خلال 7 أيام)
                </span>
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {alertSummary.count7Days}
                </span>
                <span className="text-[10px] text-rose-200/80">سداد وتجديد فوري</span>
              </div>
            </div>

            {/* Milestone: 30 Days (Operational) */}
            <div 
              onClick={() => setActiveFilter(activeFilter === '30_days' ? 'all' : '30_days')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                activeFilter === '30_days' 
                  ? 'bg-amber-500/25 border-amber-400 text-white ring-2 ring-amber-400/50 shadow-lg' 
                  : 'bg-slate-800/60 hover:bg-slate-800 border-amber-500/30 text-amber-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-300">
                  إنذار تشغيلي (خلال 30 يوماً)
                </span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {alertSummary.count30Days}
                </span>
                <span className="text-[10px] text-amber-200/80">تجهيز المعاملات</span>
              </div>
            </div>

            {/* Milestone: 60 Days (Early Forecast) */}
            <div 
              onClick={() => setActiveFilter(activeFilter === '60_days' ? 'all' : '60_days')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                activeFilter === '60_days' 
                  ? 'bg-indigo-500/30 border-indigo-400 text-white ring-2 ring-indigo-400/50 shadow-lg' 
                  : 'bg-slate-800/60 hover:bg-slate-800 border-indigo-500/30 text-indigo-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-300">
                  إنذار مبكر (خلال 60 يوماً)
                </span>
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {alertSummary.count60Days}
                </span>
                <span className="text-[10px] text-indigo-200/80">تخطيط الميزانية</span>
              </div>
            </div>

            {/* Milestone: Expired (Overdue) */}
            <div 
              onClick={() => setActiveFilter(activeFilter === 'expired' ? 'all' : 'expired')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                activeFilter === 'expired' 
                  ? 'bg-red-700/40 border-red-400 text-white ring-2 ring-red-400/50 shadow-lg' 
                  : 'bg-slate-800/60 hover:bg-slate-800 border-red-500/30 text-red-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-red-300">
                  منتهية الصلاحية
                </span>
                <ShieldAlert className="w-4 h-4 text-red-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {alertSummary.countExpired}
                </span>
                <span className="text-[10px] text-red-300/80">مخالفة وغرامات</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Filter Bar & Search Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Milestone Tabs Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>كافة التنبيهات</span>
              <span className="mr-1.5 px-1.5 py-0.5 rounded-full bg-slate-700 text-white text-[10px] font-mono">
                {alertSummary.totalAlerts}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('7_days')}
              className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeFilter === '7_days'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
              <span>تنبيهات 7 أيام</span>
              <span className="mr-1 px-1.5 py-0.2 rounded-full bg-red-200 text-red-900 text-[10px] font-mono">
                {alertSummary.count7Days}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('30_days')}
              className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeFilter === '30_days'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <span>تنبيهات 30 يوماً</span>
              <span className="mr-1 px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 text-[10px] font-mono">
                {alertSummary.count30Days}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('60_days')}
              className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeFilter === '60_days'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
              }`}
            >
              <span>تنبيهات 60 يوماً</span>
              <span className="mr-1 px-1.5 py-0.2 rounded-full bg-indigo-200 text-indigo-900 text-[10px] font-mono">
                {alertSummary.count60Days}
              </span>
            </button>

            {alertSummary.countExpired > 0 && (
              <button
                type="button"
                onClick={() => setActiveFilter('expired')}
                className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                  activeFilter === 'expired'
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200'
                }`}
              >
                <span>المنتهية</span>
                <span className="mr-1 px-1.5 py-0.2 rounded-full bg-rose-200 text-rose-900 text-[10px] font-mono">
                  {alertSummary.countExpired}
                </span>
              </button>
            )}
          </div>

          {/* Search and Branch Filter */}
          <div className="flex items-center gap-2">
            {branches.length > 1 && (
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="all">كافة الفروع ({branches.length})</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            )}

            <div className="relative flex-1 md:w-56">
              <input
                type="text"
                placeholder="بحث بالاسم أو الرقم أو الجهة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl pr-8 pl-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Proactive Alerts Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-2xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100 shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-extrabold text-slate-900 text-lg font-['Cairo']">
              لا توجد تنبيهات استباقية مطابقة للفلتر المحدد
            </h3>
            <p className="text-xs text-slate-500">
              جميع التراخيص والوثائق المسجلة ضمن هذه الشريحة سارية وتتم متابعتها بشكل دوري عبر محرك الاستباق الذكي.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setActiveFilter('all'); setSearchQuery(''); setSelectedBranchId('all'); }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            إعادة تعيين الفلاتر
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const is7Days = item.alertWindow === '7_days';
            const is30Days = item.alertWindow === '30_days';
            const is60Days = item.alertWindow === '60_days';
            const isExpired = item.alertWindow === 'expired';

            // Calculate Visual Progress Indicator on the 60->30->7 Timeline
            let progressPercent = 100;
            if (item.daysRemaining <= 0) progressPercent = 100;
            else if (item.daysRemaining <= 7) progressPercent = 85;
            else if (item.daysRemaining <= 30) progressPercent = 55;
            else if (item.daysRemaining <= 60) progressPercent = 25;
            else progressPercent = 10;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-all duration-200 hover:shadow-md flex flex-col justify-between overflow-hidden relative group ${
                  isExpired 
                    ? 'border-rose-300 bg-rose-50/20' 
                    : is7Days 
                    ? 'border-red-300 ring-1 ring-red-200 shadow-xs' 
                    : is30Days 
                    ? 'border-amber-200' 
                    : 'border-indigo-100'
                }`}
              >
                {/* Visual Top Ribbon Color */}
                <div className={`h-1.5 w-full ${
                  isExpired 
                    ? 'bg-rose-600' 
                    : is7Days 
                    ? 'bg-red-500' 
                    : is30Days 
                    ? 'bg-amber-500' 
                    : 'bg-indigo-500'
                }`} />

                <div className="p-4 sm:p-5 space-y-3.5">
                  {/* Top Bar: Alert Window Badge & Authority */}
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                      isExpired 
                        ? 'bg-rose-100 text-rose-800 border-rose-300' 
                        : is7Days 
                        ? 'bg-red-500 text-white border-red-600 font-black shadow-2xs animate-pulse' 
                        : is30Days 
                        ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' 
                        : 'bg-indigo-50 text-indigo-900 border-indigo-200'
                    }`}>
                      {is7Days && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>}
                      <span>{item.alertStageLabel}</span>
                    </span>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                      <span>{item.authorityLogo}</span>
                      <span className="truncate max-w-[120px]">{item.authority}</span>
                    </div>
                  </div>

                  {/* Document / License Title & Metadata */}
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm leading-snug group-hover:text-indigo-700 transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                      <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 border border-slate-200 font-bold">
                        #{item.documentNumber}
                      </span>
                      {item.branchName && (
                        <span className="text-slate-600 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span>{item.branchName}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Timeline Horizon Indicator (60d -> 30d -> 7d) */}
                  <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">تاريخ الانتهاء:</span>
                      <span className="font-mono font-bold text-slate-800">{item.expiryDate}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">المتبقي للصلاحية:</span>
                      <span className={`font-mono font-black ${item.countdownColor}`}>
                        {item.daysRemaining < 0 
                          ? `منتهي منذ ${Math.abs(item.daysRemaining)} يوماً` 
                          : `متبقي ${item.daysRemaining} يوماً`}
                      </span>
                    </div>

                    {/* Proactive Horizon Milestones Visual Bar */}
                    <div className="pt-1">
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden flex">
                        <div 
                          className={`h-full transition-all duration-500 ${
                            isExpired ? 'bg-rose-600' : is7Days ? 'bg-red-500' : is30Days ? 'bg-amber-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-1">
                        <span className={is60Days ? 'text-indigo-600 font-bold' : ''}>60 يوماً</span>
                        <span className={is30Days ? 'text-amber-600 font-bold' : ''}>30 يوماً</span>
                        <span className={is7Days ? 'text-red-600 font-bold' : ''}>7 أيام</span>
                        <span className={isExpired ? 'text-rose-700 font-bold' : ''}>0 (منتهي)</span>
                      </div>
                    </div>
                  </div>

                  {/* Smart Proactive Advice Box */}
                  <div className={`p-2.5 rounded-xl text-xs space-y-1 border ${
                    isExpired 
                      ? 'bg-rose-100/60 border-rose-200 text-rose-900' 
                      : is7Days 
                      ? 'bg-red-50 border-red-200 text-red-900 font-medium' 
                      : is30Days 
                      ? 'bg-amber-50 border-amber-200 text-amber-900' 
                      : 'bg-indigo-50/60 border-indigo-100 text-indigo-900'
                  }`}>
                    <div className="flex items-center gap-1.5 font-bold text-[11px]">
                      <Sparkles className={`w-3.5 h-3.5 ${
                        is7Days ? 'text-red-600' : is30Days ? 'text-amber-600' : 'text-indigo-600'
                      }`} />
                      <span>توجيه الاستباق الذكي:</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      {item.proactiveAdvice}
                    </p>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleActionClick(item)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-black shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isExpired || is7Days
                          ? 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white'
                          : is30Days
                          ? 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      <span>{item.recommendedAction}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendWhatsApp(item)}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-200 shadow-2xs transition-colors cursor-pointer"
                      title="إرسال إشعار استباقي عبر واتساب للمسؤول"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyAlert(item)}
                      className="p-2 bg-white hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 shadow-2xs transition-colors cursor-pointer"
                      title="نسخ نص الإشعار"
                    >
                      {copiedAlertId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {onConsultSpecialist && (
                    <button
                      type="button"
                      onClick={() => onConsultSpecialist(`متطلبات ورسوم تجديد ${item.title} رقم ${item.documentNumber}`)}
                      className="w-full text-center text-[11px] font-bold text-slate-500 hover:text-indigo-700 transition-colors py-0.5 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>استشارة سبّاق لمعرفة المتطلبات والرسوم</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

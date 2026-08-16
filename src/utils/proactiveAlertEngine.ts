import { 
  License, 
  DocumentItem, 
  Establishment, 
  Branch, 
  ProactiveAlertItem, 
  ProactiveAlertSummary,
  ProactiveAlertWindow
} from '../types';

/**
 * Calculates accurate remaining days from today until expiry date (YYYY-MM-DD)
 */
export function getDaysRemainingFromDate(expiryDateStr: string, baseDate: Date = new Date()): number {
  if (!expiryDateStr) return 999;
  const expiry = new Date(expiryDateStr);
  if (isNaN(expiry.getTime())) return 999;
  
  // Set times to midnight for clean integer day calculation
  const todayMidnight = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const expiryMidnight = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  
  const diffTime = expiryMidnight.getTime() - todayMidnight.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Comprehensive Smart Proactive Alert Engine (التنبيه الذكي بالاستباق - 60، 30، 7 أيام)
 * Analyzes all licenses and company documents and categorizes by warning milestones.
 */
export function analyzeEstablishmentProactiveAlerts(
  establishment: Establishment,
  licenses: License[],
  documents: DocumentItem[],
  branches: Branch[] = [],
  baseDate: Date = new Date()
): ProactiveAlertSummary {
  const estLicenses = licenses.filter(l => l.establishmentId === establishment.id);
  const estDocs = documents.filter(d => d.establishmentId === establishment.id);

  const alertItems: ProactiveAlertItem[] = [];
  const processedKeys = new Set<string>();

  // 1. Process Licenses
  for (const lic of estLicenses) {
    const days = lic.daysRemaining !== undefined 
      ? lic.daysRemaining 
      : getDaysRemainingFromDate(lic.expiryDate, baseDate);
    
    // Check if within our alert horizons: <= 60 days (including expired)
    let alertWindow: ProactiveAlertWindow = 'safe';
    let urgencyLevel: 'critical' | 'high' | 'medium' | 'info' = 'info';
    let alertStageLabel = 'سارٍ ومنتظم';
    let badgeBg = 'bg-slate-100';
    let badgeText = 'text-slate-700';
    let badgeBorder = 'border-slate-200';
    let countdownColor = 'text-slate-700';
    let proactiveAdvice = '';
    let recommendedAction = 'متابعة دورية';

    if (days < 0) {
      alertWindow = 'expired';
      urgencyLevel = 'critical';
      alertStageLabel = 'منتهي الصلاحية (مطلوب إجراء فوري)';
      badgeBg = 'bg-rose-100';
      badgeText = 'text-rose-900';
      badgeBorder = 'border-rose-300';
      countdownColor = 'text-rose-700 font-black';
      proactiveAdvice = `الترخيص منتهي منذ ${Math.abs(days)} يوماً. النشاط التجاري معرض للإغلاق الفوري وتراكم الغرامات اليومية. يرجى تجديده الآن.`;
      recommendedAction = 'تجديد الترخيص فوراً وسداد الرسوم';
    } else if (days <= 7) {
      alertWindow = '7_days';
      urgencyLevel = 'critical';
      alertStageLabel = 'إنذار حرج جداً (خلال 7 أيام)';
      badgeBg = 'bg-red-500 text-white';
      badgeText = 'text-white font-black';
      badgeBorder = 'border-red-600 shadow-sm animate-pulse';
      countdownColor = 'text-red-600 font-black';
      proactiveAdvice = `متبقي ${days} أيام فقط على انتهاء الترخيص. هذه المرحلة تتطلب سداد الفاتورة وإصدار الترخيص المحدث فوراً لتجنب وقف السجل.`;
      recommendedAction = 'اعتماد السداد والتجديد الفوري';
    } else if (days <= 30) {
      alertWindow = '30_days';
      urgencyLevel = 'high';
      alertStageLabel = 'إنذار استباقي تشغيلي (خلال 30 يوماً)';
      badgeBg = 'bg-amber-100';
      badgeText = 'text-amber-900 font-bold';
      badgeBorder = 'border-amber-300';
      countdownColor = 'text-amber-700 font-bold';
      proactiveAdvice = `متبقي ${days} يوماً على الانتهاء. فترة الـ 30 يوماً هي التوقيت المثالي لبدء إجراءات المنصات الحكومية وتجهيز متطلبات الفحص والاعتمادات.`;
      recommendedAction = 'بدء إجراءات التجديد وتجهيز المتطلبات';
    } else if (days <= 60) {
      alertWindow = '60_days';
      urgencyLevel = 'medium';
      alertStageLabel = 'إنذار استباقي مبكر (خلال 60 يوماً)';
      badgeBg = 'bg-indigo-50';
      badgeText = 'text-indigo-900 font-semibold';
      badgeBorder = 'border-indigo-200';
      countdownColor = 'text-indigo-700 font-semibold';
      proactiveAdvice = `متبقي ${days} يوماً على الانتهاء. إشعار استباقي لتخطيط الميزانية وجمع الفحوصات والشهادات الفرعية قبل الدخول في فترة الضغط.`;
      recommendedAction = 'التخطيط المالي وتجهيز الوثائق المساندة';
    }

    if (alertWindow !== 'safe') {
      const branch = branches.find(b => b.id === lic.branchId);
      const uniqueKey = `license-${lic.id}`;
      processedKeys.add(uniqueKey);

      alertItems.push({
        id: `alert-lic-${lic.id}`,
        sourceType: 'license',
        sourceId: lic.id,
        establishmentId: establishment.id,
        branchId: lic.branchId,
        branchName: lic.branchName || branch?.name || 'المقر الرئيسي',
        title: lic.name,
        authority: lic.authority,
        authorityLogo: lic.authorityLogo || '🏛️',
        documentNumber: lic.licenseNumber,
        issueDate: lic.issueDate,
        expiryDate: lic.expiryDate,
        daysRemaining: days,
        alertWindow,
        urgencyLevel,
        category: 'license',
        costGovEstimated: lic.costGov,
        costSabbaqEstimated: lic.costSabbaq,
        isMandatory: lic.isMandatory !== false,
        recommendedAction,
        proactiveAdvice,
        alertStageLabel,
        countdownColor,
        badgeBg,
        badgeText,
        badgeBorder,
        notificationChannels: ['in_app', 'whatsapp', 'email'],
        lastNotifiedAt: new Date().toISOString().split('T')[0]
      });
    }
  }

  // 2. Process Company Documents Vault (e.g. Ejar lease contracts, Balady docs, Safety certs, GOSI, etc.)
  for (const doc of estDocs) {
    // Avoid double counting if exact same doc number already tracked by license
    const docDays = doc.daysRemaining !== undefined 
      ? doc.daysRemaining 
      : getDaysRemainingFromDate(doc.expiryDate, baseDate);

    // Skip if already in licenses with exact same document number
    const alreadyTracked = alertItems.some(
      a => a.documentNumber === doc.documentNumber && a.authority === doc.authority
    );
    if (alreadyTracked) continue;

    let alertWindow: ProactiveAlertWindow = 'safe';
    let urgencyLevel: 'critical' | 'high' | 'medium' | 'info' = 'info';
    let alertStageLabel = 'سارٍ ومنتظم';
    let badgeBg = 'bg-slate-100';
    let badgeText = 'text-slate-700';
    let badgeBorder = 'border-slate-200';
    let countdownColor = 'text-slate-700';
    let proactiveAdvice = '';
    let recommendedAction = 'متابعة دورية';

    const isContract = doc.category === 'lease_contract' || doc.isRecurring || !!doc.renewalDraftProposal;

    if (docDays < 0) {
      alertWindow = 'expired';
      urgencyLevel = 'critical';
      alertStageLabel = 'مستند منتهي الصلاحية';
      badgeBg = 'bg-rose-100';
      badgeText = 'text-rose-900';
      badgeBorder = 'border-rose-300';
      countdownColor = 'text-rose-700 font-black';
      proactiveAdvice = isContract 
        ? `العقد منتهي منذ ${Math.abs(docDays)} يوماً. يجب اعتماد مسودة التجديد أو التحديث فوراً لتجنب إيقاف الخدمات البلدية المرتبطة به.`
        : `المستند منتهي الصلاحية منذ ${Math.abs(docDays)} يوماً. يلزم التحديث الفوري لتفادي تعطل المعاملات الحكومية.`;
      recommendedAction = isContract ? 'اعتماد مسودة التجديد التلقائي' : 'رفع النسخة المجددة للمستند';
    } else if (docDays <= 7) {
      alertWindow = '7_days';
      urgencyLevel = 'critical';
      alertStageLabel = 'إنذار حرج جداً (خلال 7 أيام)';
      badgeBg = 'bg-red-500 text-white';
      badgeText = 'text-white font-black';
      badgeBorder = 'border-red-600 shadow-sm animate-pulse';
      countdownColor = 'text-red-600 font-black';
      proactiveAdvice = isContract
        ? `متبقي ${docDays} أيام على انتهاء العقد. تم تجهيز مسودة التجديد التلقائي للاعتماد الفوري عبر شبكة إيجار.`
        : `متبقي ${docDays} أيام فقط. يرجى تجديد الوثيقة لتفادي تعليق ملف المنشأة.`;
      recommendedAction = isContract ? 'اعتماد مسودة التجديد الفوري' : 'بدء التجديد العاجل';
    } else if (docDays <= 30) {
      alertWindow = '30_days';
      urgencyLevel = 'high';
      alertStageLabel = 'إنذار استباقي تشغيلي (خلال 30 يوماً)';
      badgeBg = 'bg-amber-100';
      badgeText = 'text-amber-900 font-bold';
      badgeBorder = 'border-amber-300';
      countdownColor = 'text-amber-700 font-bold';
      proactiveAdvice = isContract
        ? `متبقي ${docDays} يوماً على انتهاء العقد. قام النظام بصياغة مسودة تجديد ذكية جاهزة للمراجعة وتحديد الشروط المالية.`
        : `متبقي ${docDays} يوماً على الانتهاء. جهز متطلبات التجديد والوثائق المساندة مسبقاً.`;
      recommendedAction = isContract ? 'استعراض وتعديل مسودة التجديد' : 'تجهيز متطلبات التجديد';
    } else if (docDays <= 60) {
      alertWindow = '60_days';
      urgencyLevel = 'medium';
      alertStageLabel = 'إنذار استباقي مبكر (خلال 60 يوماً)';
      badgeBg = 'bg-indigo-50';
      badgeText = 'text-indigo-900 font-semibold';
      badgeBorder = 'border-indigo-200';
      countdownColor = 'text-indigo-700 font-semibold';
      proactiveAdvice = `متبقي ${docDays} يوماً على انتهاء المستند. تنبيه مبكر للمتابعة والتخطيط المالي وتفادي انتهاء الصلاحية المفاجئ.`;
      recommendedAction = 'مراجعة الميزانية والتخطيط للتجديد';
    }

    if (alertWindow !== 'safe') {
      const branch = branches.find(b => b.id === doc.branchId);

      alertItems.push({
        id: `alert-doc-${doc.id}`,
        sourceType: 'document',
        sourceId: doc.id,
        establishmentId: establishment.id,
        branchId: doc.branchId,
        branchName: doc.branchName || branch?.name || 'المقر الرئيسي',
        title: doc.title,
        authority: doc.authority || 'الجهة المصدرة',
        authorityLogo: isContract ? '📄' : '📁',
        documentNumber: doc.documentNumber,
        issueDate: doc.issueDate,
        expiryDate: doc.expiryDate,
        daysRemaining: docDays,
        alertWindow,
        urgencyLevel,
        category: doc.category,
        costGovEstimated: doc.renewalDraftProposal?.proposedAnnualAmountSAR,
        isMandatory: doc.isMandatory !== false,
        isRecurring: doc.isRecurring,
        renewalDraftProposal: doc.renewalDraftProposal,
        recommendedAction,
        proactiveAdvice,
        alertStageLabel,
        countdownColor,
        badgeBg,
        badgeText,
        badgeBorder,
        notificationChannels: doc.alertConfig?.channels || ['in_app', 'whatsapp', 'email'],
        lastNotifiedAt: doc.alertConfig?.lastAlertSentAt || new Date().toISOString().split('T')[0]
      });
    }
  }

  // Sort: Most urgent (lowest daysRemaining) first
  alertItems.sort((a, b) => a.daysRemaining - b.daysRemaining);

  const count60Days = alertItems.filter(i => i.alertWindow === '60_days').length;
  const count30Days = alertItems.filter(i => i.alertWindow === '30_days').length;
  const count7Days = alertItems.filter(i => i.alertWindow === '7_days').length;
  const countExpired = alertItems.filter(i => i.alertWindow === 'expired').length;

  return {
    totalAnalyzed: estLicenses.length + estDocs.length,
    totalAlerts: alertItems.length,
    count60Days,
    count30Days,
    count7Days,
    countExpired,
    criticalUrgentCount: count7Days + countExpired,
    items: alertItems,
  };
}

/**
 * Builds formatted WhatsApp message text for a specific proactive alert
 */
export function buildProactiveWhatsAppMessage(
  alert: ProactiveAlertItem, 
  establishment: Establishment
): string {
  const urgencyWord = alert.daysRemaining <= 7 ? '🚨 تنبيه استباقي عاجل جداً' : alert.daysRemaining <= 30 ? '⚠️ تنبيه استباقي تشغيلي' : 'ℹ️ تنبيه استباقي مبكر';
  
  const text = `${urgencyWord} - منصة سبّاق للامتثال
--------------------------------
المنشأة: ${establishment.name}
الوثيقة / الترخيص: ${alert.title}
الجهة: ${alert.authority}
الفرع: ${alert.branchName || 'الرئيسي'}
رقم الوثيقة: ${alert.documentNumber}
تاريخ الانتهاء: ${alert.expiryDate}
الحالة: متبقي (${alert.daysRemaining > 0 ? alert.daysRemaining + ' يوماً' : 'منتهي الصلاحية'})
--------------------------------
التوصية الذكية:
${alert.proactiveAdvice}

الإجراء المقترح: ${alert.recommendedAction}
يمكنك التجديد ومتابعة الطلب عبر منصة سبّاق: https://sabbaq.sa`;

  return encodeURIComponent(text);
}

import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronRight, 
  ChevronLeft, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  ShieldAlert, 
  RotateCw, 
  Sparkles,
  Filter,
  ExternalLink,
  Info,
  Building,
  ArrowLeft
} from 'lucide-react';
import { License, DocumentItem, ComplianceViolation, Establishment } from '../types';
import { formatSAR } from '../utils/complianceEngine';

export interface CalendarEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: 'license_expiry' | 'document_expiry' | 'violation_objection_deadline' | 'inspection_scheduled';
  authority: string;
  status: 'expired' | 'urgent' | 'upcoming' | 'good';
  daysRemaining: number;
  cost?: number;
  originalItem?: License | DocumentItem | ComplianceViolation;
  description?: string;
  actionText?: string;
}

interface ComplianceCalendarProps {
  establishment: Establishment;
  licenses: License[];
  documents: DocumentItem[];
  violations: ComplianceViolation[];
  onRenewLicense?: (license: License) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const ComplianceCalendar: React.FC<ComplianceCalendarProps> = ({
  establishment,
  licenses,
  documents,
  violations,
  onRenewLicense,
  onNavigateToTab
}) => {
  // Current view date state - default to August 2026 as per platform context
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(7); // 0-indexed: 7 is August
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-15');
  const [filterType, setFilterType] = useState<'all' | 'license' | 'document' | 'violation'>('all');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null);

  // Month names in Arabic
  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const DAYS_OF_WEEK = [
    'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
  ];

  // Compile unified calendar events from licenses, documents, and violations
  const allEvents: CalendarEventItem[] = useMemo(() => {
    const events: CalendarEventItem[] = [];
    const today = new Date('2026-08-15');

    // 1. Licenses expiry dates
    licenses
      .filter(l => l.establishmentId === establishment.id && l.expiryDate)
      .forEach(lic => {
        const expDate = new Date(lic.expiryDate);
        const diffTime = expDate.getTime() - today.getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let status: 'expired' | 'urgent' | 'upcoming' | 'good' = 'good';
        if (days < 0) status = 'expired';
        else if (days <= 15) status = 'urgent';
        else if (days <= 45) status = 'upcoming';

        events.push({
          id: `lic-${lic.id}`,
          title: `انتهاء ترخيص: ${lic.name}`,
          date: lic.expiryDate,
          type: 'license_expiry',
          authority: lic.authority,
          status,
          daysRemaining: days,
          cost: lic.costGov + lic.costSabbaq,
          originalItem: lic,
          description: `الترخيص رقم (${lic.licenseNumber}) الصادر من ${lic.authority}. ${lic.notes || ''}`,
          actionText: 'تجديد فوري للترخيص'
        });
      });

    // 2. Documents expiry dates
    documents
      .filter(d => d.establishmentId === establishment.id && d.expiryDate)
      .forEach(doc => {
        const expDate = new Date(doc.expiryDate);
        const diffTime = expDate.getTime() - today.getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let status: 'expired' | 'urgent' | 'upcoming' | 'good' = 'good';
        if (days < 0) status = 'expired';
        else if (days <= 15) status = 'urgent';
        else if (days <= 45) status = 'upcoming';

        events.push({
          id: `doc-${doc.id}`,
          title: `تجديد مستند: ${doc.title}`,
          date: doc.expiryDate,
          type: 'document_expiry',
          authority: doc.category === 'safety' ? 'الدفاع المدني' : doc.category === 'municipal' ? 'أمانة المنطقة' : 'وزارة التجارة',
          status,
          daysRemaining: days,
          originalItem: doc,
          description: `المستند ${doc.isMandatory ? '(إلزامي)' : ''} ضمن الأرشيف الرقمي للمنشأة.`,
          actionText: 'تحديث المستند'
        });
      });

    // 3. Violations objection deadlines
    violations
      .filter(v => v.establishmentId === establishment.id && v.status !== 'rectified' && v.objectionDeadline)
      .forEach(viol => {
        const deadlineDate = new Date(viol.objectionDeadline);
        const diffTime = deadlineDate.getTime() - today.getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let status: 'expired' | 'urgent' | 'upcoming' | 'good' = 'urgent';
        if (days < 0) status = 'expired';
        else if (days <= 5) status = 'urgent';

        events.push({
          id: `viol-${viol.id}`,
          title: `مهلة الاعتراض: ${viol.title}`,
          date: viol.objectionDeadline,
          type: 'violation_objection_deadline',
          authority: viol.authority,
          status,
          daysRemaining: days,
          cost: viol.fineAmount,
          originalItem: viol,
          description: `آخر موعد لتقديم لائحة الاعتراض النظامية على المخالفة رقم (${viol.violationNumber}) تفادياً لاعتماد الغرامة قطيعاً.`,
          actionText: 'توليد لائحة الاعتراض'
        });
      });

    return events;
  }, [establishment.id, licenses, documents, violations]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return allEvents.filter(ev => {
      if (filterType === 'license') return ev.type === 'license_expiry';
      if (filterType === 'document') return ev.type === 'document_expiry';
      if (filterType === 'violation') return ev.type === 'violation_objection_deadline';
      return true;
    });
  }, [allEvents, filterType]);

  // Generate Days for Current Month Grid
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean; events: CalendarEventItem[] }[] = [];

    // Previous month filler days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevM = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
      const dateStr = `${prevY}-${String(prevM + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const dayEvents = filteredEvents.filter(e => e.date === dateStr);
      days.push({ dateStr, dayNum, isCurrentMonth: false, events: dayEvents });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = filteredEvents.filter(e => e.date === dateStr);
      days.push({ dateStr, dayNum: day, isCurrentMonth: true, events: dayEvents });
    }

    // Next month filler days to complete grid (42 cells: 6 weeks)
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      const nextM = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
      const dateStr = `${nextY}-${String(nextM + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEvents = filteredEvents.filter(e => e.date === dateStr);
      days.push({ dateStr, dayNum: i, isCurrentMonth: false, events: dayEvents });
    }

    return days;
  }, [currentYear, currentMonth, filteredEvents]);

  // Selected date events
  const selectedDateEvents = useMemo(() => {
    return filteredEvents.filter(e => e.date === selectedDate);
  }, [filteredEvents, selectedDate]);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleTodayClick = () => {
    setCurrentYear(2026);
    setCurrentMonth(7); // August
    setSelectedDate('2026-08-15');
  };

  // Month summary metrics
  const monthEvents = useMemo(() => {
    const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    return filteredEvents.filter(e => e.date.startsWith(monthPrefix));
  }, [filteredEvents, currentYear, currentMonth]);

  const urgentThisMonth = monthEvents.filter(e => e.status === 'expired' || e.status === 'urgent').length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-['Cairo'] flex items-center gap-2">
                <span>تقويم الامتثال والمواعيد النظامية (Compliance Calendar)</span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                  تحديث فوري
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                جدول زمني تفاعلي لتتبع استحقاقات التجديد، انتهاء الوثائق، ومواعيد الاعتراضات لـ {establishment.name}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Pills & Month Navigator */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Filter Pills */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterType === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الكل ({allEvents.length})
            </button>
            <button
              onClick={() => setFilterType('license')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterType === 'license' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              التراخيص
            </button>
            <button
              onClick={() => setFilterType('document')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterType === 'document' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الوثائق
            </button>
            <button
              onClick={() => setFilterType('violation')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterType === 'violation' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الاعتراضات
            </button>
          </div>

          {/* Month Stepper */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="الشهر السابق"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="text-xs font-bold text-slate-800 px-3 font-['Cairo'] min-w-[110px] text-center">
              {ARABIC_MONTHS[currentMonth]} {currentYear}
            </span>

            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="الشهر التالي"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={handleTodayClick}
              className="text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 px-2 py-1 rounded-lg border border-transparent hover:border-emerald-200 transition-colors mr-1"
            >
              اليوم
            </button>
          </div>

        </div>
      </div>

      {/* Main Grid & Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Calendar Grid (8 Columns) */}
        <div className="lg:col-span-8 space-y-3">
          
          {/* Day Names Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-600 pb-1 border-b border-slate-100">
            {DAYS_OF_WEEK.map((day, idx) => (
              <div key={idx} className="py-1">
                {day}
              </div>
            ))}
          </div>

          {/* 6-Week Calendar Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((dayObj, idx) => {
              const isSelected = dayObj.dateStr === selectedDate;
              const isToday = dayObj.dateStr === '2026-08-15';
              const hasExpired = dayObj.events.some(e => e.status === 'expired');
              const hasUrgent = dayObj.events.some(e => e.status === 'urgent');
              const hasUpcoming = dayObj.events.some(e => e.status === 'upcoming');
              const hasGood = dayObj.events.some(e => e.status === 'good');

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(dayObj.dateStr)}
                  className={`min-h-[85px] p-2 rounded-xl border text-right transition-all flex flex-col justify-between relative group ${
                    isSelected
                      ? 'bg-emerald-50/60 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                      : dayObj.isCurrentMonth
                      ? 'bg-slate-50/70 hover:bg-slate-100/80 border-slate-200/80'
                      : 'bg-slate-50/20 border-slate-100 text-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  {/* Top Day Number & Badges */}
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-bold font-mono rounded-md w-6 h-6 flex items-center justify-center ${
                        isToday
                          ? 'bg-emerald-600 text-white font-extrabold shadow-xs'
                          : isSelected
                          ? 'bg-slate-900 text-white'
                          : dayObj.isCurrentMonth
                          ? 'text-slate-800'
                          : 'text-slate-300'
                      }`}
                    >
                      {dayObj.dayNum}
                    </span>

                    {/* Indicator dots count */}
                    {dayObj.events.length > 0 && (
                      <span className="text-[10px] font-extrabold bg-slate-900/10 text-slate-700 px-1.5 py-0.2 rounded-full">
                        {dayObj.events.length}
                      </span>
                    )}
                  </div>

                  {/* Events Badges in Day Cell */}
                  <div className="space-y-1 w-full mt-1">
                    {dayObj.events.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded truncate border text-right ${
                          ev.status === 'expired'
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : ev.status === 'urgent'
                            ? 'bg-amber-100 text-amber-900 border-amber-200'
                            : ev.type === 'violation_objection_deadline'
                            ? 'bg-purple-100 text-purple-900 border-purple-200'
                            : 'bg-emerald-100 text-emerald-900 border-emerald-200'
                        }`}
                        title={`${ev.title} (${ev.authority})`}
                      >
                        {ev.title.replace('انتهاء ترخيص: ', '').replace('تجديد مستند: ', '')}
                      </div>
                    ))}
                    {dayObj.events.length > 2 && (
                      <div className="text-[9px] text-slate-500 font-bold pr-1">
                        +{dayObj.events.length - 2} مواعيد أخرى
                      </div>
                    )}
                  </div>

                  {/* Dot status alert */}
                  <div className="flex items-center gap-1 mt-0.5">
                    {hasExpired && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" title="يوجد موعد منتهي" />}
                    {hasUrgent && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="يوجد موعد عاجل" />}
                    {!hasExpired && !hasUrgent && (hasUpcoming || hasGood) && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>منتهي الصلاحية (مخالفة)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>عاجل (خلال 15 يوماً)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>سارٍ ومجدول</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                <span>مهلة اعتراض نظامية</span>
              </span>
            </div>

            <span className="text-[11px] text-slate-400 font-medium">
              * انقر على أي يوم لاستعراض تفاصيله وإجراءات التجديد
            </span>
          </div>

        </div>

        {/* Selected Date Details & Action Side Panel (4 Columns) */}
        <div className="lg:col-span-4 bg-slate-50/80 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          
          <div className="space-y-4">
            
            {/* Panel Title */}
            <div className="border-b border-slate-200/80 pb-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-500 font-semibold block">المواعيد المستحقة في:</span>
                <h3 className="font-bold text-slate-900 text-base font-['Cairo'] flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4 text-emerald-600" />
                  <span>{selectedDate}</span>
                  {selectedDate === '2026-08-15' && (
                    <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-md">
                      اليوم
                    </span>
                  )}
                </h3>
              </div>

              <span className="text-xs font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 shadow-2xs">
                {selectedDateEvents.length} مواعيد
              </span>
            </div>

            {/* Event List for Selected Date */}
            {selectedDateEvents.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-slate-200/60 space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-800 text-sm font-['Cairo']">لا توجد استحقاقات في هذا اليوم</h4>
                <p className="text-xs text-slate-500">
                  جميع التراخيص والمستندات سارية ولا تتطلب أي إجراءات تصحيحية في هذا التاريخ.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {selectedDateEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`bg-white p-4 rounded-xl border transition-all space-y-2.5 shadow-2xs hover:border-slate-400 ${
                      ev.status === 'expired'
                        ? 'border-rose-300 ring-1 ring-rose-300/30'
                        : ev.status === 'urgent'
                        ? 'border-amber-300 ring-1 ring-amber-300/30'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {ev.authority}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm font-['Cairo'] mt-1">
                          {ev.title}
                        </h4>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                          ev.status === 'expired'
                            ? 'bg-rose-100 text-rose-800'
                            : ev.status === 'urgent'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {ev.daysRemaining < 0
                          ? `منتهي (${Math.abs(ev.daysRemaining)} يوم)`
                          : ev.daysRemaining === 0
                          ? 'ينتهي اليوم'
                          : `متبقي ${ev.daysRemaining} يوم`}
                      </span>
                    </div>

                    {ev.description && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                        {ev.description}
                      </p>
                    )}

                    {ev.cost && (
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                        <span className="text-slate-500">التكلفة / الغرامة التقديرية:</span>
                        <strong className="font-bold text-slate-900 font-['Cairo']">
                          {formatSAR(ev.cost)}
                        </strong>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="pt-1">
                      {ev.type === 'license_expiry' && ev.originalItem && (
                        <button
                          onClick={() => onRenewLicense && onRenewLicense(ev.originalItem as License)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>تجديد فوري عبر سبّاق</span>
                        </button>
                      )}

                      {ev.type === 'document_expiry' && (
                        <button
                          onClick={() => onNavigateToTab && onNavigateToTab('profile')}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>رفع وتحديث المستند في الأرشيف</span>
                        </button>
                      )}

                      {ev.type === 'violation_objection_deadline' && (
                        <button
                          onClick={() => onNavigateToTab && onNavigateToTab('risk_center')}
                          className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>تقديم لائحة الاعتراض النظامية</span>
                        </button>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Bottom Month Overview Badge */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>استحقاقات شهر {ARABIC_MONTHS[currentMonth]}:</span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{monthEvents.length} مواعيد</span>
              {urgentThisMonth > 0 && (
                <span className="text-[10px] font-extrabold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md">
                  {urgentThisMonth} عاجل / منتهي
                </span>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowLeft, 
  CreditCard, 
  Upload, 
  MessageSquare, 
  Download, 
  ShieldCheck, 
  ExternalLink,
  ChevronRight,
  Send,
  Building2,
  Calendar,
  Sparkles,
  PieChart as PieChartIcon,
  Filter,
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend 
} from 'recharts';
import { MasterOrder, OrderItem, Establishment } from '../types';
import { getOrderStatusBadge, formatSAR } from '../utils/complianceEngine';

interface OrdersManagerProps {
  orders: MasterOrder[];
  activeEstablishment: Establishment;
  onApproveQuote: (orderId: string) => void;
  onPayOrder: (orderId: string) => void;
  onSendSpecialistMessage: (orderId: string, message: string) => void;
  onUploadMissingDoc: (orderId: string, docName: string) => void;
}

type StatusCategoryKey = 'review' | 'paid' | 'in_progress' | 'completed';

interface StatusCategoryConfig {
  key: StatusCategoryKey;
  label: string;
  statuses: string[];
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  description: string;
}

const STATUS_CATEGORIES: StatusCategoryConfig[] = [
  {
    key: 'review',
    label: 'قيد المراجعة',
    statuses: ['new', 'awaiting_contact', 'awaiting_docs', 'awaiting_approval'],
    color: '#F59E0B', // Amber
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-800',
    description: 'تدقيق المستندات، إصدار عروض الأسعار، والمراجعة المبدئية'
  },
  {
    key: 'paid',
    label: 'تم الدفع',
    statuses: ['awaiting_payment'],
    color: '#3B82F6', // Blue
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-800',
    description: 'تم اعتماد التسعير بانتظار استكمال السداد والبدء الحكومي'
  },
  {
    key: 'in_progress',
    label: 'تحت التنفيذ',
    statuses: ['in_progress', 'submitted_to_gov', 'awaiting_gov_reply'],
    color: '#8B5CF6', // Purple
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-800',
    description: 'مرفوع على المنصات الحكومية وجاري متابعة الاعتماد النهائي'
  },
  {
    key: 'completed',
    label: 'مكتمل',
    statuses: ['completed'],
    color: '#10B981', // Emerald
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-800',
    description: 'تم إصدار التراخيص والمستندات بنجاح وتسليمها للمنشأة'
  }
];

export const OrdersManager: React.FC<OrdersManagerProps> = ({
  orders,
  activeEstablishment,
  onApproveQuote,
  onPayOrder,
  onSendSpecialistMessage,
  onUploadMissingDoc,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    orders.length > 0 ? orders[0].id : null
  );
  const [chatInput, setChatInput] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusCategoryKey | 'all'>('all');
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  const estOrders = orders.filter(o => o.establishmentId === activeEstablishment.id);
  
  // Group and compute metrics for each of the 4 requested status categories
  const statusDistributionData = useMemo(() => {
    return STATUS_CATEGORIES.map(category => {
      const matchingOrders = estOrders.filter(o => category.statuses.includes(o.status));
      const totalAmount = matchingOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      return {
        key: category.key,
        name: category.label,
        value: matchingOrders.length,
        totalAmount,
        color: category.color,
        bgColor: category.bgColor,
        borderColor: category.borderColor,
        textColor: category.textColor,
        description: category.description,
        percentage: estOrders.length > 0 ? Math.round((matchingOrders.length / estOrders.length) * 100) : 0,
      };
    });
  }, [estOrders]);

  // Filtered orders list based on status category selection
  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return estOrders;
    const catConfig = STATUS_CATEGORIES.find(c => c.key === statusFilter);
    if (!catConfig) return estOrders;
    return estOrders.filter(o => catConfig.statuses.includes(o.status));
  }, [estOrders, statusFilter]);

  const currentOrder = filteredOrders.find(o => o.id === selectedOrderId) || filteredOrders[0] || estOrders[0];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentOrder) return;
    onSendSpecialistMessage(currentOrder.id, chatInput.trim());
    setChatInput('');
  };

  const getStepNumber = (status: string) => {
    switch (status) {
      case 'new': return 1;
      case 'awaiting_docs': return 2;
      case 'awaiting_approval': return 3;
      case 'awaiting_payment': return 4;
      case 'in_progress': return 5;
      case 'submitted_to_gov': return 6;
      case 'awaiting_gov_reply': return 6;
      case 'completed': return 7;
      default: return 1;
    }
  };

  // Custom PieChart Tooltip
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3.5 rounded-xl shadow-xl border border-slate-700 text-right min-w-[210px] space-y-1.5 font-['Cairo'] text-xs backdrop-blur-xs">
          <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
            <span className="font-bold flex items-center gap-1.5 text-slate-100">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
              <span>{data.name}</span>
            </span>
            <span className="text-[11px] font-bold bg-slate-800 px-2 py-0.5 rounded text-emerald-400">
              {data.percentage}%
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-slate-400">عدد المعاملات:</span>
            <strong className="text-slate-100 font-bold">{data.value} طلب</strong>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">إجمالي المبالغ:</span>
            <strong className="text-emerald-400 font-bold">{formatSAR(data.totalAmount)}</strong>
          </div>
          <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-800 leading-snug">
            {data.description}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-md mb-1.5 border border-emerald-100">
            <Clock className="w-3.5 h-3.5" />
            <span>نظام إدارة ومتابعة الطلبات الموحد</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-['Cairo']">
            متابعة المعاملات والتراخيص الحكومية
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            تتبع حالة كل معاملة، اعتماد عروض الأسعار، المحادثة المباشرة مع مستشارك، واستلام التراخيص المعتمدة
          </p>
        </div>

        <div className="text-xs text-slate-500 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
          إجمالي الطلبات النشطة: <strong className="text-slate-900">{estOrders.length} طلبات</strong>
        </div>
      </div>

      {/* Orders Status Distribution Analytics (Recharts Pie Chart) */}
      {estOrders.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                <PieChartIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 font-['Cairo'] flex items-center gap-2">
                  <span>توزيع حالة الطلبات والمعاملات</span>
                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    (قيد المراجعة، تم الدفع، تحت التنفيذ، مكتمل)
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  رصد تحليلي لحركة المعاملات وتدفق العمليات للمنشأة مع إمكانية التصفية بنقرة واحدة
                </p>
              </div>
            </div>

            {statusFilter !== 'all' && (
              <button
                onClick={() => setStatusFilter('all')}
                className="text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span>إلغاء التصفية (عرض الكل)</span>
              </button>
            )}
          </div>

          {/* Grid Layout: Pie Chart (Left/Right) + 4 Status Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Recharts Pie Chart Visual (5 cols) */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-3 bg-slate-50/60 rounded-2xl border border-slate-100 relative">
              <div className="w-full h-56 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="#ffffff"
                      strokeWidth={2}
                      className="cursor-pointer"
                    >
                      {statusDistributionData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color}
                          opacity={statusFilter === 'all' || statusFilter === entry.key ? 1 : 0.35}
                          onClick={() => {
                            setStatusFilter(prev => prev === entry.key ? 'all' : entry.key);
                          }}
                          className="cursor-pointer transition-opacity"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Donut Center Summary Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-2xl font-black text-slate-900 font-['Cairo']">
                    {estOrders.length}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    إجمالي الطلبات
                  </span>
                </div>
              </div>

              <span className="text-[11px] text-slate-400 mt-1 text-center">
                * انقر على أي شريحة في المخطط لتصفية الطلبات أدناه
              </span>
            </div>

            {/* 4 Status Category Breakdown Cards (7 cols) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {statusDistributionData.map((item) => {
                const isSelected = statusFilter === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => setStatusFilter(isSelected ? 'all' : item.key)}
                    className={`p-4 rounded-xl border text-right cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/50'
                        : `${item.bgColor} ${item.borderColor} hover:border-slate-400/80`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span 
                          className="w-2.5 h-2.5 rounded-full shrink-0" 
                          style={{ backgroundColor: item.color }} 
                        />
                        <h4 className={`text-xs font-bold font-['Cairo'] ${isSelected ? 'text-white' : item.textColor}`}>
                          {item.name}
                        </h4>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                        isSelected ? 'bg-white/15 text-white' : 'bg-white/90 text-slate-700 shadow-2xs border border-slate-200/50'
                      }`}>
                        {item.percentage}%
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-slate-200/60">
                      <div className="flex items-baseline gap-1">
                        <strong className={`text-lg font-black font-['Cairo'] ${isSelected ? 'text-emerald-400' : 'text-slate-900'}`}>
                          {item.value}
                        </strong>
                        <span className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                          معاملات
                        </span>
                      </div>
                      <span className={`text-[11px] font-bold ${isSelected ? 'text-slate-200' : 'text-slate-700'}`}>
                        {formatSAR(item.totalAmount)}
                      </span>
                    </div>

                    <p className={`text-[10px] mt-1.5 line-clamp-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

      {estOrders.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-slate-200">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 text-base font-['Cairo']">لا توجد طلبات جارية لهذه المنشأة</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            يمكنك تصفح دليل الخدمات أو حاسبة الرسوم لإضافة المعاملات والتراخيص وبدء طلبك الأول.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Orders Sidebar List (4 Cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-bold text-slate-900 text-sm font-['Cairo']">
                قائمة الطلبات ({filteredOrders.length})
              </h3>
              {statusFilter !== 'all' && (
                <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                  تصفية: {STATUS_CATEGORIES.find(c => c.key === statusFilter)?.label}
                </span>
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                لا توجد طلبات تطابق هذه الحالة حالياً.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const badge = getOrderStatusBadge(order.status);
                const isSelected = currentOrder && currentOrder.id === order.id;

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 rounded-2xl border text-right cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/50'
                        : 'bg-white text-slate-900 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-bold tracking-tight">
                        {order.orderNumber}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isSelected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : badge.bg
                      }`}>
                        {badge.label}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm font-['Cairo'] mb-1 line-clamp-1">
                      {order.items.map(i => i.serviceName).join(' + ')}
                    </h4>

                    <div className={`flex items-center justify-between text-xs mt-2 pt-2 border-t ${
                      isSelected ? 'border-slate-800 text-slate-300' : 'border-slate-100 text-slate-500'
                    }`}>
                      <span>{order.createdAt.split('T')[0]}</span>
                      <strong className={isSelected ? 'text-emerald-400' : 'text-slate-900'}>
                        {formatSAR(order.totalAmount)}
                      </strong>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active Order Detail View (8 Cols) */}
          {currentOrder && (
            <div className="lg:col-span-8 space-y-6">
              
              {/* Order Header Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 font-mono">
                        رقم الطلب: {currentOrder.orderNumber}
                      </span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${getOrderStatusBadge(currentOrder.status).bg}`}>
                        {getOrderStatusBadge(currentOrder.status).label}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 font-['Cairo'] mt-1">
                      {currentOrder.items.map(i => i.serviceName).join(' + ')}
                    </h2>
                  </div>

                  <div className="text-right text-xs">
                    <span className="text-slate-400 block text-[10px]">المبلغ الإجمالي المعتمد:</span>
                    <strong className="text-lg font-extrabold text-emerald-700 font-['Cairo']">
                      {formatSAR(currentOrder.totalAmount)}
                    </strong>
                  </div>
                </div>

                {/* Progress Steps Indicator */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">مسار تقدم المعاملة:</span>
                  <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                    {[
                      { step: 1, label: '1. تدقيق ومراجعة' },
                      { step: 2, label: '2. تسعير واعتماد' },
                      { step: 3, label: '3. تقديم حكومي' },
                      { step: 4, label: '4. إصدار الترخيص' },
                    ].map((s) => {
                      const curStep = getStepNumber(currentOrder.status);
                      const isDone = curStep >= s.step * 1.8;
                      const isCurrent = Math.ceil(curStep / 2) === s.step;

                      return (
                        <div
                          key={s.step}
                          className={`p-2 rounded-xl border transition-all ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                              : isCurrent
                              ? 'bg-slate-900 text-white border-slate-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {s.label}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Banners depending on status */}
                {currentOrder.status === 'awaiting_approval' && (
                  <div className="bg-amber-50/80 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-amber-900 block">تم إصدار وتدقيق عرض السعر الرسمي</span>
                      <p className="text-xs text-slate-600 mt-0.5">
                        يرجى اعتماد عرض السعر لبدء سداد الرسوم وتكليف موظف سبّاق المختص.
                      </p>
                    </div>
                    <button
                      onClick={() => onApproveQuote(currentOrder.id)}
                      className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs shrink-0"
                    >
                      اعتماد عرض السعر والمتابعة
                    </button>
                  </div>
                )}

                {currentOrder.status === 'awaiting_payment' && (
                  <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">جاهز للدفع وبدء التنفيذ</span>
                      <p className="text-xs text-slate-600 mt-0.5">
                        سدد الفاتورة الموحدة للبدء الفوري برفع المعاملات على المنصات الحكومية.
                      </p>
                    </div>
                    <button
                      onClick={() => onPayOrder(currentOrder.id)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs shrink-0 flex items-center gap-1.5"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>سداد الفاتورة الآن ({formatSAR(currentOrder.totalAmount)})</span>
                    </button>
                  </div>
                )}

                {/* Sub Services Breakdown Table */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-xs">الخدمات المشمولة في هذا الطلب:</h4>
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
                    {currentOrder.items.map((sub, idx) => (
                      <div key={sub.id || idx} className="p-3 bg-slate-50/50 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-900">{sub.serviceName}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">الجهة: {sub.authority}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-800">{formatSAR(sub.total)}</span>
                          <span className="text-[10px] text-slate-400 block">
                            (حكومي: {formatSAR(sub.govFee)} • سبّاق: {formatSAR(sub.sabbaqFee)})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Government Reference numbers */}
                {currentOrder.govTransactionNumbers && currentOrder.govTransactionNumbers.length > 0 && (
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                    <span className="font-bold text-slate-800 block mb-1">أرقام المعاملات الحكومية الصادرة:</span>
                    <div className="flex flex-wrap gap-2">
                      {currentOrder.govTransactionNumbers.map((num, i) => (
                        <span key={i} className="bg-white px-2.5 py-1 rounded-lg border border-slate-300 font-mono font-bold text-slate-800">
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Specialist Messages & Direct Chat */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                      س
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">
                        المستشار المتابع: {currentOrder.assignedSpecialist || 'مستشار التراخيص - سبّاق'}
                      </h4>
                      <span className="text-[10px] text-emerald-700">متصل وجاهز للرد وتحديث المعاملة</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400">محادثة موثقة ومربوطة بالطلب</span>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto p-2">
                  <div className="bg-slate-100 p-3 rounded-2xl rounded-tr-none text-xs text-slate-800 max-w-md">
                    مرحباً بك! فريق سبّاق يتابع معاملتك بدقة. إذا كان لديك أي استفسار أو ترغب برفع مستند تكميلي يمكنك إرساله هنا مباشرة.
                  </div>

                  {currentOrder.status === 'awaiting_docs' && (
                    <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-xs text-amber-900 max-w-md">
                      ⚠️ يرجى تزويدنا بصورة واضحة من عقد الإيجار الإلكتروني المحدث لاستكمال التقديم على منصة بلدي.
                    </div>
                  )}
                </div>

                {/* Chat input form */}
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="اكتب رسالة أو استفسار لمستشار سبّاق..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <span>إرسال</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { 
  Users, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Search, 
  ArrowUpRight, 
  Building2, 
  Send, 
  Edit3, 
  Plus, 
  Sliders, 
  TrendingUp,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { 
  MasterOrder, 
  Establishment, 
  License, 
  ComplianceViolation,
  ServiceCatalogItem 
} from '../types';
import { formatSAR, getOrderStatusBadge } from '../utils/complianceEngine';

interface AdminDashboardProps {
  orders: MasterOrder[];
  establishments: Establishment[];
  licenses: License[];
  violations: ComplianceViolation[];
  services: ServiceCatalogItem[];
  onUpdateOrderStatus: (orderId: string, newStatus: MasterOrder['status'], notes?: string) => void;
  onAssignSpecialist: (orderId: string, specialistName: string) => void;
  onUpdateGovTransactionNumber: (orderId: string, govTx: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders,
  establishments,
  licenses,
  violations,
  services,
  onUpdateOrderStatus,
  onAssignSpecialist,
  onUpdateGovTransactionNumber,
}) => {
  const [adminTab, setAdminTab] = useState<'orders' | 'risk_matrix' | 'clients' | 'pricing'>('orders');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [newGovTxNumber, setNewGovTxNumber] = useState('');
  const [assigneeName, setAssigneeName] = useState('سعد بن فهد');

  // Stats calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.sabbaqFeeTotal, 0);
  const pendingOrdersCount = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;
  const criticalLicensesCount = licenses.filter(l => l.daysRemaining <= 15).length;
  const activeViolationsCount = violations.filter(v => v.status !== 'rectified').length;

  const currentSelectedOrder = orders.find(o => o.id === selectedOrderId);

  return (
    <div className="space-y-6">
      
      {/* Admin Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white rounded-2xl p-6 shadow-md border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full border border-blue-500/30 mb-2">
              <Sliders className="w-3.5 h-3.5" />
              <span>مركز العمليات والتحكم المركزي</span>
            </div>
            <h1 className="text-2xl font-bold font-['Cairo']">
              لوحة إدارة منصة سبّاق للامتثال
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              إدارة الطلبات، تدقيق المعاملات الحكومية، توزيع الموظفين، ورصد مخاطر المنشآت على مستوى المملكة
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1.5 rounded-xl border border-emerald-500/30 font-medium">
              حالة النظام: متصل بالجهات الحكومية (Live)
            </span>
          </div>
        </div>
      </div>

      {/* Admin Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">الطلبات الجارية للعمليات</span>
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-['Cairo']">
            {pendingOrdersCount} طلبات
          </div>
          <span className="text-[11px] text-blue-700 font-semibold mt-1 block">
            بانتظار إجراء من فريق سبّاق
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">تراخيص تستدعي التدخل العاجل</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 font-['Cairo']">
            {criticalLicensesCount} ترخيص
          </div>
          <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
            تنتهي خلال أقل من 15 يوماً
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">مخالفات حكومية مرصودة</span>
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700 font-['Cairo']">
            {activeViolationsCount} مخالفات
          </div>
          <span className="text-[11px] text-rose-800 font-semibold mt-1 block">
            تحتاج صياغة اعتراض أو تصحيح
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">إجمالي عوائد خدمات سبّاق</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-['Cairo']">
            {formatSAR(totalRevenue)}
          </div>
          <span className="text-[11px] text-emerald-800 font-semibold mt-1 block">
            بدون احتساب الرسوم الحكومية
          </span>
        </div>

      </div>

      {/* Admin Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setAdminTab('orders')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            adminTab === 'orders' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          إدارة ومتابعة طلبات العملاء ({orders.length})
        </button>

        <button
          onClick={() => setAdminTab('risk_matrix')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            adminTab === 'risk_matrix' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          مصفوفة رصد مخاطر المنشآت (Risk Matrix)
        </button>

        <button
          onClick={() => setAdminTab('clients')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            adminTab === 'clients' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          سجل المنشآت المشتركة ({establishments.length})
        </button>

        <button
          onClick={() => setAdminTab('pricing')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            adminTab === 'pricing' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          أسعار خدمات سبّاق
        </button>
      </div>

      {/* Tab 1: Orders Management */}
      {adminTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Orders Table (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm font-['Cairo']">جميع طلبات المعاملات</h3>
              <span className="text-xs text-slate-500">انقر على أي طلب لتحديث حالته وتكليف الموظف</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {orders.map((order) => {
                const est = establishments.find(e => e.id === order.establishmentId);
                const badge = getOrderStatusBadge(order.status);
                const isSelected = selectedOrderId === order.id;

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 transition-colors cursor-pointer text-xs space-y-2 ${
                      isSelected ? 'bg-blue-50/70 border-r-4 border-r-blue-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm font-['Cairo'] mt-0.5">
                          {est?.name || 'منشأة عميل'}
                        </h4>
                      </div>

                      <div className="text-right">
                        <strong className="text-emerald-700 block font-bold">{formatSAR(order.totalAmount)}</strong>
                        <span className="text-[10px] text-slate-400">سبّاق: {formatSAR(order.sabbaqFeeTotal)}</span>
                      </div>
                    </div>

                    <div className="text-slate-600 text-[11px] line-clamp-1">
                      الخدمات: {order.items.map(i => i.serviceName).join(' ، ')}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>المسؤول: {order.assignedSpecialist || 'غير محدد'}</span>
                      <span>{order.createdAt.split('T')[0]}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Actions & Dispatcher (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {currentSelectedOrder ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5 sticky top-20">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-xs font-mono font-bold text-blue-700">
                    التحكم في الطلب: {currentSelectedOrder.orderNumber}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base font-['Cairo'] mt-1">
                    تحديث حالة المعاملة الحكومية
                  </h3>
                </div>

                {/* Status Switcher Buttons */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    تحديث مرحلة الطلب في النظام:
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => onUpdateOrderStatus(currentSelectedOrder.id, 'awaiting_approval')}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-right font-medium"
                    >
                      إرسال عرض السعر للعميل
                    </button>
                    <button
                      onClick={() => onUpdateOrderStatus(currentSelectedOrder.id, 'awaiting_docs')}
                      className="p-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-right font-medium"
                    >
                      طلب مستندات ناقصة
                    </button>
                    <button
                      onClick={() => onUpdateOrderStatus(currentSelectedOrder.id, 'in_progress')}
                      className="p-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 text-right font-medium"
                    >
                      بدء التنفيذ الفعلي
                    </button>
                    <button
                      onClick={() => onUpdateOrderStatus(currentSelectedOrder.id, 'submitted_to_gov')}
                      className="p-2 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 text-right font-medium"
                    >
                      مقدم للجهة الحكومية
                    </button>
                    <button
                      onClick={() => onUpdateOrderStatus(currentSelectedOrder.id, 'completed')}
                      className="col-span-2 p-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-center font-bold"
                    >
                      ✓ إنهاء الطلب وإصدار الترخيص بنجاح
                    </button>
                  </div>
                </div>

                {/* Add Gov Tx Number */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-700">
                    إضافة رقم المعاملة الحكومية الصادرة:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="مثال: BLD-1447-9821"
                      value={newGovTxNumber}
                      onChange={(e) => setNewGovTxNumber(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        if (newGovTxNumber) {
                          onUpdateGovTransactionNumber(currentSelectedOrder.id, newGovTxNumber);
                          setNewGovTxNumber('');
                        }
                      }}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                    >
                      حفظ الرقم
                    </button>
                  </div>
                </div>

                {/* Assign Specialist */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-700">
                    تعيين المستشار المسؤول عن المعاملة:
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={assigneeName}
                      onChange={(e) => setAssigneeName(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="سعد بن فهد (أخصائي بلدي وسلامة)">سعد بن فهد (أخصائي بلدي وسلامة)</option>
                      <option value="نورة القحطاني (مستشارة قوى ومقيم)">نورة القحطاني (مستشارة قوى ومقيم)</option>
                      <option value="خالد الشمري (مستشار وزارة التجارة والشركات)">خالد الشمري (مستشار الشركات)</option>
                    </select>
                    <button
                      onClick={() => onAssignSpecialist(currentSelectedOrder.id, assigneeName)}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                    >
                      تكليف
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
                <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-bold">حدد أي طلب من القائمة لمعالجة وتحديث المعاملة</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab 2: Risk Matrix */}
      {adminTab === 'risk_matrix' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base font-['Cairo']">
              مصفوفة رصد مخاطر المنشآت والتدخل الاستباقي
            </h3>
            <p className="text-xs text-slate-500">
              ترتيب المنشآت المسجلة حسب درجة الخطر للاتصال بالعميل وعرض التجديد قبل وقوع المخالفة
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {establishments.map((est) => {
              const estLicenses = licenses.filter(l => l.establishmentId === est.id);
              const nearExpired = estLicenses.filter(l => l.daysRemaining <= 30);

              return (
                <div key={est.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm font-['Cairo']">{est.name}</span>
                      <span className="text-slate-400">({est.city})</span>
                    </div>
                    <span className="text-slate-500 block mt-0.5">
                      السجل: {est.crNumber} • عدد الفروع: {est.branchesCount} • العمالة: {est.totalEmployees}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">تراخيص تستحق التجديد:</span>
                      <strong className="text-amber-700 font-bold">{nearExpired.length} رخص</strong>
                    </div>

                    <button className="px-3.5 py-2 bg-slate-900 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors">
                      إرسال تذكير للعميل
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Clients */}
      {adminTab === 'clients' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base font-['Cairo']">سجل المنشآت والعملاء</h3>
            <span className="text-xs text-slate-500">إجمالي المنشآت: {establishments.length}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {establishments.map((est) => (
              <div key={est.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-slate-900 text-sm font-['Cairo']">{est.name}</h4>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold text-[10px]">
                    نشط
                  </span>
                </div>
                <div className="text-slate-600 space-y-1">
                  <div>الرقم الموحد: <strong className="font-mono">{est.unifiedNumber}</strong></div>
                  <div>المدينة: {est.city} - {est.district}</div>
                  <div>نسبة التوطين: {est.saudizationPercentage.toFixed(1)}% ({est.saudiEmployees} من {est.totalEmployees})</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Pricing Settings */}
      {adminTab === 'pricing' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base font-['Cairo']">
              جدول تسعير خدمات سبّاق المعتمدة
            </h3>
            <p className="text-xs text-slate-500">
              تحديد رسوم التنفيذ الثابتة لخدمات سبّاق التي تظهر للعملاء في حاسبة الرسوم وسلة الطلبات
            </p>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {services.map((srv) => (
              <div key={srv.id} className="py-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-900">{srv.name}</span>
                  <span className="text-slate-400 block text-[10px]">{srv.authority} • {srv.code}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">رسوم سبّاق:</span>
                    <strong className="text-emerald-700 font-bold">{formatSAR(srv.sabbaqFee)}</strong>
                  </div>
                  <button className="p-1.5 text-slate-400 hover:text-slate-800">
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

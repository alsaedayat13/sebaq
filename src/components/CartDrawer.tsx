import React, { useState } from 'react';
import { 
  X, 
  ShoppingCart, 
  Trash2, 
  Building2, 
  FileText, 
  CheckCircle2, 
  ArrowLeft, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Clock
} from 'lucide-react';
import { OrderItem, ServiceCatalogItem, Establishment } from '../types';
import { formatSAR } from '../utils/complianceEngine';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: OrderItem[];
  onRemoveItem: (id: string) => void;
  onSubmitOrder: (customNotes: string) => void;
  activeEstablishment: Establishment;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onRemoveItem,
  onSubmitOrder,
  activeEstablishment,
}) => {
  const [customNotes, setCustomNotes] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const totalGov = cartItems.reduce((sum, item) => sum + item.govFee, 0);
  const totalSabbaq = cartItems.reduce((sum, item) => sum + item.sabbaqFee, 0);
  const totalVat = cartItems.reduce((sum, item) => sum + item.vat, 0);
  const grandTotal = totalGov + totalSabbaq + totalVat;

  const handleSubmit = () => {
    if (!agreedTerms) return;
    setIsSubmitting(true);
    setTimeout(() => {
      onSubmitOrder(customNotes);
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="absolute inset-y-0 left-0 max-w-full flex">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col justify-between">
          
          {/* Drawer Header */}
          <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-6 relative">
            <button
              onClick={onClose}
              className="absolute top-5 left-5 text-slate-400 hover:text-white bg-white/10 p-2 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-1">
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold font-['Cairo']">سلة الخدمات والطلبات</h2>
            </div>
            <p className="text-xs text-slate-300">
              مراجعة الخدمات الحكومية المختارة للتنفيذ عبر فريق سبّاق
            </p>

            {/* Establishment Info Pill */}
            <div className="mt-3 bg-white/10 rounded-xl p-2.5 flex items-center gap-2 text-xs border border-white/10">
              <Building2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <div className="truncate">
                <span className="text-slate-400 block text-[10px]">المنشأة المستفيدة:</span>
                <strong className="text-white truncate">{activeEstablishment.name}</strong>
              </div>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {cartItems.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-700 text-sm">سلة الطلبات فارغة حالياً</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  تصفح دليل الخدمات أو استخدم حاسبة الرسوم لإضافة التراخيص التي ترغب بتنفيذها.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>الخدمات المضافة ({cartItems.length}):</span>
                  <span>الرسوم التقديرية</span>
                </div>

                {cartItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white transition-all space-y-2 relative group"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                          {item.authority}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm font-['Cairo'] mt-1">
                          {item.serviceName}
                        </h4>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors"
                        title="حذف من السلة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>الرسوم الحكومية:</span>
                        <strong className="text-slate-800">{formatSAR(item.govFee)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>رسوم سبّاق:</span>
                        <strong className="text-emerald-700">{formatSAR(item.sabbaqFee)}</strong>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>الضريبة (15%):</span>
                        <span>{formatSAR(item.vat)}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Additional Notes Box */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ملاحظات أو توجيهات إضافية لفريق سبّاق (اختياري)
                  </label>
                  <textarea
                    rows={2}
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="مثال: يرجى التنسيق معي بخصوص موعد معاينة البلدية أو زيارة الدفاع المدني..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer & Checkout */}
          {cartItems.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-3.5">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>إجمالي الرسوم الحكومية الرسمية:</span>
                  <strong className="text-slate-900">{formatSAR(totalGov)}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>إجمالي رسوم خدمات سبّاق:</span>
                  <strong className="text-emerald-700">{formatSAR(totalSabbaq)}</strong>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>ضريبة القيمة المضافة (15%):</span>
                  <span>{formatSAR(totalVat)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-slate-900 font-['Cairo']">
                  <span>المبلغ الإجمالي للطلب:</span>
                  <span className="text-emerald-700">{formatSAR(grandTotal)}</span>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="w-3.5 h-3.5 text-emerald-600 rounded-xs mt-0.5"
                />
                <span>
                  أوافق على الشروط والأحكام وتفويض فريق سبّاق لمراجعة الطلب وإصدار عرض السعر النهائي والبدء بالتنفيذ.
                </span>
              </label>

              {/* Submit CTA */}
              <button
                disabled={cartItems.length === 0 || !agreedTerms || isSubmitting}
                onClick={handleSubmit}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 font-['Cairo'] text-sm"
              >
                {isSubmitting ? (
                  <span>جاري إرسال الطلب واعتماد الرقم المرجعي...</span>
                ) : (
                  <>
                    <span>إرسال الطلب لمراجعة فريق سبّاق</span>
                    <ArrowLeft className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>يتم إصدار رقم طلب رئيسي وتعيين مستشار مختص فور الإرسال</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

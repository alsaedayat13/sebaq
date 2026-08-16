import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Smartphone,
  Building2,
  KeyRound,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  Sparkles,
  RefreshCw,
  X,
  FileText,
  Briefcase,
  Layers,
  MapPin,
  Check
} from 'lucide-react';
import { AuthMode, UserAccount, UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterSuccess: (newUser: UserAccount, establishmentData?: any) => void;
  showToast: (msg: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onLoginSuccess,
  onRegisterSuccess,
  showToast,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('manager@sabbaq-food.sa');
  const [loginPassword, setLoginPassword] = useState('••••••••');
  const [rememberMe, setRememberMe] = useState(true);

  // Register Form State
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regCrNumber, setRegCrNumber] = useState('');
  const [regEstablishmentName, setRegEstablishmentName] = useState('');
  const [regCity, setRegCity] = useState('الرياض');
  const [regActivity, setRegActivity] = useState('مطاعم ومقاهي ومطابخ سحابية');
  const [regBranchesCount, setRegBranchesCount] = useState(2);
  const [isLookingUpCr, setIsLookingUpCr] = useState(false);
  const [crLookupSuccess, setCrLookupSuccess] = useState(false);

  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAgreeTerms, setRegAgreeTerms] = useState(true);

  // OTP State
  const [otpValues, setOtpValues] = useState(['', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(60);

  // Nafath SSO State
  const [nafathId, setNafathId] = useState('');
  const [nafathNumber, setNafathNumber] = useState<number | null>(null);
  const [nafathStatus, setNafathStatus] = useState<'idle' | 'waiting' | 'approved'>('idle');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (regStep === 3 && otpTimer > 0) {
      interval = setInterval(() => setOtpTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [regStep, otpTimer]);

  useEffect(() => {
    let nafathTimer: NodeJS.Timeout;
    if (nafathStatus === 'waiting') {
      nafathTimer = setTimeout(() => {
        setNafathStatus('approved');
        setTimeout(() => {
          const loggedUser: UserAccount = {
            id: `usr-nafath-${Date.now()}`,
            name: 'أحمد بن عبد الرحمن السديري',
            email: 'a.alsudairi@almanar-holdings.sa',
            phone: '0501234567',
            nationalIdOrIqama: nafathId || '1087492140',
            crNumber: '1010884920',
            establishmentName: 'شركة المنار الوطنية للأغذية والمشروبات',
            role: 'client',
            isVerified: true,
            authProvider: 'nafath',
            createdAt: new Date().toISOString(),
            subscriptionPlan: 'pro',
          };
          onLoginSuccess(loggedUser);
          showToast('تم التحقق والمصادقة بنجاح عبر النفاذ الوطني الموحد.');
          onClose();
        }, 1200);
      }, 4000);
    }
    return () => clearTimeout(nafathTimer);
  }, [nafathStatus, nafathId, onLoginSuccess, showToast, onClose]);

  if (!isOpen) return null;

  // Handle Quick Demo Login
  const handleQuickDemoLogin = (type: 'food_group' | 'contracting' | 'retail') => {
    setIsLoading(true);
    setTimeout(() => {
      let demoUser: UserAccount;
      if (type === 'food_group') {
        demoUser = {
          id: 'usr-demo-1',
          name: 'سلطان عبدالعزيز المقرن',
          email: 'sultan@sabbaq-food.sa',
          phone: '0555123456',
          crNumber: '1010482910',
          establishmentName: 'شركة التميز الذكي للمأكولات السريعة',
          role: 'client',
          isVerified: true,
          authProvider: 'demo',
          createdAt: '2025-01-10',
          subscriptionPlan: 'pro',
        };
      } else if (type === 'contracting') {
        demoUser = {
          id: 'usr-demo-2',
          name: 'م. خالد فهد العتيبي',
          email: 'khalid@alotaybi-build.sa',
          phone: '0544987654',
          crNumber: '1010992384',
          establishmentName: 'مؤسسة إعمار الخليج للمقاولات العامة',
          role: 'client',
          isVerified: true,
          authProvider: 'demo',
          createdAt: '2025-03-01',
          subscriptionPlan: 'basic',
        };
      } else {
        demoUser = {
          id: 'usr-demo-3',
          name: 'نورة إبراهيم الشمري',
          email: 'noura@alshammari-retail.sa',
          phone: '0567112233',
          crNumber: '2050883921',
          establishmentName: 'شركة تجارة التجزئة العصرية المحدودة',
          role: 'client',
          isVerified: true,
          authProvider: 'demo',
          createdAt: '2025-02-15',
          subscriptionPlan: 'enterprise',
        };
      }

      setIsLoading(false);
      onLoginSuccess(demoUser);
      showToast(`مرحباً بك مجدداً ${demoUser.name}! تم تسجيل الدخول بنجاح.`);
      onClose();
    }, 600);
  };

  // Handle Standard Login
  const handleSubmitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      showToast('يرجى كتابة البريد الإلكتروني أو رقم الجوال');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const user: UserAccount = {
        id: `usr-${Date.now()}`,
        name: 'عبدالله محمد السليمان',
        email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@sabbaq.sa`,
        phone: loginIdentifier.startsWith('05') ? loginIdentifier : '0505556677',
        crNumber: '1010482910',
        establishmentName: 'شركة التميز الذكي للمأكولات السريعة',
        role: 'client',
        isVerified: true,
        authProvider: 'password',
        createdAt: new Date().toISOString(),
        subscriptionPlan: 'pro',
      };
      onLoginSuccess(user);
      showToast('تم تسجيل الدخول بنجاح إلى منصة سبّاق.');
      onClose();
    }, 800);
  };

  // CR Lookup Simulator
  const handleLookupCr = () => {
    if (!regCrNumber || regCrNumber.length < 5) {
      showToast('يرجى إدخال رقم سجل تجاري صحيح (10 أرقام)');
      return;
    }

    setIsLookingUpCr(true);
    setTimeout(() => {
      setIsLookingUpCr(false);
      setCrLookupSuccess(true);
      setRegEstablishmentName('شركة الرؤية الحديثة للتجارة والخدمات اللوجستية');
      setRegCity('الرياض');
      setRegActivity('التجارة العامة والخدمات البلدية المتخصصة');
      setRegBranchesCount(3);
      showToast('تم جلب بيانات السجل التجاري بنجاح من وزارة التجارة.');
    }, 1100);
  };

  // Start Nafath Auth
  const handleStartNafath = () => {
    if (!nafathId || nafathId.length < 10) {
      showToast('يرجى إدخال رقم هوية وطنية أو إقامة مكون من 10 أرقام');
      return;
    }
    const randomCode = Math.floor(Math.random() * 89) + 10;
    setNafathNumber(randomCode);
    setNafathStatus('waiting');
  };

  // Complete Registration
  const handleCompleteRegister = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const newUser: UserAccount = {
        id: `usr-reg-${Date.now()}`,
        name: regFullName || 'المفوض المعتمد',
        email: regEmail || 'contact@newcompany.sa',
        phone: regPhone || '0500000000',
        crNumber: regCrNumber || '1010998877',
        establishmentName: regEstablishmentName || 'المنشأة الجديدة المسجلة',
        role: 'client',
        isVerified: true,
        authProvider: 'password',
        createdAt: new Date().toISOString(),
        subscriptionPlan: 'pro',
      };

      const newEstData = {
        name: newUser.establishmentName,
        crNumber: newUser.crNumber,
        city: regCity,
        mainActivity: regActivity,
        branchesCount: regBranchesCount,
        contactPerson: newUser.name,
        contactPhone: newUser.phone,
        contactEmail: newUser.email,
      };

      onRegisterSuccess(newUser, newEstData);
      showToast(`تهانينا! تم إنشاء حساب المنشأة بنجاح ومرحباً بك في سبّاق.`);
      onClose();
    }, 900);
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-fade-in"
      dir="rtl"
    >
      <div
        id="auth-modal-card"
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-slate-900 text-white p-6 sm:p-7 relative overflow-hidden">
          {/* Subtle Decorative glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16"></div>

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-950/40 border border-emerald-400/30">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black font-['Cairo'] text-white">
                    منصة سبّاق الامتثال
                  </h2>
                  <span className="text-[10px] bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 font-bold px-2 py-0.5 rounded-full">
                    بوابة الأعمال
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  المنظومة الوطنية لإدارة التراخيص والمستندات وحماية المنشآت
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs between modes */}
          <div className="flex items-center gap-2 mt-6 bg-slate-950/50 p-1.5 rounded-2xl border border-slate-700/50">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                mode === 'login'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>تسجيل الدخول</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('register');
                setRegStep(1);
              }}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                mode === 'register'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>تسجيل منشأة جديدة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('nafath');
                setNafathStatus('idle');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === 'nafath'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-emerald-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              <span>نفاذ</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[75vh] overflow-y-auto">
          {/* VIEW: LOGIN MODE */}
          {mode === 'login' && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center sm:text-right">
                <h3 className="text-lg font-extrabold text-slate-900 font-['Cairo']">
                  مرحباً بعودتك إلى لوحة التحكم
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  أدخل بيانات حسابك المعتمد لإدارة التراخيص ومتابعة مؤشر المخاطر.
                </p>
              </div>

              <form onSubmit={handleSubmitLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    البريد الإلكتروني أو رقم الجوال
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="manager@company.sa أو 05xxxxxxxx"
                      required
                      className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      كلمة المرور
                    </label>
                    <button
                      type="button"
                      onClick={() => setMode('forgot_password')}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold transition-colors"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full pr-10 pl-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded-md border-slate-300 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-600 font-medium">تذكر هذا الجهاز</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري تسجيل الدخول...</span>
                    </>
                  ) : (
                    <>
                      <span>دخول المنصة</span>
                      <ArrowLeft className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex py-2 items-center">
                <div className="grow border-t border-slate-200"></div>
                <span className="shrink mx-4 text-xs text-slate-400 font-medium">أو عبر الطرق السريعة</span>
                <div className="grow border-t border-slate-200"></div>
              </div>

              {/* Nafath Quick Button */}
              <button
                type="button"
                onClick={() => {
                  setMode('nafath');
                  setNafathStatus('idle');
                }}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-800 transition-all flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Fingerprint className="w-4 h-4" />
                  </div>
                  <span>الدخول السريع عبر النفاذ الوطني الموحد (نفاذ)</span>
                </div>
                <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold">
                  موثوق
                </span>
              </button>

              {/* Quick Preset Demo Accounts */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-extrabold text-slate-800">
                      الدخول السريع بحسابات تجريبية (تجربة فورية)
                    </span>
                  </div>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                    بنقرة زر
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('food_group')}
                    className="p-2.5 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl text-right transition-all group"
                  >
                    <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                      مجموعة مطاعم
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                      4 فروع • بلدي ومخاطر
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('contracting')}
                    className="p-2.5 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl text-right transition-all group"
                  >
                    <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                      شركة مقاولات
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                      تراخيص دفاع مدني
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('retail')}
                    className="p-2.5 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl text-right transition-all group"
                  >
                    <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                      سلسلة تجزئة
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                      تغطية جغرافية كبرى
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: REGISTER MODE (MULTI-STEP) */}
          {mode === 'register' && (
            <div className="space-y-6 animate-fade-in">
              {/* Stepper Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      regStep === 1
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    1
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      regStep === 1 ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    بيانات السجل
                  </span>
                </div>

                <div className="w-8 h-0.5 bg-slate-200"></div>

                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      regStep === 2
                        ? 'bg-emerald-600 text-white'
                        : regStep > 2
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    2
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      regStep === 2 ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    المفوّض
                  </span>
                </div>

                <div className="w-8 h-0.5 bg-slate-200"></div>

                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      regStep === 3
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    3
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      regStep === 3 ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    التحقق
                  </span>
                </div>
              </div>

              {/* STEP 1: CR & Establishment Info */}
              {regStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      رقم السجل التجاري (CR) أو الرقم الوطني الموحد (700)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                          <FileText className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={regCrNumber}
                          onChange={(e) => setRegCrNumber(e.target.value)}
                          placeholder="مثال: 1010892040"
                          className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleLookupCr}
                        disabled={isLookingUpCr}
                        className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0"
                      >
                        {isLookingUpCr ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                        )}
                        <span>استعلام فوري</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      يمكنك الضغط على «استعلام فوري» لجلب بيانات المنشأة المسجلة بوزارة التجارة تلقائياً.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      اسم المنشأة أو الشركة
                    </label>
                    <input
                      type="text"
                      value={regEstablishmentName}
                      onChange={(e) => setRegEstablishmentName(e.target.value)}
                      placeholder="اسم الشركة كما هو في السجل التجاري"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        المدينة الرئيسية
                      </label>
                      <select
                        value={regCity}
                        onChange={(e) => setRegCity(e.target.value)}
                        className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                      >
                        <option value="الرياض">الرياض</option>
                        <option value="جدة">جدة</option>
                        <option value="الدمام">الدمام</option>
                        <option value="الخبر">الخبر</option>
                        <option value="مكة المكرمة">مكة المكرمة</option>
                        <option value="المدينة المنورة">المدينة المنورة</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        عدد الفروع الحالية
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={regBranchesCount}
                        onChange={(e) => setRegBranchesCount(parseInt(e.target.value) || 1)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      النشاط الاقتصادي الرئيسي
                    </label>
                    <input
                      type="text"
                      value={regActivity}
                      onChange={(e) => setRegActivity(e.target.value)}
                      placeholder="مثال: مطاعم ومقاهي، مقاولات عامة، تجارة تجزئة"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!regEstablishmentName.trim()) {
                        showToast('يرجى كتابة اسم المنشأة للمتابعة');
                        return;
                      }
                      setRegStep(2);
                    }}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    <span>المتابعة لبيانات المفوض</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: Authorized Manager Details */}
              {regStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      اسم المالك أو المفوض المعتمد
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="الاسم الثلاثي أو الرباعي"
                        className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        رقم الجوال (لرموز التحقق)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <input
                          type="tel"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="05xxxxxxxx"
                          className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        البريد الإلكتروني للعمل
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="manager@company.sa"
                          className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      تعيين كلمة المرور
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="8 أحرف وأرقام على الأقل"
                        className="w-full pr-10 pl-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-start gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={regAgreeTerms}
                        onChange={(e) => setRegAgreeTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 text-emerald-600 rounded-md border-slate-300 focus:ring-emerald-500"
                      />
                      <span className="text-xs text-slate-600 leading-relaxed">
                        أوافق على{' '}
                        <a href="#terms" className="text-emerald-700 font-bold hover:underline">
                          شروط الخدمة
                        </a>{' '}
                        و{' '}
                        <a href="#privacy" className="text-emerald-700 font-bold hover:underline">
                          سياسة الخصوصية وحماية البيانات
                        </a>
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setRegStep(1)}
                      className="w-1/3 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                    >
                      السابق
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!regPhone || !regPassword) {
                          showToast('يرجى تعبئة رقم الجوال وكلمة المرور');
                          return;
                        }
                        setRegStep(3);
                        setOtpTimer(60);
                      }}
                      className="w-2/3 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>إرسال رمز التحقق</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: OTP Verification */}
              {regStep === 3 && (
                <div className="space-y-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                    <Smartphone className="w-8 h-8" />
                  </div>

                  <div>
                    <h4 className="text-base font-black text-slate-900 font-['Cairo']">
                      رمز التحقق من رقم الجوال
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      تم إرسال رمز تحقق مكوّن من 4 أرقام إلى الرقم{' '}
                      <span className="font-bold text-slate-800" dir="ltr">
                        {regPhone || '05xxxxxxxx'}
                      </span>
                    </p>
                  </div>

                  {/* 4 OTP Input Boxes */}
                  <div className="flex justify-center gap-3" dir="ltr">
                    {[0, 1, 2, 3].map((idx) => (
                      <input
                        key={idx}
                        id={`otp-input-${idx}`}
                        type="text"
                        maxLength={1}
                        value={otpValues[idx]}
                        onChange={(e) => {
                          const val = e.target.value;
                          const newOtp = [...otpValues];
                          newOtp[idx] = val;
                          setOtpValues(newOtp);
                          if (val && idx < 3) {
                            const nextEl = document.getElementById(`otp-input-${idx + 1}`);
                            nextEl?.focus();
                          }
                        }}
                        className="w-12 h-14 text-center text-xl font-black bg-slate-50 border-2 border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden transition-all"
                      />
                    ))}
                  </div>

                  <div className="text-xs text-slate-500">
                    {otpTimer > 0 ? (
                      <span>إعادة إرسال الرمز بعد {otpTimer} ثانية</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpTimer(60);
                          showToast('تمت إعادة إرسال رمز التحقق بنجاح');
                        }}
                        className="text-emerald-700 font-bold hover:underline"
                      >
                        إعادة إرسال الرمز الآن
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteRegister}
                    disabled={isLoading}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>جاري التحقق وتفعيل الحساب...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                        <span>تأكيد وتفعيل الحساب والبدء</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VIEW: NAFATH SSO MODE */}
          {mode === 'nafath' && (
            <div className="space-y-6 animate-fade-in text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center mx-auto shadow-md">
                <Fingerprint className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900 font-['Cairo']">
                  النفاذ الوطني الموحد (نفاذ)
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  تسجيل دخول آمن وموثوق باستخدام بيانات الهوية الوطنية أو الإقامة عبر تطبيق نفاذ.
                </p>
              </div>

              {nafathStatus === 'idle' && (
                <div className="space-y-4 max-w-sm mx-auto text-right">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      رقم الهوية الوطنية أو الإقامة
                    </label>
                    <input
                      type="text"
                      value={nafathId}
                      onChange={(e) => setNafathId(e.target.value)}
                      placeholder="10xxxxxxxx أو 20xxxxxxxx"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleStartNafath}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>طلب المصادقة عبر نفاذ</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              )}

              {nafathStatus === 'waiting' && (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 max-w-sm mx-auto">
                  <div className="text-xs font-bold text-slate-600">
                    الرجاء فتح تطبيق نفاذ على هاتفك وتأكيد الرقم التالي:
                  </div>

                  <div className="w-24 h-24 rounded-3xl bg-slate-900 text-emerald-400 flex items-center justify-center mx-auto text-4xl font-black shadow-inner border-2 border-emerald-500/40 animate-pulse">
                    {nafathNumber}
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>بانتظار الموافقة في تطبيق نفاذ...</span>
                  </div>
                </div>
              )}

              {nafathStatus === 'approved' && (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 max-w-sm mx-auto animate-fade-in">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-black text-emerald-950 font-['Cairo']">
                    تمت المصادقة بنجاح
                  </h4>
                  <p className="text-xs text-emerald-800">
                    جاري توجيهك إلى لوحة تحكم المنشأة...
                  </p>
                </div>
              )}
            </div>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {mode === 'forgot_password' && (
            <div className="space-y-5 animate-fade-in">
              <div className="text-right">
                <h3 className="text-lg font-extrabold text-slate-900 font-['Cairo']">
                  استعادة كلمة المرور
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  أدخل بريدك الإلكتروني أو رقم الجوال المسجل وسنرسل لك رابط إعادة تعيين كلمة المرور.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  البريد الإلكتروني أو رقم الجوال
                </label>
                <input
                  type="text"
                  placeholder="name@company.sa أو 05xxxxxxxx"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:border-emerald-500 outline-hidden"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="w-1/3 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast('تم إرسال رابط استعادة كلمة المرور بنجاح');
                    setMode('login');
                  }}
                  className="w-2/3 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all"
                >
                  إرسال الرابط
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

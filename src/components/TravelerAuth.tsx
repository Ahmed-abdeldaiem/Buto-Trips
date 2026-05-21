import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Waves, 
  Mail, 
  Lock, 
  Eye, 
  ArrowLeft, 
  User, 
  Smartphone, 
  Compass,
  Star,
  Stars,
  Send,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { auth } from "../lib/firebase";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

const APP_LOGO = "https://lh3.googleusercontent.com/d/1a1msJfh0DeXnf-ypEbmULIi4W_kcJo0I";

interface TravelerAuthProps {
  onSuccess: () => void;
  onBack: () => void;
}

export default function TravelerAuth({ onSuccess, onBack }: TravelerAuthProps) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot" | "success">("login");
  const [loading, setLoading] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const handleAuthSuccess = () => {
    setMode("success");
    setTimeout(() => {
        onSuccess();
    }, 2000);
  };

  const handleGoogleLogin = async () => {
    setFormNotice(null);
    setGoogleError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      handleAuthSuccess();
    } catch (err: unknown) {
      console.error(err);
      const code = err && typeof err === "object" && "code" in err ? String((err as { code?: string }).code) : "";
      if (code === "auth/popup-closed-by-user") {
        setGoogleError("تم إغلاق نافذة جوجل قبل إكمال الدخول.");
      } else if (code === "auth/popup-blocked") {
        setGoogleError("المتصفح منع النافذة المنبثقة. اسمح بالنوافذ المنبقة لهذا الموقع وحاول مرة أخرى.");
      } else {
        setGoogleError("تعذر تسجيل الدخول بجوجل. تحقق من إعدادات Firebase (تفعيل Google) والكونسول.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary-container/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondary-container/10 rounded-full blur-[100px]"></div>
      </div>

      <AnimatePresence mode="wait">
        {mode === "success" ? (
            <motion.div 
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-[200] flex items-center justify-center text-center p-6 bg-on-surface"
            >
                <div className="absolute inset-0 z-0">
                    <img 
                        src="https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&q=80&w=2000" 
                        className="w-full h-full object-cover opacity-40" 
                        alt="Success"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/40 to-transparent" />
                </div>

                <div className="relative z-10 space-y-12 flex flex-col items-center">
                    <div className="relative">
                        <div className="w-36 h-36 rounded-full border-4 border-primary-container p-1 shadow-2xl overflow-hidden bg-white/20 backdrop-blur-xl">
                            <div className="w-full h-full bg-gradient-to-br from-[#1a1a1a] to-[#333333] rounded-full flex items-center justify-center">
                                <span className="text-5xl font-black text-[#D4AF37]">ع ب</span>
                            </div>
                        </div>
                        <div className="absolute bottom-1 right-1 bg-primary-container text-white p-2.5 rounded-full shadow-lg flex items-center justify-center border-4 border-white">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-tight mb-4 drop-shadow-lg">نورت يا عمر!</h1>
                        <p className="text-primary-fixed text-xl font-medium opacity-90 max-w-xs mx-auto">جاهز تبدأ مغامرتك في أرض الحضارة؟</p>
                    </div>

                    <div className="w-full max-w-sm mt-8">
                        <button onClick={onSuccess} className="group w-full flex items-center justify-center gap-4 bg-primary-container hover:bg-primary-container/90 text-on-primary-container py-5 px-8 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-[0_20px_40px_rgba(0,188,212,0.3)]">
                            <Compass className="w-7 h-7" />
                            <span className="text-xl font-bold">ابدأ استكشاف مصر</span>
                            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-2 transition-transform" />
                        </button>
                    </div>

                    <div className="mt-16 pt-10 border-t border-white/20 flex justify-center gap-12 text-white/60">
                        <div className="flex flex-col items-center gap-1">
                            <span className="text-white font-bold text-2xl">١٥</span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">رحلة مقترحة</span>
                        </div>
                        <div className="w-px h-10 bg-white/20" />
                        <div className="flex flex-col items-center gap-1">
                            <span className="text-white font-bold text-2xl">٢٤/٧</span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">دعم سياحي</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        ) : (
            <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-[32px] shadow-2xl bg-white min-h-[720px]">
                {/* Visual Section */}
                <div className="hidden lg:flex lg:col-span-7 relative overflow-hidden">
                    <img 
                        className="absolute inset-0 w-full h-full object-cover" 
                        src="https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&q=80&w=1200" 
                        alt="Egypt Nile" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-on-background/80 via-on-background/20 to-transparent"></div>
                    <div className="absolute bottom-12 right-12 left-12 text-white">
                        <h2 className="text-5xl font-black mb-4 leading-tight">استكشف سحر مصر<br/>بعيون تانية</h2>
                        <p className="text-xl text-white/80 max-w-md font-medium">انضم لآلاف المسافرين اللي بيعيشوا تجارب استثنائية في أرض الفيروز.</p>
                        <div className="flex gap-4 mt-8">
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                                <Star className="w-5 h-5 text-tertiary-fixed fill-tertiary-fixed" />
                                <span className="text-sm font-bold">4.9 تقييم المسافرين</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Section */}
                <div className="col-span-1 lg:col-span-5 flex flex-col justify-center px-8 py-12 md:px-16 bg-surface relative">
                    <button 
                        onClick={onBack}
                        className="absolute top-8 left-8 text-outline hover:text-primary transition-colors flex items-center gap-2 font-black text-sm"
                    >
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                        رجوع
                    </button>

                    <AnimatePresence mode="wait">
                        {mode === "login" && (
                            <motion.div 
                                key="login"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="mb-10 text-right">
                                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl overflow-hidden mb-6 shadow-lg shadow-primary-container/30">
                                        <img src={APP_LOGO} alt="Logo" className="w-full h-full object-cover" />
                                    </div>
                                    <h1 className="text-3xl font-black text-on-background tracking-tight">نورتنا يا مسافر!</h1>
                                    <p className="text-on-surface-variant mt-2 text-lg font-medium">سجل دخولك عشان تكمل رحلة العمر</p>
                                </div>

                                {(formNotice || googleError) && (
                                    <div className="rounded-2xl bg-error/10 text-error text-sm font-bold p-4 text-right space-y-1">
                                        {formNotice && <p>{formNotice}</p>}
                                        {googleError && <p>{googleError}</p>}
                                    </div>
                                )}

                                <form className="space-y-6" onSubmit={(e) => {
                                    e.preventDefault();
                                    setGoogleError(null);
                                    setFormNotice("تسجيل الدخول بالبريد أو الموبايل غير مفعّل في النسخة الحالية. استخدم زر Google أدناه.");
                                }}>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-on-background mr-1">البريد الإلكتروني أو رقم الموبايل</label>
                                        <div className="relative">
                                            <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-outline-variant w-5 h-5" />
                                            <input required className="w-full pr-12 pl-4 py-4 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary-container transition-all text-on-background placeholder:text-outline-variant font-bold shadow-sm" placeholder="example@mail.com" type="text"/>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="block text-sm font-bold text-on-background">كلمة السر</label>
                                            <button onClick={() => setMode("forgot")} type="button" className="text-xs font-bold text-primary hover:text-primary-container transition-colors">نسيت كلمة السر؟</button>
                                        </div>
                                        <div className="relative">
                                            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-outline-variant w-5 h-5" />
                                            <input required className="w-full pr-12 pl-4 py-4 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary-container transition-all text-on-background placeholder:text-outline-variant font-bold shadow-sm" placeholder="••••••••" type="password"/>
                                        </div>
                                    </div>

                                    <button type="submit" className="w-full py-4 bg-gradient-to-r from-primary to-primary-container text-white font-black text-lg rounded-2xl shadow-xl shadow-primary-container/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                                        <span>تسجيل دخول</span>
                                        <ArrowLeft className="w-5 h-5" />
                                    </button>
                                </form>

                                <div className="relative my-8">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-surface-variant"></div></div>
                                    <div className="relative flex justify-center text-sm"><span className="px-4 bg-surface text-outline-variant font-bold">أو كمل بـ</span></div>
                                </div>

                                <button 
                                    type="button"
                                    onClick={handleGoogleLogin} 
                                    disabled={loading}
                                    className="w-full py-4 bg-white border border-outline-variant/30 text-on-surface font-black rounded-2xl hover:bg-surface-container-lowest transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-50"
                                >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.63-2.82z" fill="#FBBC05"></path>
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                                    </svg>
                                    <span>Google</span>
                                </button>

                                <div className="mt-10 text-center">
                                    <p className="text-on-surface-variant font-bold">
                                        جديد معانا؟ 
                                        <button type="button" onClick={() => { setFormNotice(null); setGoogleError(null); setMode("signup"); }} className="text-secondary font-black hover:underline underline-offset-4 mr-2 transition-all">افتح حساب جديد</button>
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {mode === "forgot" && (
                            <motion.div 
                                key="forgot"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center mb-10">
                                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white shadow-xl shadow-cyan-900/5 mb-6 rotate-3 overflow-hidden p-1">
                                        <img src={APP_LOGO} alt="Logo" className="w-full h-full object-cover rounded-2xl" />
                                    </div>
                                    <div className="flex items-center justify-center gap-2">
                                        <h1 className="text-3xl font-black text-on-surface tracking-tight mb-3">بوتو تريبس</h1>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[2.5rem] p-10 border border-outline-variant/10 shadow-sm space-y-6">
                                    <div className="space-y-2 text-center text-right">
                                        <h2 className="text-2xl font-black text-on-surface">نسيت كلمة السر؟</h2>
                                        <p className="text-on-surface-variant leading-relaxed font-bold">متقلقش، اكتب إيميلك وهنبعتلك كود عشان تعمل كلمة سر جديدة.</p>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-on-surface mr-1">البريد الإلكتروني</label>
                                            <div className="relative group">
                                                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-outline-variant w-5 h-5 group-focus-within:text-primary transition-colors" />
                                                <input className="w-full pr-12 pl-4 py-4 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-background placeholder:text-outline-variant font-bold" dir="ltr" placeholder="example@mail.com" type="email" />
                                            </div>
                                        </div>

                                        <button className="w-full h-16 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group">
                                            <span>إرسال الكود</span>
                                            <Send className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                <div className="text-center">
                                    <button type="button" onClick={() => setMode("login")} className="inline-flex items-center gap-2 text-primary font-black text-sm hover:underline">
                                        <ArrowRight className="w-4 h-4" />
                                        رجوع لتسجيل الدخول
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {mode === "signup" && (
                            <motion.div 
                                key="signup"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="mb-10 text-right">
                                   <h1 className="text-4xl font-black text-on-background leading-tight mb-4">انضم لرحلة العمر</h1>
                                   <p className="text-on-surface-variant text-lg font-medium opacity-90">اكتشف جمال مصر بلمسة من الرفاهية</p>
                                </div>

                                {(formNotice || googleError) && (
                                    <div className="rounded-2xl bg-error/10 text-error text-sm font-bold p-4 text-right space-y-1">
                                        {formNotice && <p>{formNotice}</p>}
                                        {googleError && <p>{googleError}</p>}
                                    </div>
                                )}

                                <form className="space-y-6" onSubmit={(e) => {
                                    e.preventDefault();
                                    setGoogleError(null);
                                    setFormNotice("إنشاء الحساب بالبريد غير مفعّل بعد. استخدم زر Google من شاشة تسجيل الدخول.");
                                }}>
                                    <div className="space-y-2 group">
                                        <label className="block text-on-background/60 text-xs font-black uppercase tracking-widest mr-1">الاسم بالكامل</label>
                                        <div className="relative">
                                            <User className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-container/60 w-5 h-5" />
                                            <input required className="w-full py-4 pr-12 pl-4 bg-white/50 border-b-2 border-primary-container/30 focus:border-primary-container focus:ring-0 text-on-background font-bold placeholder-black/20 transition-all rounded-t-xl" placeholder="أدخل اسمك بالكامل" type="text" />
                                        </div>
                                    </div>
                                    <div className="space-y-2 group">
                                        <label className="block text-on-background/60 text-xs font-black uppercase tracking-widest mr-1">رقم الموبايل</label>
                                        <div className="relative">
                                            <Smartphone className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-container/60 w-5 h-5" />
                                            <input required className="w-full py-4 pr-12 pl-4 bg-white/50 border-b-2 border-primary-container/30 focus:border-primary-container focus:ring-0 text-on-background font-bold placeholder-black/20 transition-all rounded-t-xl text-left" dir="ltr" placeholder="01xxxxxxxxx" type="tel" />
                                        </div>
                                    </div>
                                    <div className="space-y-2 group">
                                        <label className="block text-on-background/60 text-xs font-black uppercase tracking-widest mr-1">كلمة السر</label>
                                        <div className="relative">
                                            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-container/60 w-5 h-5" />
                                            <input required className="w-full py-4 pr-12 pl-4 bg-white/50 border-b-2 border-primary-container/30 focus:border-primary-container focus:ring-0 text-on-background font-bold placeholder-black/20 transition-all rounded-t-xl" placeholder="••••••••" type="password" />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full bg-primary-container hover:bg-primary-container/90 text-white font-black text-lg py-5 rounded-2xl shadow-xl shadow-primary-container/20 transition-all active:scale-[0.98] mt-8">
                                        إنشاء حساب
                                    </button>
                                </form>

                                <div className="mt-10 text-center">
                                    <p className="text-on-surface-variant font-bold">
                                        عندك حساب؟ 
                                        <button type="button" onClick={() => { setFormNotice(null); setGoogleError(null); setMode("login"); }} className="text-primary-container font-black hover:underline underline-offset-8 transition-all mr-2">سجل دخول</button>
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}

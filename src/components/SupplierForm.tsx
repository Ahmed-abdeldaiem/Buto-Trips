import { useState, useEffect, FormEvent } from "react";
import { motion } from "motion/react";
import { 
  BadgeCheck, 
  MapPin, 
  Building2, 
  Phone, 
  User, 
  CreditCard, 
  UploadCloud, 
  ShieldCheck, 
  CheckCircle,
  FileText,
  Briefcase,
  ChevronDown,
  Loader2
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { Supplier } from "../types";

interface SupplierFormProps {
  initialData?: Supplier;
  onSuccess?: () => void;
}

export default function SupplierForm({ initialData, onSuccess }: SupplierFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nameAr: initialData?.nameAr || "",
    nameEn: initialData?.nameEn || "",
    licenseNumber: initialData?.licenseNumber || "",
    commercialRecord: initialData?.commercialRecord || "",
    taxId: initialData?.taxId || "",
    serviceTypes: initialData?.serviceTypes || ["فنادق"],
    governorate: initialData?.governorate || "",
    area: initialData?.area || "",
    managerName: initialData?.managerName || "",
    detailedAddress: initialData?.detailedAddress || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    emergencyPhone: initialData?.emergencyPhone || "",
    bankName: initialData?.bankName || "",
    accountHolder: initialData?.accountHolder || "",
    iban: initialData?.iban || "",
    agreedCommission: initialData?.agreedCommission || 10,
    verified: initialData?.verified || false
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        nameAr: initialData.nameAr || "",
        nameEn: initialData.nameEn || "",
        licenseNumber: initialData.licenseNumber || "",
        commercialRecord: initialData.commercialRecord || "",
        taxId: initialData.taxId || "",
        serviceTypes: initialData.serviceTypes || [],
        governorate: initialData.governorate || "",
        area: initialData.area || "",
        managerName: initialData.managerName || "",
        detailedAddress: initialData.detailedAddress || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        emergencyPhone: initialData.emergencyPhone || "",
        bankName: initialData.bankName || "",
        accountHolder: initialData.accountHolder || "",
        iban: initialData.iban || "",
        agreedCommission: initialData.agreedCommission || 10,
        verified: initialData.verified || false
      });
    }
  }, [initialData]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceTypeToggle = (type: string) => {
    setFormData(prev => {
      const current = prev.serviceTypes;
      if (current.includes(type)) {
        return { ...prev, serviceTypes: current.filter(t => t !== type) };
      } else {
        return { ...prev, serviceTypes: [...current, type] };
      }
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.nameAr || !formData.phone || !formData.email) {
      alert("يرجى ملء البيانات الأساسية (الاسم، الهاتف، البريد)");
      return;
    }

    setLoading(true);
    try {
      if (initialData?.id) {
        await updateDoc(doc(db, "suppliers", initialData.id), {
          ...formData,
          name: formData.nameAr,
          updatedAt: serverTimestamp()
        });
        alert("تم تحديث بيانات المورد بنجاح!");
      } else {
        await addDoc(collection(db, "suppliers"), {
          ...formData,
          name: formData.nameAr,
          createdAt: serverTimestamp()
        });
        alert("تم تسجيل المورد بنجاح!");
      }
      onSuccess?.();
    } catch (error) {
      handleFirestoreError(error, initialData ? OperationType.UPDATE : OperationType.CREATE, initialData ? `suppliers/${initialData.id}` : "suppliers");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-32">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant/10 pb-10">
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-on-surface tracking-tight">
            {initialData ? "تعديل بيانات الشريك" : "إضافة شريك جديد"}
          </h2>
          <p className="text-on-surface-variant font-bold text-lg opacity-60 uppercase tracking-widest text-sm">
            {initialData ? `تعديل ملف ${initialData.nameAr}` : "سجل بيانات شريك نجاح جديد في شبكة بوتو تريبس"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button className="px-8 py-3 rounded-2xl text-on-surface/50 font-black text-sm uppercase tracking-widest hover:bg-surface-container-low transition-all">إلغاء</button>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="bg-primary text-white py-4 px-10 rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5 fill-white/10" />}
            <span>{loading ? "جاري الحفظ..." : initialData ? "حفظ التعديلات" : "تسجيل المورد"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Form Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Section 1: Identity */}
          <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                <BadgeCheck className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-on-surface tracking-tight">بيانات الهوية والترخيص</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputField label="اسم المورد (بالعربي)" placeholder="مثال: فندق الواحة" value={formData.nameAr} onChange={(v: string) => handleInputChange("nameAr", v)} />
              <InputField label="English Name" placeholder="e.g. Al-Waha Hotel" dir="ltr" value={formData.nameEn} onChange={(v: string) => handleInputChange("nameEn", v)} />
              <InputField label="رقم الترخيص" placeholder="رقم ترخيص وزارة السياحة" value={formData.licenseNumber} onChange={(v: string) => handleInputChange("licenseNumber", v)} />
              <InputField label="النسبة المتفق عليها (%)" placeholder="10" type="number" value={formData.agreedCommission} onChange={(v: string) => handleInputChange("agreedCommission", v)} />
              <InputField label="السجل التجاري" placeholder="رقم السجل التجاري" value={formData.commercialRecord} onChange={(v: string) => handleInputChange("commercialRecord", v)} />
              <div className="md:col-span-2">
                <InputField label="الرقم الضريبي (Tax ID)" placeholder="9 أرقام مسجلة" value={formData.taxId} onChange={(v: string) => handleInputChange("taxId", v)} />
              </div>

              <div className="md:col-span-2 pt-2">
                <label className="flex items-center gap-4 p-6 bg-surface-container-low/50 rounded-2xl border-2 border-transparent has-[:checked]:border-primary has-[:checked]:bg-primary/5 cursor-pointer transition-all hover:border-primary/10 group shadow-sm">
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={formData.verified} 
                    onChange={(e) => handleInputChange("verified", e.target.checked)}
                  />
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.verified ? 'bg-primary text-white' : 'bg-surface-container text-outline'}`}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-black text-on-surface group-hover:text-primary transition-colors">توثيق المورد</span>
                    <span className="block text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest mt-1">تحديد هذا المورد كـ "موثق" في النظام</span>
                  </div>
                </label>
              </div>
              
              <div className="md:col-span-2 space-y-5 pt-2">
                <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest px-1">نوع الخدمة</label>
                <div className="flex flex-wrap gap-4">
                  {["فنادق", "ليموزين", "انتقالات", "برامج سياحية"].map((type) => (
                    <label key={type} className="flex items-center gap-3 px-8 py-4 bg-surface-container-low/50 rounded-2xl border-2 border-transparent has-[:checked]:border-primary has-[:checked]:bg-primary/5 cursor-pointer transition-all hover:border-primary/10 group shadow-sm">
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={formData.serviceTypes.includes(type)} 
                        onChange={() => handleServiceTypeToggle(type)}
                      />
                      <span className="text-sm font-black text-on-surface-variant group-hover:text-primary transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Contact */}
          <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary shadow-sm">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-on-surface tracking-tight">معلومات التواصل والموقع</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <SelectField label="المحافظة" options={["القاهرة", "الجيزة", "الأقصر", "أسوان"]} value={formData.governorate} onChange={(v: string) => handleInputChange("governorate", v)} />
              <InputField label="المنطقة" placeholder="الحي أو المنطقة" value={formData.area} onChange={(v: string) => handleInputChange("area", v)} />
              <InputField label="اسم المسؤول" placeholder="اسم مدير التعاقدات" value={formData.managerName} onChange={(v: string) => handleInputChange("managerName", v)} />
              <div className="md:col-span-2">
                 <InputField label="العنوان التفصيلي" placeholder="رقم المبنى والشارع" value={formData.detailedAddress} onChange={(v: string) => handleInputChange("detailedAddress", v)} />
              </div>
              <InputField label="رقم الموبايل" placeholder="01xxxxxxxxx" dir="ltr" type="tel" value={formData.phone} onChange={(v: string) => handleInputChange("phone", v)} />
              <InputField label="البريد الإلكتروني" placeholder="example@domain.com" dir="ltr" type="email" value={formData.email} onChange={(v: string) => handleInputChange("email", v)} />
              <InputField label="رقم الطوارئ" placeholder="01xxxxxxxxx" dir="ltr" type="tel" value={formData.emergencyPhone} onChange={(v: string) => handleInputChange("emergencyPhone", v)} />
            </div>
          </section>
        </div>

        {/* Side Column */}
        <div className="lg:col-span-4 space-y-8">
          {/* Section 3: Bank */}
          <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-outline-variant/10 space-y-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shadow-sm">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-on-surface tracking-tight">البيانات البنكية</h3>
            </div>

            <div className="space-y-6">
              <SelectField label="اسم البنك" options={["البنك الأهلي المصري (NBE)", "بنك مصر (BM)", "البنك التجاري الدولي (CIB)"]} value={formData.bankName} onChange={(v: string) => handleInputChange("bankName", v)} />
              <InputField label="صاحب الحساب" placeholder="كما بالبنك" value={formData.accountHolder} onChange={(v: string) => handleInputChange("accountHolder", v)} />
              <InputField label="رقم الآيبان (IBAN)" placeholder="EGXX XXXX..." dir="ltr" value={formData.iban} onChange={(v: string) => handleInputChange("iban", v)} />
            </div>
          </section>

          {/* Documents */}
          <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border-2 border-dashed border-primary/20 flex flex-col items-center text-center space-y-6 group hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <p className="font-black text-on-surface text-lg tracking-tight">إرفاق المستندات الرسمية</p>
              <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest leading-relaxed">صورة السجل والبطاقة الضريبية (PDF / JPG)</p>
            </div>
            <button className="w-full py-4 rounded-2xl border-2 border-primary text-primary font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
              اختر الملفات
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, placeholder, type = "text", dir, value, onChange }: any) {
  return (
    <div className="space-y-4">
      <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest px-1 leading-none">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-container-low px-6 py-5 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant tracking-tight shadow-sm transition-all border-b-2 border-transparent focus:border-primary"
      />
    </div>
  );
}

function SelectField({ label, options, value, onChange }: any) {
  return (
    <div className="space-y-4 relative group">
      <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1 uppercase">{label}</label>
      <div className="relative">
        <select 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-surface-container-low px-6 py-5 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all pr-12"
        >
          <option value="">اختر {label}</option>
          {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none group-focus-within:text-primary transition-colors" />
      </div>
    </div>
  );
}

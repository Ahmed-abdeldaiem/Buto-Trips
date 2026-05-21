import { useState, useEffect, FormEvent } from "react";
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  FileText,
  Loader2,
  ChevronDown
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { Client } from "../types";

interface ClientFormProps {
  initialData?: Client;
  onSuccess?: () => void;
}

export default function ClientForm({ initialData, onSuccess }: ClientFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    governorate: initialData?.governorate || "",
    address: initialData?.address || "",
    notes: initialData?.notes || ""
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        governorate: initialData.governorate || "",
        address: initialData.address || "",
        notes: initialData.notes || ""
      });
    }
  }, [initialData]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("يرجى ملء البيانات الأساسية (الاسم ورقم الهاتف)");
      return;
    }

    setLoading(true);
    try {
      if (initialData?.id) {
        await updateDoc(doc(db, "clients", initialData.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
        alert("تم تحديث بيانات العميل بنجاح!");
      } else {
        await addDoc(collection(db, "clients"), {
          ...formData,
          createdAt: serverTimestamp()
        });
        alert("تم تسجيل العميل بنجاح!");
      }
      onSuccess?.();
    } catch (error) {
      handleFirestoreError(error, initialData ? OperationType.UPDATE : OperationType.CREATE, initialData ? `clients/${initialData.id}` : "clients");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-32">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant/10 pb-10">
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-on-surface tracking-tight">
            {initialData ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
          </h2>
          <p className="text-on-surface-variant font-bold text-lg opacity-60 uppercase tracking-widest text-sm">
            {initialData ? `تعديل ملف ${initialData.name}` : "سجل بيانات عميل جديد في النظام"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => onSuccess?.()}
            className="px-8 py-3 rounded-2xl text-on-surface/50 font-black text-sm uppercase tracking-widest hover:bg-surface-container-low transition-all"
          >
            إلغاء
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="bg-primary text-white py-4 px-10 rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5 fill-white/10" />}
            <span>{loading ? "جاري الحفظ..." : initialData ? "حفظ التعديلات" : "تسجيل العميل"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Identity & Contact Section */}
        <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10 md:col-span-2">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
              <User className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-black text-on-surface tracking-tight">البيانات الشخصية</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InputField label="اسم العميل الكامل" placeholder="مثال: محمد أحمد علي" value={formData.name} onChange={(v: string) => handleInputChange("name", v)} />
            <InputField label="رقم الموبايل" placeholder="01xxxxxxxxx" dir="ltr" type="tel" value={formData.phone} onChange={(v: string) => handleInputChange("phone", v)} />
            <InputField label="البريد الإلكتروني (اختياري)" placeholder="example@domain.com" dir="ltr" type="email" value={formData.email} onChange={(v: string) => handleInputChange("email", v)} />
            <SelectField label="المحافظة" options={["القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الغربية", "المنوفية", "الشرقية", "القليوبية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء", "بني سويف", "الفيوم", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح"]} value={formData.governorate} onChange={(v: string) => handleInputChange("governorate", v)} />
            
            <div className="md:col-span-2">
              <InputField label="العنوان" placeholder="اكتب العنوان بالتفصيل" value={formData.address} onChange={(v: string) => handleInputChange("address", v)} />
            </div>

            <div className="md:col-span-2 space-y-4">
              <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest px-1 leading-none">ملاحظات إضافية</label>
              <textarea 
                placeholder="اكتب أي ملاحظات إضافية عن العميل هنا..." 
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-5 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant tracking-tight shadow-sm transition-all min-h-[120px]"
              />
            </div>
          </div>
        </section>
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
      <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">{label}</label>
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

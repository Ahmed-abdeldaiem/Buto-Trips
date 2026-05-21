import { useState, useEffect } from "react";
import { 
  Info, 
  MapIcon, 
  Moon, 
  Hotel, 
  FileText, 
  DollarSign, 
  Camera, 
  CheckCircle,
  Settings,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  ChevronDown,
  Layers,
  ShieldCheck,
  Plane,
  Bus,
  PlusCircle,
  Loader2
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, getDocs, serverTimestamp } from "firebase/firestore";
import { Supplier } from "../types";

interface ProgramFormProps {
  type?: "domestic" | "umrah";
  initialData?: any;
  onSuccess?: () => void;
}

export default function ProgramForm({ type = "domestic", initialData, onSuccess }: ProgramFormProps) {
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [formData, setFormData] = useState({
    nameAr: initialData?.nameAr || "",
    nameEn: initialData?.nameEn || "",
    supplier: initialData?.supplier || "",
    supplierId: initialData?.supplierId || "",
    subCategory: initialData?.subCategory || "",
    isFeatured: initialData?.isFeatured || false,
    isActive: initialData?.isActive || true,
    startCity: initialData?.startCity || "",
    destination: initialData?.destination || "",
    transportType: initialData?.transportType || "طيران",
    startDate: initialData?.startDate || "",
    days: initialData?.days || (type === "umrah" ? 15 : 4),
    nights: initialData?.nights || (type === "umrah" ? 14 : 3),
    inclusions: initialData?.inclusions || (type === "umrah" 
      ? ["تأشيرة", "طيران", "انتقالات", "وجبات", "مزارات", "هدايا عمرة"]
      : ["انتقالات", "وجبات", "مرشد سياحي", "تصاريح", "إقامة بالفندق", "مزارات"]),
    itinerary: initialData?.itinerary || "",
    bookingPolicies: initialData?.bookingPolicies || "",
    cancellationPolicies: initialData?.cancellationPolicies || "",
    sellingPrice: initialData?.price || 0,
    netCost: initialData?.netCost || 0,
    commission: initialData?.commission || 10,
    // Umrah specific
    makkahHotel: initialData?.makkahHotel || "",
    makkahHotelRating: initialData?.makkahHotelRating || "",
    makkahDistance: initialData?.makkahDistance || "",
    madinahHotel: initialData?.madinahHotel || "",
    madinahHotelRating: initialData?.madinahHotelRating || "",
    madinahDistance: initialData?.madinahDistance || ""
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        nameAr: initialData.nameAr || "",
        nameEn: initialData.nameEn || "",
        supplier: initialData.supplier || "",
        subCategory: initialData.subCategory || "",
        isFeatured: initialData.isFeatured || false,
        isActive: initialData.isActive || true,
        startCity: initialData.startCity || "",
        destination: initialData.destination || "",
        transportType: initialData.transportType || "طيران",
        startDate: initialData.startDate || "",
        days: initialData.days || (type === "umrah" ? 15 : 4),
        nights: initialData.nights || (type === "umrah" ? 14 : 3),
        inclusions: initialData.inclusions || [],
        itinerary: initialData.itinerary || "",
        bookingPolicies: initialData.bookingPolicies || "",
        cancellationPolicies: initialData.cancellationPolicies || "",
        sellingPrice: initialData.price || 0,
        netCost: initialData.netCost || (initialData.price / (1 + (initialData.commission || 10) / 100)),
        commission: initialData.commission || 10,
        makkahHotel: initialData.makkahHotel || "",
        makkahHotelRating: initialData.makkahHotelRating || "",
        makkahDistance: initialData.makkahDistance || "",
        madinahHotel: initialData.madinahHotel || "",
        madinahHotelRating: initialData.madinahHotelRating || "",
        madinahDistance: initialData.madinahDistance || ""
      });
    }
  }, [initialData]);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "suppliers"));
        const sups = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier));
        setSuppliers(sups);
      } catch (error) {
        console.error("Error fetching suppliers:", error);
      }
    };
    fetchSuppliers();
  }, []);

  const profitAmount = (Number(formData.netCost || 0) * (Number(formData.commission || 0) / 100));
  const sellingPrice = Number(formData.netCost || 0) + profitAmount;
  const netCommission = profitAmount;
  const netCost = Number(formData.netCost || 0);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      if (field === "supplierId") {
        const selected = suppliers.find(s => s.id === value);
        if (selected) {
          newData.supplier = selected.name || selected.nameAr || "";
          if (selected.agreedCommission !== undefined) {
            newData.commission = selected.agreedCommission;
          }
        }
      }
      return newData;
    });
  };

  const handleInclusionToggle = (inc: string) => {
    setFormData(prev => {
      const current = prev.inclusions;
      if (current.includes(inc)) {
        return { ...prev, inclusions: current.filter(t => t !== inc) };
      } else {
        return { ...prev, inclusions: [...current, inc] };
      }
    });
  };

  const handleSubmit = async (status: "active" | "draft") => {
    if (!formData.nameAr || !formData.netCost) {
      alert("يرجى ملء البيانات الأساسية (الاسم، السعر)");
      return;
    }

    setLoading(true);
    try {
      if (initialData?.id) {
        await updateDoc(doc(db, "programs", initialData.id), {
          ...formData,
          category: type === "umrah" ? "عمرة" : "سياحة داخلية",
          status: status,
          netCost: formData.netCost,
          price: sellingPrice,
          updatedAt: serverTimestamp()
        });
        alert("تم تحديث البرنامج بنجاح!");
      } else {
        await addDoc(collection(db, "programs"), {
          ...formData,
          category: type === "umrah" ? "عمرة" : "سياحة داخلية",
          status: status,
          netCost: formData.netCost,
          price: sellingPrice,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        alert(`تم ${status === 'active' ? 'نشر' : 'حفظ'} البرنامج بنجاح!`);
      }
      onSuccess?.();
    } catch (error) {
      handleFirestoreError(error, initialData ? OperationType.UPDATE : OperationType.CREATE, initialData ? `programs/${initialData.id}` : "programs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-32">
      {/* Basic Info & Status */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
          <SectionHeader icon={Info} title="المعلومات الأساسية" color="bg-primary/10 text-primary" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InputField 
              label="اسم البرنامج (بالعربي)" 
              placeholder={type === "umrah" ? "عمرة رجب الاقتصادية" : "رحلة نيلية ساحرة"} 
              value={formData.nameAr}
              onChange={(v) => handleInputChange("nameAr", v)}
            />
            <div className="space-y-3">
              <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">نوع البرنامج</label>
              <div className="w-full bg-surface-container-low px-6 py-4 rounded-2xl font-black text-primary border border-primary/20 flex justify-between items-center group shadow-sm transition-all">
                <span>{type === "umrah" ? "برنامج عمرة" : "سياحة داخلية"}</span>
                {type === "umrah" ? <Moon className="w-4 h-4" /> : <Plane className="w-4 h-4" />}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SelectField 
              label="اسم المورد" 
              options={suppliers.map(s => ({ label: s.name || s.nameAr, value: s.id }))} 
              value={formData.supplierId}
              onChange={(v) => handleInputChange("supplierId", v)}
            />
            <SelectField 
              label="فئة البرنامج" 
              options={type === "umrah" ? ["اقتصادي", "4 نجوم", "5 نجوم", "عائلات"] : ["شهر عسل", "استجمام", "ثقافي"]} 
              value={formData.subCategory}
              onChange={(v) => handleInputChange("subCategory", v)}
            />
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
          <SectionHeader icon={Settings} title="حالة البرنامج" color="bg-secondary/10 text-secondary" />
          <div className="space-y-4">
            <ToggleSwitch 
              label="برنامج مميز" 
              description="يظهر في الصفحة الرئيسية" 
              checked={formData.isFeatured}
              onChange={(v) => handleInputChange("isFeatured", v)}
            />
            <ToggleSwitch 
              label="نشط حالياً" 
              description="متاح للحجز للعملاء" 
              checked={formData.isActive}
              onChange={(v) => handleInputChange("isActive", v)}
            />
          </div>
        </div>
      </section>

      {/* Logistics */}
      <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
        <SectionHeader icon={MapIcon} title="اللوجستيات والمواعيد" color="bg-primary/10 text-primary" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <InputField label="مدينة التحرك" placeholder="القاهرة" value={formData.startCity} onChange={(v: string) => handleInputChange("startCity", v)} />
          <SelectField label="نوع الانتقالات" options={type === "umrah" ? ["طيران", "بري"] : ["طيران", "أتوبيس", "قطار", "سوبر جيت", "بري"]} value={formData.transportType} onChange={(v: string) => handleInputChange("transportType", v)} />
          {type === "domestic" && (
            <SelectField label="الوجهة (المحافظة)" options={["شرم الشيخ", "الغردقة", "الأقصر", "أسوان", "مرسى علم", "مرسى مطروح", "دهب", "نويبع", "سانت كاترين", "الفيوم", "الإسكندرية", "بورسعيد", "الإسماعيلية", "السويس"]} value={formData.destination} onChange={(v: string) => handleInputChange("destination", v)} />
          )}
          <InputField label="تاريخ الانطلاق" type="date" value={formData.startDate} onChange={(v: string) => handleInputChange("startDate", v)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-surface-container-low p-8 rounded-[2rem] flex items-center gap-10 border border-outline-variant/5">
            <div className="flex-1 space-y-3 text-center">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">عدد الأيام</label>
              <input 
                className="w-full bg-transparent border-b-2 border-outline-variant text-4xl font-black py-2 text-center focus:outline-none focus:border-primary transition-all tracking-tighter" 
                value={formData.days} 
                onChange={(e) => handleInputChange("days", parseInt(e.target.value))}
                type="number" 
              />
            </div>
            <div className="h-20 w-px bg-outline-variant/20" />
            <div className="flex-1 space-y-3 text-center">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">عدد الليالي</label>
              <input 
                className="w-full bg-transparent border-b-2 border-outline-variant text-4xl font-black py-2 text-center focus:outline-none focus:border-primary transition-all tracking-tighter" 
                value={formData.nights} 
                onChange={(e) => handleInputChange("nights", parseInt(e.target.value))}
                type="number" 
              />
            </div>
          </div>
          
          <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/5">
             <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest mb-6 px-1">البرنامج بيشمل إيه؟</label>
             <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                {(type === "umrah" 
                  ? ["تأشيرة", "طيران", "انتقالات", "وجبات", "مزارات", "هدايا عمرة"]
                  : ["انتقالات", "وجبات", "مرشد سياحي", "تصاريح", "إقامة بالفندق", "مزارات"]
                ).map(inc => (
                  <label key={inc} className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      className="peer w-6 h-6 rounded-lg border-2 border-outline-variant text-primary focus:ring-0 focus:ring-offset-0 transition-all cursor-pointer appearance-none checked:bg-primary checked:border-primary" 
                      checked={formData.inclusions.includes(inc)}
                      onChange={() => handleInclusionToggle(inc)}
                    />
                    <CheckCircle className="absolute inset-0 m-auto w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                    </div>
                    <span className="text-sm font-bold text-on-surface-variant group-hover:text-primary transition-colors">{inc}</span>
                  </label>
                ))}
             </div>
          </div>
        </div>
      </section>

      {/* Umrah Accommodation Specifics */}
      {type === "umrah" && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 border-r-8 border-primary space-y-10">
            <SectionHeader icon={Moon} title="فندق مكة المكرمة" color="bg-primary/10 text-primary" />
            <div className="space-y-6">
              <InputField label="اسم الفندق" placeholder="أدخل اسم الفندق في مكة" value={formData.makkahHotel} onChange={(v: string) => handleInputChange("makkahHotel", v)} />
              <div className="grid grid-cols-2 gap-6">
                <SelectField label="التقييم" options={["3 نجوم", "4 نجوم", "5 نجوم"]} value={formData.makkahHotelRating} onChange={(v: string) => handleInputChange("makkahHotelRating", v)} />
                <InputField label="البعد مكة (متر)" placeholder="مثال: 500" type="number" value={formData.makkahDistance} onChange={(v: string) => handleInputChange("makkahDistance", v)} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 border-r-8 border-secondary space-y-10">
            <SectionHeader icon={Hotel} title="فندق المدينة المنورة" color="bg-secondary/10 text-secondary" />
            <div className="space-y-6">
              <InputField label="اسم الفندق" placeholder="أدخل اسم الفندق في المدينة" value={formData.madinahHotel} onChange={(v: string) => handleInputChange("madinahHotel", v)} />
              <div className="grid grid-cols-2 gap-6">
                <SelectField label="التقييم" options={["3 نجوم", "4 نجوم", "5 نجوم"]} value={formData.madinahHotelRating} onChange={(v: string) => handleInputChange("madinahHotelRating", v)} />
                <InputField label="البعد المدينة (متر)" placeholder="مثال: 250" type="number" value={formData.madinahDistance} onChange={(v: string) => handleInputChange("madinahDistance", v)} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Itinerary */}
      <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
        <SectionHeader icon={FileText} title="برنامج الرحلة بالتفصيل" color="bg-tertiary-fixed text-tertiary" />
        <div className="space-y-3">
          <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">تفاصيل البرنامج والزيارات</label>
          <textarea 
            className="w-full bg-surface-container-low p-6 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface text-sm font-medium leading-relaxed min-h-[200px]"
            placeholder="اكتب خطة الرحلة بالتفصيل والأنشطة اليومية والزيارات..."
            value={formData.itinerary}
            onChange={(e) => handleInputChange("itinerary", e.target.value)}
          />
        </div>
      </section>

      {/* Policies */}
      <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
        <SectionHeader icon={ShieldCheck} title="السياسات والشروط" color="bg-on-surface text-white" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">سياسة الحجز والمستندات</label>
            <textarea 
              className="w-full bg-surface-container-low p-6 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 text-sm leading-relaxed" 
              rows={6} 
              placeholder="اكتب هنا تفاصيل وشروط الحجز والأوراق المطلوبة..." 
              value={formData.bookingPolicies}
              onChange={(e) => handleInputChange("bookingPolicies", e.target.value)}
            />
          </div>
          <div className="space-y-3">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">سياسة الإلغاء</label>
            <textarea 
              className="w-full bg-surface-container-low p-6 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 text-sm leading-relaxed" 
              rows={6} 
              placeholder="اكتب هنا تفاصيل وشروط إلغاء الحجز والاسترداد..." 
              value={formData.cancellationPolicies}
              onChange={(e) => handleInputChange("cancellationPolicies", e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Pricing Section - Enhanced */}
      <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10 group">
        <SectionHeader icon={DollarSign} title="التسعير والعمولات" color="bg-primary/10 text-primary" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 p-8 rounded-[2rem] bg-surface-container-low space-y-4 border border-outline-variant/5 transition-all hover:bg-white hover:shadow-xl hover:shadow-primary/5">
            <label className="block text-[10px] font-black text-outline-variant uppercase tracking-widest px-1">سعر المورد الصافي (EGP)</label>
            <div className="relative">
              <input 
                type="number"
                placeholder="0.00"
                value={formData.netCost || ""}
                onChange={(e) => handleInputChange("netCost", Number(e.target.value))}
                className="w-full bg-transparent border-none p-0 text-3xl font-black text-on-surface focus:ring-0 tracking-tighter"
              />
              <span className="absolute -bottom-2 right-0 text-[10px] font-bold text-outline uppercase tracking-wider">التكلفة الصافية من المورد</span>
            </div>
          </div>

          <div className="lg:col-span-1 p-8 rounded-[2rem] bg-surface-container-low space-y-4 border border-outline-variant/5 transition-all hover:bg-white hover:shadow-xl hover:shadow-primary/5">
            <label className="block text-[10px] font-black text-outline-variant uppercase tracking-widest px-1">العمولة (%)</label>
            <div className="relative">
              <input 
                type="number" 
                placeholder="10"
                value={formData.commission || ""}
                onChange={(e) => handleInputChange("commission", Number(e.target.value))}
                className="w-full bg-transparent border-none p-0 text-3xl font-black text-secondary focus:ring-0 tracking-tighter"
              />
              <span className="absolute -bottom-2 right-0 text-[10px] font-bold text-outline uppercase tracking-wider">نسبة عمولة الشركاء</span>
            </div>
          </div>

          <div className="lg:col-span-1 p-8 rounded-[2rem] bg-secondary/5 space-y-2 border-r-4 border-secondary shadow-sm">
            <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">مقدار الربح</label>
            <div className="text-3xl font-black text-secondary tracking-tighter">
              {netCommission.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
              <span className="text-xs font-bold mr-2 opacity-50">EGP</span>
            </div>
            <p className="text-[10px] font-bold text-secondary/60 uppercase tracking-widest">ربـح الشـريك الصافي</p>
          </div>

          <div className="lg:col-span-1 p-8 rounded-[2rem] bg-primary/5 space-y-2 border-r-4 border-primary shadow-sm">
            <label className="text-[10px] font-black text-primary uppercase tracking-widest px-1">سعر البيع النهائي</label>
            <div className="text-3xl font-black text-primary tracking-tighter">
              {sellingPrice.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
              <span className="text-xs font-bold mr-2 opacity-50">EGP</span>
            </div>
            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">السعر المعروض للعملاء</p>
          </div>
        </div>
      </section>

      {/* Media & Final Actions */}
      <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
        <SectionHeader icon={Camera} title="الميديا والصور" color="bg-primary/10 text-primary" />
        
        <div className="space-y-8">
          <div className="space-y-4">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">صورة الغلاف الأساسية</label>
            <div className="aspect-[21/9] bg-surface-container-low rounded-[2rem] border-2 border-dashed border-outline-variant/40 flex flex-col items-center justify-center text-outline-variant group hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
              <UploadCloud className="w-12 h-12 mb-3 group-hover:scale-110 transition-transform text-primary/40 group-hover:text-primary" />
              <p className="font-black text-on-surface/50 group-hover:text-primary">ارفع صورة الغلاف الرئيسية للمشروع</p>
              <p className="text-[10px] uppercase font-bold tracking-widest opacity-40 mt-1">المقاس المفضل: 1200 × 630 بكسل</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center px-1">
              <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none">معرض الصور الإضافية</label>
              <button className="flex items-center gap-2 text-primary font-black text-xs hover:bg-primary/5 px-4 py-2 rounded-xl transition-all">
                <Plus className="w-4 h-4" />
                إضافة صور
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              <div className="aspect-square bg-surface-container-low rounded-2xl flex items-center justify-center border-2 border-dashed border-outline-variant/30 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                <Plus className="w-8 h-8 text-outline-variant/50 group-hover:text-primary" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col md:flex-row justify-center gap-6 pt-10">
        <button 
          onClick={() => handleSubmit("active")}
          disabled={loading}
          className="bg-secondary text-white px-12 py-6 rounded-[2rem] font-black text-xl shadow-[0_20px_40px_rgba(176,47,0,0.3)] hover:scale-105 transition-all active:scale-95 flex items-center gap-4 justify-center min-w-[280px] disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle className="w-6 h-6 fill-white/10" />}
          نشر البرنامج الآن
        </button>
        <button 
          onClick={() => handleSubmit("draft")}
          disabled={loading}
          className="bg-white text-on-surface px-12 py-6 rounded-[2rem] font-black text-xl shadow-lg border border-outline-variant/10 hover:bg-surface-container-low transition-all active:scale-95 flex items-center gap-4 justify-center min-w-[280px] disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin text-primary" /> : <Save className="w-6 h-6 text-outline" />}
          حفظ كمسودة
        </button>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, color }: any) {
  return (
    <div className="flex items-center gap-5">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${color}`}>
        <Icon className="w-7 h-7" />
      </div>
      <h2 className="text-2xl font-black text-on-surface tracking-tight">{title}</h2>
    </div>
  );
}

function InputField({ label, placeholder, type = "text", value, onChange }: any) {
  return (
    <div className="space-y-3 group">
      <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-container-low px-6 py-4 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant tracking-tight transition-all shadow-sm"
      />
    </div>
  );
}

function SelectField({ label, options, value, onChange }: any) {
  return (
    <div className="space-y-3 relative group">
      <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">{label}</label>
      <div className="relative">
        <select 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-surface-container-low px-6 py-4 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all pr-12 text-on-surface"
        >
          <option value="">اختر {label}</option>
          {options.map((opt: any) => (
            <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
              {typeof opt === 'string' ? opt : opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none group-focus-within:text-primary transition-colors" />
      </div>
    </div>
  );
}

function ToggleSwitch({ label, description, checked = false, onChange }: any) {
  return (
    <div className="flex items-center justify-between p-6 bg-surface-container-low/50 rounded-3xl border border-outline-variant/10 group hover:border-primary/20 transition-all">
      <div className="space-y-1">
        <p className="font-black text-on-surface text-sm tracking-tight">{label}</p>
        <p className="text-[10px] font-bold text-outline uppercase tracking-widest opacity-60 leading-none">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer group">
        <input 
          type="checkbox" 
          className="sr-only peer" 
          checked={checked} 
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="w-14 h-8 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:start-[5px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary shadow-inner"></div>
      </label>
    </div>
  );
}

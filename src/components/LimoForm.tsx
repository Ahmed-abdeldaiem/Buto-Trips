import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Car, 
  Settings, 
  Camera, 
  CheckCircle, 
  Info, 
  Clock, 
  Calendar,
  ChevronDown,
  Briefcase,
  ShieldCheck,
  Building,
  Link2,
  Loader2,
  FileText
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, getDocs, serverTimestamp } from "firebase/firestore";
import { Supplier, Program } from "../types";

interface LimoFormProps {
  initialData?: Program;
  onSuccess?: () => void;
}

export default function LimoForm({ initialData, onSuccess }: LimoFormProps) {
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [serviceType, setServiceType] = useState(initialData?.details?.serviceType || "intercity");
  const [carTypes, setCarTypes] = useState<string[]>(initialData?.details?.carTypes || []);
  const [formData, setFormData] = useState({
    supplierId: initialData?.supplierId || "",
    supplierName: initialData?.supplier || "",
    year: initialData?.details?.year || "",
    seats: initialData?.details?.seats || "",
    bags: initialData?.details?.bags || "",
    netCost: initialData?.netCost || 0,
    commission: initialData?.commission || 10,
    from: initialData?.details?.from || "",
    to: initialData?.details?.to || "",
    description: initialData?.description || "",
    policy: initialData?.policy || "",
    status: (initialData?.status || "active") as any
  });

  useEffect(() => {
    if (initialData) {
      setServiceType(initialData.details?.serviceType || "intercity");
      setCarTypes(initialData.details?.carTypes || []);
      setFormData({
        supplierId: initialData.supplierId || "",
        supplierName: initialData.supplier || "",
        year: initialData.details?.year || "",
        seats: initialData.details?.seats || "",
        bags: initialData.details?.bags || "",
        netCost: initialData.netCost || (initialData.price / (1 + (initialData.commission || 10) / 100)),
        commission: initialData.commission || 10,
        from: initialData.details?.from || "",
        to: initialData.details?.to || "",
        description: initialData.description || "",
        policy: initialData.policy || "",
        status: initialData.status as any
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
  const netCost = Number(formData.netCost || 0);
  const netCommission = profitAmount;

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      if (field === "supplierId") {
        const selected = suppliers.find(s => s.id === value);
        if (selected) {
          newData.supplierName = selected.name || selected.nameAr || "";
          if (selected.agreedCommission !== undefined) {
            newData.commission = selected.agreedCommission;
          }
        }
      }
      return newData;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.supplierId || !formData.netCost) {
      alert("يرجى اختيار المورد وتحديد السعر");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nameAr: `خدمة ليموزين - ${formData.supplierName}`,
        supplier: formData.supplierName,
        supplierId: formData.supplierId,
        category: "ليموزين",
        price: sellingPrice,
        netCost: formData.netCost,
        commission: formData.commission,
        status: formData.status,
        details: {
          year: formData.year,
          seats: formData.seats,
          bags: formData.bags,
          serviceType,
          carTypes,
          from: formData.from,
          to: formData.to
        },
        description: formData.description,
        policy: formData.policy,
        updatedAt: serverTimestamp()
      };

      if (initialData?.id) {
        await updateDoc(doc(db, "programs", initialData.id), payload);
        alert("تم تحديث خدمة الليموزين بنجاح!");
      } else {
        await addDoc(collection(db, "programs"), {
          ...payload,
          createdAt: serverTimestamp()
        });
        alert("تمت إضافة خدمة الليموزين بنجاح!");
      }
      onSuccess?.();
    } catch (error) {
      handleFirestoreError(error, initialData ? OperationType.UPDATE : OperationType.CREATE, initialData ? `programs/${initialData.id}` : "programs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-10 pb-20">
      <div className="mb-10">
        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-2">
          {initialData ? "تعديل خدمة ليموزين" : "إضافة خدمة ليموزين"}
        </h2>
        <p className="text-on-surface-variant text-lg opacity-80">
          قم بتعبئة البيانات التالية لإضافة مركبة جديدة إلى أسطولك المتاح.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Side Bar: Status & Image */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <Settings className="w-6 h-6 text-primary" />
              حالة الخدمة
            </h3>
            <div className="flex items-center justify-between p-5 bg-white rounded-2xl shadow-sm border border-outline-variant/5">
              <span className="font-bold text-on-surface">نشط حالياً</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={formData.status === 'active'}
                  onChange={(e) => handleInputChange("status", e.target.checked ? "active" : "inactive")}
                />
                <div className="w-14 h-7 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <p className="text-on-surface-variant text-xs mt-4 leading-relaxed font-medium">أول ما تفعل الخدمة، هتظهر فوراً للمسافرين في البحث.</p>
          </div>

          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
            <h3 className="text-xl font-bold mb-4">صورة المركبة</h3>
            <div className="aspect-video bg-surface-container-highest rounded-2xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center text-on-surface-variant cursor-pointer hover:bg-surface-variant/20 transition-colors group">
              <Camera className="w-10 h-10 text-primary/40 group-hover:scale-110 transition-transform" />
              <p className="font-bold mt-2">ارفع صورة شيك للعربية</p>
            </div>
          </div>
        </div>

        {/* Form Details */}
        <div className="md:col-span-8 space-y-6">
          {/* Basic Info */}
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <Building className="w-6 h-6 text-primary" />
              بيانات أساسية
            </h3>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant px-1">اسم الشركة (المورد) *</label>
              <div className="relative group">
                <div className="flex items-center bg-surface-container-high rounded-t-xl overflow-hidden focus-within:bg-white transition-colors">
                  <span className="px-5 text-primary border-l border-outline-variant/10">
                    <Link2 className="w-5 h-5" />
                  </span>
                  <select 
                    required
                    value={formData.supplierId}
                    onChange={(e) => handleInputChange("supplierId", e.target.value)}
                    className="flex-1 bg-transparent px-5 py-5 border-none focus:ring-0 text-on-surface font-bold appearance-none cursor-pointer"
                  >
                    <option value="">اختر المورد</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name || s.nameAr || "مورد بدون اسم"}</option>
                    ))}
                  </select>
                </div>
                <div className="h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300 mx-auto"></div>
                <p className="text-[10px] text-primary mt-2 font-black uppercase tracking-wider px-1">سيتم ربط الخدمة بملف المورد المعتمد</p>
              </div>
            </div>
          </div>

          {/* Car Specs */}
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <Car className="w-6 h-6 text-primary" />
              مواصفات العربية
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InputField label="موديل السيارة من سنة" placeholder="مثلاً: 2024" type="number" value={formData.year} onChange={(v: string) => handleInputChange("year", v)} />
              <InputField label="عدد الكراسي" placeholder="4" type="number" value={formData.seats} onChange={(v: string) => handleInputChange("seats", v)} />
              <InputField label="عدد الحقائب" placeholder="3" type="number" value={formData.bags} onChange={(v: string) => handleInputChange("bags", v)} />
            </div>

            <div className="mt-8 pt-6 border-t border-outline-variant/10">
              <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant block mb-4 text-right">أنواع وفئات السيارات المتاحة *</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {["سيدان", "6 راكب", "12 راكب", "20 راكب"].map((type) => {
                  const isSelected = carTypes.includes(type);
                  return (
                    <button
                      type="button"
                      key={type}
                      onClick={() => {
                        if (isSelected) {
                          setCarTypes(carTypes.filter(t => t !== type));
                        } else {
                          setCarTypes([...carTypes, type]);
                        }
                      }}
                      className={`flex flex-row-reverse items-center justify-between p-4 rounded-xl border-2 transition-all font-bold text-sm ${
                        isSelected 
                          ? "bg-primary/5 border-primary text-primary shadow-sm shadow-primary/5" 
                          : "bg-surface-container-high border-transparent text-on-surface hover:bg-surface-variant/20"
                      }`}
                    >
                      <span>{type}</span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        isSelected 
                          ? "border-primary bg-primary text-white" 
                          : "border-outline-variant bg-white"
                      }`}>
                        {isSelected && (
                          <svg className="w-3.5 h-3.5 fill-none stroke-current stroke-[3px]" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Service Info */}
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10 space-y-10">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <Info className="w-6 h-6 text-primary" />
              تفاصيل الخدمة
            </h3>
            
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant px-1">نوع الخدمة</label>
                  <div className="relative group">
                    <select 
                      className="w-full bg-surface-container-high px-5 py-5 rounded-t-xl border-none focus:ring-0 text-on-surface font-bold appearance-none cursor-pointer text-right"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                    >
                      <option value="intercity">بين المحافظات</option>
                      <option value="airport">توصيل للمطار</option>
                    </select>
                    <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none group-focus-within:text-primary transition-colors" />
                    <div className="h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300 mx-auto"></div>
                  </div>
                </div>

                <InputField 
                  label="منين؟ (نقطة الانطلاق)" 
                  placeholder="مثلاً: القاهرة، مطار سفنكس" 
                  value={formData.from} 
                  onChange={(v: string) => handleInputChange("from", v)} 
                />
              </div>

              <div className="grid grid-cols-1 gap-8">
                <InputField 
                  label="لفين؟ (نقطة الوصول)" 
                  placeholder="مثلاً: الإسكندرية، مطار القاهرة الدولي، شرم الشيخ، الجيزة" 
                  value={formData.to} 
                  onChange={(v: string) => handleInputChange("to", v)} 
                />
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10 space-y-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" />
              وصف الخدمة
            </h3>
            <div className="space-y-4 group">
              <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant px-1">وصف كامل للخدمة والمعايير</label>
              <textarea 
                className="w-full bg-surface-container-high px-6 py-6 rounded-t-xl border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline-variant min-h-[160px] resize-none shadow-sm transition-colors focus:bg-white text-right"
                placeholder="اكتب تفاصيل أكتر عن العربية والخدمة والمميزات..."
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
              />
              <div className="h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300 mx-auto"></div>
            </div>
          </div>

          {/* Policy Section */}
          <div className="bg-surface-container-low rounded-[2rem] p-8 shadow-sm border border-outline-variant/10 space-y-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-primary" />
              سياسة الحجز والإلغاء
            </h3>
            <div className="space-y-4 group">
              <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant px-1">الشروط والأحكام</label>
              <textarea 
                className="w-full bg-surface-container-high px-6 py-6 rounded-t-xl border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline-variant min-h-[160px] resize-none shadow-sm transition-colors focus:bg-white text-right"
                placeholder="اكتب هنا تفاصيل وشروط الحجز والإلغاء..."
                value={formData.policy}
                onChange={(e) => handleInputChange("policy", e.target.value)}
              />
              <div className="h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300 mx-auto"></div>
            </div>
          </div>

          {/* Enhanced Pricing Section */}
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-outline-variant/10 space-y-8 group transition-all duration-500 hover:shadow-xl hover:shadow-primary/5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <Settings className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-black text-on-surface tracking-tight">التسعير والعمولات</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1 p-6 rounded-2xl bg-surface-container-low space-y-4 border border-outline-variant/5 transition-all hover:bg-white hover:shadow-xl hover:shadow-primary/5">
                <label className="block text-[10px] font-black text-outline-variant uppercase tracking-widest px-1 text-right">سعر المورد الصافي (EGP)</label>
                <div className="relative">
                  <input 
                    type="number"
                    placeholder="0.00"
                    value={formData.netCost || ""}
                    onChange={(e) => handleInputChange("netCost", Number(e.target.value))}
                    className="w-full bg-transparent border-none p-0 text-3xl font-black text-on-surface focus:ring-0 tracking-tighter text-right ltr"
                  />
                  <span className="absolute -bottom-2 right-0 text-[10px] font-bold text-outline uppercase tracking-wider">التكلفة من المورد</span>
                </div>
              </div>

              <div className="lg:col-span-1 p-6 rounded-2xl bg-surface-container-low space-y-4 border border-outline-variant/5 transition-all hover:bg-white hover:shadow-xl hover:shadow-primary/5">
                <label className="block text-[10px] font-black text-outline-variant uppercase tracking-widest px-1 text-right">العمولة (%)</label>
                <div className="relative">
                  <input 
                    type="number"
                    placeholder="10"
                    value={formData.commission || ""}
                    onChange={(e) => handleInputChange("commission", Number(e.target.value))}
                    className="w-full bg-transparent border-none p-0 text-3xl font-black text-secondary focus:ring-0 tracking-tighter text-right ltr"
                  />
                  <span className="absolute -bottom-2 right-0 text-[10px] font-bold text-outline uppercase tracking-wider">نسبة الربح للاستفادة</span>
                </div>
              </div>

              <div className="lg:col-span-1 p-6 rounded-2xl bg-secondary/5 space-y-2 border-r-4 border-secondary shadow-sm flex flex-col justify-center">
                <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">مقدار الربح</label>
                <div className="text-3xl font-black text-secondary tracking-tighter">
                  {netCommission.toLocaleString()}
                  <span className="text-xs font-bold mr-2 opacity-50">EGP</span>
                </div>
                <p className="text-[10px] font-bold text-secondary/60 uppercase tracking-widest">صافي ربح الشركة</p>
              </div>

              <div className="lg:col-span-1 p-6 rounded-2xl bg-primary/5 space-y-2 border-r-4 border-primary shadow-sm flex flex-col justify-center">
                <label className="text-[10px] font-black text-primary uppercase tracking-widest px-1">سعر البيع النهائي</label>
                <div className="text-3xl font-black text-primary tracking-tighter">
                  {sellingPrice.toLocaleString()}
                  <span className="text-xs font-bold mr-2 opacity-50">EGP</span>
                </div>
                <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">السعر المعروض للعميل</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-4 pt-8">
            <button 
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-white py-6 rounded-2xl font-extrabold text-xl shadow-lg hover:shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95 flex items-center justify-center gap-4 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-7 h-7 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <CheckCircle className="w-7 h-7" />
                  {initialData ? "حفظ التعديلات" : "حفظ ونشر الخدمة"}
                </>
              )}
            </button>
            <button 
              type="button"
              onClick={() => onSuccess?.()}
              className="px-12 py-6 rounded-2xl font-bold border-2 border-outline-variant text-on-surface hover:bg-surface-container-high transition-all active:scale-95"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function InputField({ label, placeholder, type = "text", value, onChange }: any) {
  return (
    <div className="space-y-2 group">
      <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant px-1 block">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-container-high px-5 py-5 rounded-t-xl border-none focus:ring-0 text-on-surface font-bold placeholder:text-outline-variant shadow-sm transition-colors focus:bg-white"
      />
      <div className="h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300 mx-auto"></div>
    </div>
  );
}

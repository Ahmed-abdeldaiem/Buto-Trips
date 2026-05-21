import { useState, useEffect, FormEvent } from "react";
import { 
  User, 
  Phone, 
  Compass, 
  Calendar, 
  DollarSign, 
  CheckCircle,
  Loader2,
  ChevronDown,
  Info,
  Users,
  PlusCircle
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, getDocs, serverTimestamp } from "firebase/firestore";
import { Program, Booking, Client } from "../types";

interface BookingFormProps {
  initialData?: Booking;
  onSuccess?: () => void;
}

export default function BookingForm({ initialData, onSuccess }: BookingFormProps) {
  const [loading, setLoading] = useState(false);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [formData, setFormData] = useState({
    clientId: "",
    client: initialData?.client || "",
    phone: initialData?.phone || "",
    programId: initialData?.programId || "",
    programName: initialData?.program || "",
    amount: initialData?.amount || 0,
    status: (initialData?.status || "new") as any,
    notes: initialData?.notes || "",
    paymentMethod: initialData?.paymentMethod || "online",
    valuMonths: initialData?.valuMonths || 12
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        client: initialData.client || "",
        phone: initialData.phone || "",
        programId: initialData.programId || "",
        programName: initialData.program || "",
        amount: initialData.amount || 0,
        status: initialData.status as any,
        notes: initialData.notes || "",
        paymentMethod: initialData.paymentMethod || "online",
        valuMonths: initialData.valuMonths || 12
      });
    }
  }, [initialData]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progSnap, cliSnap] = await Promise.all([
          getDocs(collection(db, "programs")),
          getDocs(collection(db, "clients"))
        ]);
        
        const programsData = progSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Program[];
        setPrograms(programsData);

        const clientsData = cliSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Client[];
        setClients(clientsData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      // If program changes, update programName and maybe price
      if (field === "programId") {
        const selected = programs.find(p => p.id === value);
        if (selected) {
          newData.programName = selected.nameAr;
          newData.amount = selected.price;
        }
      }
      // If client changes from dropdown
      if (field === "clientId" && value !== "") {
        const selected = clients.find(c => c.id === value);
        if (selected) {
          newData.client = selected.name;
          newData.phone = selected.phone;
        }
      }
      return newData;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.client || !formData.programId) {
      alert("يرجى ملء البيانات الأساسية");
      return;
    }

    setLoading(true);
    try {
      if (initialData?.id) {
        await updateDoc(doc(db, "bookings", initialData.id), {
          client: formData.client,
          phone: formData.phone,
          program: formData.programName,
          programId: formData.programId,
          amount: formData.amount,
          status: formData.status,
          paymentMethod: formData.paymentMethod,
          valuMonths: formData.paymentMethod === 'valu' ? formData.valuMonths : null,
          updatedAt: serverTimestamp()
        });
        alert("تم تحديث الحجز بنجاح!");
      } else {
        await addDoc(collection(db, "bookings"), {
          client: formData.client,
          phone: formData.phone,
          program: formData.programName,
          programId: formData.programId,
          amount: formData.amount,
          status: formData.status,
          paymentMethod: formData.paymentMethod,
          valuMonths: formData.paymentMethod === 'valu' ? formData.valuMonths : null,
          date: new Date().toLocaleDateString('ar-EG'),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        alert("تمت إضافة الحجز بنجاح!");
      }
      onSuccess?.();
    } catch (error) {
      handleFirestoreError(error, initialData ? OperationType.UPDATE : OperationType.CREATE, initialData ? `bookings/${initialData.id}` : "bookings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-32">
      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-outline-variant/10 space-y-10">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-sm">
            <PlusCircle className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-on-surface tracking-tight">
            {initialData ? "تعديل بيانات الحجز" : "إضافة حجز جديد"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">اختيار عميل مسجل (اختياري)</label>
            <div className="relative">
              <select 
                value={formData.clientId}
                onChange={(e) => handleInputChange("clientId", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all"
              >
                <option value="">-- عميل جديد أو غير مسجل --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
              <Users className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
              <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">اسم العميل</label>
            <div className="relative">
              <input 
                type="text"
                required
                placeholder="أدخل اسم العميل بالكامل"
                value={formData.client}
                onChange={(e) => handleInputChange("client", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all shadow-sm"
              />
              <User className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
            </div>
          </div>

          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">رقم الهاتف</label>
            <div className="relative">
              <input 
                type="tel"
                placeholder="01xxxxxxxxx"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all shadow-sm"
              />
              <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">البرنامج السياحي</label>
            <div className="relative">
              <select 
                required
                value={formData.programId}
                onChange={(e) => handleInputChange("programId", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all"
              >
                <option value="">اختر البرنامج</option>
                {programs.map(p => (
                  <option key={p.id} value={p.id}>{p.nameAr}</option>
                ))}
              </select>
              <Compass className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
              <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">الحالة</label>
            <div className="relative">
              <select 
                value={formData.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all"
              >
                <option value="new">جديد</option>
                <option value="confirmed">تم التأكيد</option>
                <option value="pending">قيد الانتظار</option>
                <option value="cancelled">ملغي</option>
              </select>
              <Info className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
              <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">المبلغ الإجمالي</label>
            <div className="relative">
              <input 
                type="number"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", Number(e.target.value))}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all shadow-sm"
              />
              <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xs font-black text-outline/40 uppercase">EGP</span>
            </div>
          </div>

          <div className="space-y-3 group">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest leading-none px-1">طريقة الدفع</label>
            <div className="relative">
              <select 
                value={formData.paymentMethod}
                onChange={(e) => handleInputChange("paymentMethod", e.target.value)}
                className="w-full bg-surface-container-low px-6 py-4 pr-12 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 text-on-surface font-bold appearance-none shadow-sm cursor-pointer transition-all"
              >
                <option value="online">💳 دفع إلكتروني / أونلاين</option>
                <option value="valu">📱 تقسيط valU</option>
              </select>
              <Info className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant" />
              <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
            </div>
          </div>
        </div>

        {formData.paymentMethod === 'valu' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-cyan-50/50 rounded-3xl border border-cyan-100/50 space-y-3 md:space-y-0">
            <div className="space-y-3 md:col-span-2 text-right">
              <label className="block text-xs font-black text-[#00BCD4] uppercase tracking-widest leading-none px-1">مدة تقسيط valU</label>
              <div className="grid grid-cols-4 gap-4 mt-2">
                {[3, 6, 9, 12].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => handleInputChange("valuMonths", m)}
                    className={`py-4 rounded-2xl font-black text-lg transition-all border-2 text-center ${
                      formData.valuMonths === m 
                        ? 'bg-[#00BCD4] text-white border-[#00BCD4] shadow-md shadow-[#00BCD4]/10' 
                        : 'bg-white text-[#00BCD4] border-cyan-100 hover:bg-cyan-50/30'
                    }`}
                  >
                    {m} شهر
                    {formData.amount > 0 && (
                      <span className="block text-[10px] font-bold opacity-80 mt-1">
                        {~~(formData.amount / m)} ج/ش
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="pt-10 flex justify-center">
          <button 
            type="submit"
            disabled={loading}
            className="bg-primary text-white px-12 py-6 rounded-[2rem] font-black text-xl shadow-[0_20px_40px_rgba(0,188,212,0.3)] hover:scale-105 transition-all active:scale-95 flex items-center gap-4 justify-center min-w-[280px] disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle className="w-6 h-6 fill-white/10" />}
            تأكيد الحجز
          </button>
        </div>
      </form>
    </div>
  );
}


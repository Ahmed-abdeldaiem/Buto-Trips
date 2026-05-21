import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Calendar, 
  DollarSign, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  ChevronRight, 
  ChevronLeft,
  MoreVertical,
  Trash2,
  X,
  User,
  Phone,
  Globe,
  ShieldCheck,
  Tag,
  Info
} from "lucide-react";
import { Booking } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";

interface BookingsViewProps {
  data: Booking[];
  onEdit: (booking: Booking) => void;
}

export default function BookingsView({ data, onEdit }: BookingsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState<Booking | null>(null);

  const filteredData = data.filter(b => {
    const matchesSearch = 
      (b.client || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      (b.program || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.id || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = data.reduce((acc, curr) => acc + curr.amount, 0);
  const pendingCount = data.filter(b => b.status === 'pending').length;

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (confirm("هل أنت متأكد من مسح هذا الحجز؟ سيتم حذفه نهائياً من النظام.")) {
      try {
        await deleteDoc(doc(db, "bookings", id));
        alert("تم حذف الحجز بنجاح");
      } catch (error: any) {
        console.error("Delete Error:", error);
        if (error.message.includes("permission")) {
          alert("فشل الحذف: ليس لديك الصلاحيات الكافية لمسح هذا العنصر.");
        } else {
          alert("حدث خطأ غير متوقع أثناء الحذف. يرجى المحاولة لاحقاً.");
        }
        try {
          handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
        } catch (e) {
          // Alerted
        }
      }
    }
  };

  return (
    <div className="space-y-10">
      {/* Stats Overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <BookingStatCard 
          label="إجمالي الحجوزات" 
          value={data.length.toString()} 
          icon={Calendar} 
          color="bg-primary/10 text-primary" 
          delay={0.1}
        />
        <BookingStatCard 
          label="المبلغ الإجمالي" 
          value={totalAmount.toLocaleString()} 
          suffix="ج.م"
          icon={DollarSign} 
          color="bg-secondary-container/10 text-secondary-container" 
          delay={0.2}
        />
        <BookingStatCard 
          label="حجوزات قيد الانتظار" 
          value={pendingCount.toString()} 
          icon={Clock} 
          color="bg-amber-100 text-amber-600" 
          delay={0.3}
        />
      </section>
      {/* ... keeping the rest of table structure ... */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-outline-variant/15 rounded-[2.5rem] overflow-hidden shadow-sm"
      >
        {/* Filters Header */}
        <div className="p-8 border-b border-outline-variant/10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative flex-grow w-full lg:max-w-md">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
            <input 
              className="w-full bg-surface-container-low border border-outline-variant/10 h-12 pr-12 pl-4 rounded-xl focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all shadow-sm"
              placeholder="ابحث باسم العميل أو البرنامج..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 p-1.5 bg-surface-container-low rounded-2xl overflow-x-auto no-scrollbar border border-outline-variant/5">
            <button 
              onClick={() => setStatusFilter("all")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "all" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              الكل
            </button>
            <button 
              onClick={() => setStatusFilter("new")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "new" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              جديد
            </button>
            <button 
              onClick={() => setStatusFilter("confirmed")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "confirmed" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              مؤكد
            </button>
            <button 
              onClick={() => setStatusFilter("cancelled")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "cancelled" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              ملغي
            </button>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 border border-outline-variant/30 rounded-2xl text-xs font-black text-on-surface-variant hover:bg-surface-container-low transition-all">
              <Filter className="w-4 h-4" />
              تصفية
            </button>
            <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 border border-outline-variant/30 rounded-2xl text-xs font-black text-on-surface-variant hover:bg-surface-container-low transition-all">
              <Download className="w-4 h-4" />
              تصدير
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-surface-container-low/30 text-on-surface-variant">
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">العميل</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">البرنامج السياحي</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">التاريخ</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">التكلفة</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">الحالة</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredData.map((booking, idx) => (
                <tr key={booking.id} className="hover:bg-primary/5 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-primary-container/10 text-primary flex items-center justify-center font-black text-xs shadow-sm">
                        {booking.client.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-on-surface text-sm">{booking.client}</span>
                        <span className="text-[10px] text-outline font-bold tracking-wider">{booking.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-bold text-on-surface-variant text-sm tracking-tight">{booking.program}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-bold text-outline uppercase tracking-wider">{booking.date}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black text-primary tracking-tighter">{booking.amount.toLocaleString()} <span className="text-[10px]">ج.م</span></p>
                  </td>
                  <td className="px-8 py-6">
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td className="px-8 py-6 text-left">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedBookingForDetails(booking)}
                        title="عرض التفاصيل"
                        className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-primary text-on-surface/40 hover:text-white transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onEdit(booking)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary text-on-surface/40 hover:text-white transition-all"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(booking.id)}
                        title="مسح الحجز"
                        className="px-4 h-10 flex items-center justify-center gap-2 rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all border border-error/20 shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase">مسح</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer/Pagination */}
        <div className="px-8 py-6 bg-surface-container-low/20 border-t border-outline-variant/10 flex items-center justify-between">
          <p className="text-[10px] font-black text-outline uppercase tracking-[2px]">عرض 1-{filteredData.length} من أصل {filteredData.length} حجز</p>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-xl border border-outline-variant/20 flex items-center justify-center text-outline hover:bg-white transition-all shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button className="w-9 h-9 rounded-xl bg-primary text-white font-black text-xs shadow-lg shadow-primary/20">1</button>
            <button className="w-9 h-9 rounded-xl border border-outline-variant/20 font-black text-xs text-on-surface hover:bg-white transition-all">2</button>
            <button className="w-9 h-9 rounded-xl border border-outline-variant/20 font-black text-xs text-on-surface hover:bg-white transition-all">3</button>
            <button className="w-9 h-9 rounded-xl border border-outline-variant/20 flex items-center justify-center text-outline hover:bg-white transition-all shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Detail Modal */}
      {selectedBookingForDetails && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-[0_32px_100px_rgba(0,0,0,0.15)] overflow-hidden border border-outline-variant/10 flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-8 border-b border-outline-variant/10 flex items-center justify-between bg-surface-container-low/50">
              <button 
                onClick={() => setSelectedBookingForDetails(null)} 
                className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-outline hover:text-on-surface transition-all"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3 flex-row-reverse">
                <div className="p-2 bg-primary/15 rounded-xl text-primary font-bold">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-on-surface font-headline">تفاصيل الحجز</h3>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-8 overflow-y-auto space-y-8 text-right flex-1">
              {/* Main Booking Metadata Grid */}
              <div className="grid grid-cols-2 gap-6 pb-6 border-b border-outline-variant/10">
                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">العميل الرئيسي</span>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="font-bold text-on-surface text-base">{selectedBookingForDetails.client}</span>
                    <User className="w-4 h-4 text-primary" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">رقم الحجز</span>
                  <span className="font-mono text-xs text-outline font-bold tracking-wider select-all block">{selectedBookingForDetails.id}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">البرنامج</span>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="font-black text-primary text-base">{selectedBookingForDetails.program}</span>
                    <Globe className="w-4 h-4 text-primary" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">تاريخ الرحلة / الحجز</span>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="font-bold text-on-surface-variant text-sm">{selectedBookingForDetails.date}</span>
                    <Calendar className="w-4 h-4 text-outline" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">القيمة الإجمالية</span>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="font-black text-secondary text-lg">{selectedBookingForDetails.amount?.toLocaleString()} ج.م</span>
                    <DollarSign className="w-4 h-4 text-secondary" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">حالة الحجز</span>
                  <div className="flex justify-end pt-1">
                    <BookingStatusBadge status={selectedBookingForDetails.status} />
                  </div>
                </div>

                <div className="space-y-1 col-span-2">
                  <span className="text-xs font-black text-outline uppercase tracking-wider block">طريقة الدفع</span>
                  <div className="flex items-center gap-2 justify-end pt-1">
                    <span className="font-bold text-on-surface text-sm">
                      {selectedBookingForDetails.paymentMethod === 'online' ? (
                        <span className="text-primary font-black">💳 دفع إلكتروني / أونلاين</span>
                      ) : selectedBookingForDetails.paymentMethod === 'valu' ? (
                        <span className="text-[#00BCD4] font-black">
                          📱 تقسيط valU {selectedBookingForDetails.valuMonths ? `• خطة ${selectedBookingForDetails.valuMonths} شهر` : ""}
                        </span>
                      ) : (
                        <span className="text-neutral-500">💵 نقدي / غير محدد</span>
                      )}
                    </span>
                  </div>
                </div>

                {selectedBookingForDetails.phone && (
                  <div className="space-y-1 col-span-2">
                    <span className="text-xs font-black text-outline uppercase tracking-wider block">رقم الهاتف</span>
                    <div className="flex items-center gap-2 justify-end">
                      <span className="font-bold text-on-surface select-all text-sm">{selectedBookingForDetails.phone}</span>
                      <Phone className="w-4 h-4 text-outline" />
                    </div>
                  </div>
                )}
              </div>

              {/* Travelers Section */}
              <div className="space-y-4">
                <h4 className="font-black text-on-surface text-base flex items-center justify-end gap-2 flex-row-reverse border-r-4 border-primary pr-3">
                   بيانات المسافرين وجوازات السفر
                </h4>

                {selectedBookingForDetails.travelerDetails && selectedBookingForDetails.travelerDetails.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedBookingForDetails.travelerDetails.map((traveler, index) => (
                      <div key={index} className="bg-surface-container-low/40 p-5 rounded-3xl border border-outline-variant/10 text-right space-y-3 relative overflow-hidden shadow-sm">
                        <div className="flex justify-between flex-row-reverse items-center">
                          <span className="font-black text-on-surface text-base">{traveler.name || "مسافر بدون اسم"}</span>
                          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
                            {traveler.type === "adult" ? "بالغ" : "طفل"} • {traveler.gender}
                          </span>
                        </div>
                        {(traveler.passportNumber || traveler.passportExpiry) ? (
                          <div className="grid grid-cols-2 gap-4 pt-3 text-xs border-t border-outline-variant/10">
                            <div>
                              <span className="text-outline block font-black mb-1">تاريخ انتهاء الجواز</span>
                              <span className="font-bold text-on-surface">{traveler.passportExpiry || "غير متوفر"}</span>
                            </div>
                            <div>
                              <span className="text-outline block font-black mb-1">رقم الجواز</span>
                              <span className="font-bold text-on-surface select-all block font-mono">{traveler.passportNumber || "غير متوفر"}</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-outline font-bold">لا توجد بيانات جواز سفر مدخلة لهذا المسافر.</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : selectedBookingForDetails.travelers && selectedBookingForDetails.travelers.length > 0 ? (
                  <div className="bg-surface-container-low/40 p-5 rounded-3xl border border-outline-variant/10">
                    <p className="text-xs font-bold text-outline mb-3">الأسماء المسجلة:</p>
                    <div className="flex flex-wrap gap-2 justify-end">
                      {selectedBookingForDetails.travelers.map((name, index) => (
                        <span key={index} className="bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1.5 rounded-xl font-bold text-sm">
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-outline text-center py-4">لم يتم تسجيل أي مسافرين لهذا الحجز.</p>
                )}
              </div>

              {/* Notes Section if any */}
              {selectedBookingForDetails.notes && (
                <div className="bg-yellow-50/50 border border-yellow-100 rounded-3xl p-5 space-y-2">
                  <span className="text-xs font-black text-yellow-800 uppercase tracking-wider block">ملاحظات الحجز</span>
                  <p className="text-sm font-bold text-yellow-900 leading-relaxed">{selectedBookingForDetails.notes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-outline-variant/10 flex justify-end bg-surface-container-low/20">
              <button 
                onClick={() => setSelectedBookingForDetails(null)} 
                className="px-8 py-3 bg-on-surface text-white rounded-2xl font-black text-sm hover:opacity-90 active:scale-95 transition-all animate-none"
              >
                إغلاق
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function BookingStatCard({ label, value, icon: Icon, color, delay, suffix = "" }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-white border border-outline-variant/20 rounded-[2.5rem] p-8 shadow-sm flex items-center gap-6 group hover:shadow-xl hover:border-primary/20 transition-all duration-500"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 duration-500 transition-transform ${color}`}>
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-[10px] font-black text-outline uppercase tracking-[2px] leading-none mb-2">{label}</p>
        <p className="text-3xl font-black text-on-surface tracking-tighter leading-none">
          {value} {suffix && <span className="text-sm font-bold opacity-40">{suffix}</span>}
        </p>
      </div>
    </motion.div>
  );
}

function BookingStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    confirmed: "bg-green-100 text-green-700 shadow-sm shadow-green-100/50",
    new: "bg-orange-100 text-orange-600 shadow-sm shadow-orange-100/50",
    pending: "bg-amber-100 text-amber-600 shadow-sm shadow-amber-100/50",
    cancelled: "bg-surface-container-highest text-on-surface/50 border border-outline-variant/20",
  };
  
  const labels: Record<string, string> = {
    confirmed: "تم التأكيد",
    new: "جديد",
    pending: "قيد الانتظار",
    cancelled: "ملغي",
  };

  return (
    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap inline-flex items-center gap-1.5 ${styles[status]}`}>
      {status === 'confirmed' && <div className="w-1.5 h-1.5 rounded-full bg-green-700 animate-pulse" />}
      {labels[status]}
    </span>
  );
}

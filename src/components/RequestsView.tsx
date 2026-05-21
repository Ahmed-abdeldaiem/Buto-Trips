import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  User, 
  MapPin, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  CheckCircle, 
  XCircle,
  MoreVertical,
  Trash2,
  Calendar,
  Phone,
  Mail,
  Car,
  Compass,
  Moon
} from "lucide-react";
import { CustomerRequest } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";

interface RequestsViewProps {
  data: CustomerRequest[];
}

export default function RequestsView({ data }: RequestsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<CustomerRequest | null>(null);

  const filteredData = data.filter(r => {
    const matchesSearch = 
      (r.clientName || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      (r.destination || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.clientPhone || "").includes(searchQuery);
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (id: string, newStatus: CustomerRequest['status']) => {
    try {
      await updateDoc(doc(db, "special_requests", id), {
        status: newStatus
      });
      if (selectedRequest?.id === id) {
        setSelectedRequest({ ...selectedRequest, status: newStatus });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      handleFirestoreError(error, OperationType.UPDATE, "special_requests");
    }
  };

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (confirm("هل أنت متأكد من مسح هذا الطلب؟")) {
      try {
        await deleteDoc(doc(db, "special_requests", id));
        if (selectedRequest?.id === id) setSelectedRequest(null);
      } catch (error) {
        console.error("Delete Error:", error);
        handleFirestoreError(error, OperationType.DELETE, "special_requests");
      }
    }
  };

  const newRequestsCount = data.filter(r => r.status === 'new').length;

  return (
    <div className="space-y-10 relative">
      {/* Stats Overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RequestStatCard 
          label="إجمالي الطلبات" 
          value={data.length.toString()} 
          icon={Bell} 
          color="bg-primary/10 text-primary" 
          delay={0.1}
        />
        <RequestStatCard 
          label="طلبات جديدة" 
          value={newRequestsCount.toString()} 
          icon={Clock} 
          color="bg-orange-100 text-orange-600" 
          delay={0.2}
        />
        <RequestStatCard 
          label="طلبات تمت تلبيتها" 
          value={data.filter(r => r.status === 'fulfilled').length.toString()} 
          icon={CheckCircle} 
          color="bg-green-100 text-green-600" 
          delay={0.3}
        />
      </section>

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
              placeholder="ابحث باسم العميل أو الوجهة أو الموبايل..."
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
              onClick={() => setStatusFilter("contacted")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "contacted" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              تم التواصل
            </button>
            <button 
              onClick={() => setStatusFilter("fulfilled")}
              className={`px-6 py-2 rounded-xl font-black text-xs transition-all ${statusFilter === "fulfilled" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-on-surface/60 hover:bg-white"}`}
            >
              تمت التلبية
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-surface-container-low/30 text-on-surface-variant">
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">العميل</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">النوع والوجهة</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">الميزانية والتاريخ</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest">الحالة</th>
                <th className="px-8 py-5 font-black text-xs uppercase tracking-widest text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredData.map((request) => (
                <tr key={request.id} className="hover:bg-primary/5 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-primary-container/10 text-primary flex items-center justify-center font-black text-xs shadow-sm capitalize">
                        {request.clientName[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-on-surface text-sm">{request.clientName}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="w-3 h-3 text-secondary" />
                          <span className="text-[10px] text-outline font-bold tracking-wider">{request.clientPhone}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <TypeIcon type={request.type} />
                        <span className="text-xs font-black text-primary uppercase tracking-widest">{formatType(request.type)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 opacity-60">
                        <MapPin className="w-3 h-3" />
                        <span className="text-xs font-bold text-on-surface tracking-tight">{request.destination}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-on-surface">{request.details?.budget ? `${request.details.budget} ج.م` : "غير محدد"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 opacity-60">
                        <Calendar className="w-3 h-3" />
                        <span className="text-[10px] font-bold text-on-surface tracking-tight">{request.details?.date || "غير محدد"}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <RequestStatusBadge status={request.status} />
                  </td>
                  <td className="px-8 py-6 text-left">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedRequest(request)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-highest text-on-surface hover:bg-primary hover:text-white transition-all shadow-sm"
                        title="تفاصيل"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {request.status === 'new' && (
                        <button 
                          onClick={() => handleUpdateStatus(request.id, 'contacted')}
                          title="تم التواصل"
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all shadow-sm"
                        >
                          <Phone className="w-4 h-4" />
                        </button>
                      )}
                      {request.status !== 'fulfilled' && (
                        <button 
                          onClick={() => handleUpdateStatus(request.id, 'fulfilled')}
                          title="تمت التلبية"
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-green-100 text-green-700 hover:bg-green-600 hover:text-white transition-all shadow-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(request.id)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 border-b border-outline-variant/10 flex items-center justify-between bg-surface-container-low/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <TypeIcon type={selectedRequest.type} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-on-surface">تفاصيل طلب {formatType(selectedRequest.type)}</h2>
                    <p className="text-xs font-bold text-outline uppercase tracking-widest mt-0.5">طلب رقم: {selectedRequest.id.slice(-6).toUpperCase()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedRequest(null)}
                  className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center transition-all bg-surface-container-low"
                >
                  <XCircle className="w-6 h-6 text-outline" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar text-right">
                {/* Client Info */}
                <section className="space-y-4">
                  <h3 className="text-sm font-black text-primary uppercase tracking-[2px] border-r-4 border-primary pr-4">بيانات العميل</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/5">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">الاسم بالكامل</p>
                      <p className="font-bold text-on-surface">{selectedRequest.clientName}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">رقم الموبايل</p>
                      <div className="flex items-center justify-end gap-2 text-primary font-bold">
                        <span>{selectedRequest.clientPhone}</span>
                        <Phone className="w-3 h-3" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">البريد الإلكتروني</p>
                      <p className="font-bold text-on-surface">{selectedRequest.clientEmail || "غير متوفر"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">تاريخ الطلب</p>
                      <p className="font-bold text-on-surface">
                        {selectedRequest.createdAt?.toDate ? selectedRequest.createdAt.toDate().toLocaleString('ar-EG') : "غير متوفر"}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Trip Details */}
                <section className="space-y-4">
                  <h3 className="text-sm font-black text-primary uppercase tracking-[2px] border-r-4 border-primary pr-4">تفاصيل الرحلة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/5">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">الوجهة</p>
                      <div className="flex items-center justify-end gap-2 font-bold text-on-surface">
                        <span>{selectedRequest.destination}</span>
                        <MapPin className="w-3 h-3 text-secondary" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">{selectedRequest.details?.endDate ? 'تاريخ السفر (من - إلى)' : 'تاريخ السفر المقترح'}</p>
                      <div className="flex items-center justify-end gap-2 font-bold text-on-surface">
                        <span>
                          {selectedRequest.details?.date || "غير محدد"}
                          {selectedRequest.details?.endDate && ` - ${selectedRequest.details.endDate}`}
                        </span>
                        <Calendar className="w-3 h-3 text-secondary" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">الميزانية التقريبية</p>
                      <div className="flex items-center justify-end gap-2 font-black text-green-600">
                        <span>{selectedRequest.details?.budget ? `${selectedRequest.details.budget} ج.م` : "غير محدد"}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">عدد الأيام المطلوبة</p>
                      <div className="flex items-center justify-end gap-2 font-black text-on-surface">
                        <span>{selectedRequest.details?.requestedDays || "غير محدد"} أيام</span>
                        <Clock className="w-3 h-3 text-secondary" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-outline uppercase">عدد الأفراد</p>
                      <p className="font-bold text-on-surface">
                        {selectedRequest.details?.adults} بالغين، {selectedRequest.details?.kids} أطفال
                      </p>
                    </div>
                  </div>
                </section>

                {/* Umrah Specific (Conditional) */}
                {selectedRequest.type === 'umrah' && (
                  <section className="space-y-4">
                    <h3 className="text-sm font-black text-primary uppercase tracking-[2px] border-r-4 border-primary pr-4">بيانات العمرة</h3>
                    <div className="space-y-6 bg-orange-50/50 p-6 rounded-3xl border border-orange-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-orange-100">
                          <Moon className="w-4 h-4 text-orange-600" />
                          <span className="text-xs font-bold">طريقة السفر: {selectedRequest.details?.travelMethod === 'air' ? 'طيران' : 'بري'}</span>
                        </div>
                        <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-orange-100">
                          <Compass className="w-4 h-4 text-orange-600" />
                          <span className="text-xs font-bold">السكن: {selectedRequest.details?.hotelRating} - {selectedRequest.details?.hotelDistance}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <p className="text-[10px] font-black text-orange-400 uppercase">البرنامج يشمل</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedRequest.details?.umrahIncludes?.visa && <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-[10px] font-bold">تأشيرة</span>}
                          {selectedRequest.details?.umrahIncludes?.flights && <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-[10px] font-bold">طيران</span>}
                          {selectedRequest.details?.umrahIncludes?.meals && <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-[10px] font-bold">وجبات</span>}
                          {selectedRequest.details?.umrahIncludes?.transfers && <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-[10px] font-bold">انتقالات</span>}
                        </div>
                      </div>
                      
                      {selectedRequest.details?.hotelName && (
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-orange-400 uppercase">الفندق المفضل</p>
                          <p className="font-bold text-on-surface">{selectedRequest.details.hotelName}</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* Additional Details */}
                <section className="space-y-4">
                  <h3 className="text-sm font-black text-primary uppercase tracking-[2px] border-r-4 border-primary pr-4">تفاصيل إضافية</h3>
                  <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/5">
                    <p className="text-sm font-bold text-on-surface leading-relaxed whitespace-pre-wrap">
                      {selectedRequest.details?.additionalDetails || "لا توجد تفاصيل إضافية ملقدمة."}
                    </p>
                  </div>
                </section>
              </div>

              {/* Actions Footer */}
              <div className="p-8 bg-surface-container-low/50 border-t border-outline-variant/10 flex items-center justify-between">
                <div className="flex gap-3">
                  <button 
                    onClick={() => handleDelete(selectedRequest.id)}
                    className="px-6 py-3 rounded-2xl bg-error/10 text-error font-black text-xs hover:bg-error hover:text-white transition-all shadow-sm"
                  >
                    حذف الطلب
                  </button>
                </div>
                <div className="flex gap-3">
                  {selectedRequest.status !== 'contacted' && (
                    <button 
                      onClick={() => handleUpdateStatus(selectedRequest.id, 'contacted')}
                      className="px-8 py-3 rounded-2xl bg-primary/10 text-primary font-black text-xs hover:bg-primary hover:text-white transition-all shadow-sm"
                    >
                      تميز كـ "تم التواصل"
                    </button>
                  )}
                  {selectedRequest.status !== 'fulfilled' && (
                    <button 
                      onClick={() => handleUpdateStatus(selectedRequest.id, 'fulfilled')}
                      className="px-8 py-3 rounded-2xl bg-green-600 text-white font-black text-xs shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      تميز كـ "تمت التلبية"
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RequestStatCard({ label, value, icon: Icon, color, delay }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-white border border-outline-variant/20 rounded-[2.5rem] p-8 shadow-sm flex items-center gap-6 group hover:shadow-xl transition-all duration-500"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${color}`}>
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-[10px] font-black text-outline uppercase tracking-[2px] mb-2">{label}</p>
        <p className="text-3xl font-black text-on-surface tracking-tighter">{value}</p>
      </div>
    </motion.div>
  );
}

function RequestStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: "bg-orange-100 text-orange-600",
    contacted: "bg-primary/10 text-primary",
    fulfilled: "bg-green-100 text-green-700",
    cancelled: "bg-surface-container-highest text-on-surface/50",
  };
  
  const labels: Record<string, string> = {
    new: "جديد",
    contacted: "تم التواصل",
    fulfilled: "تمت التلبية",
    cancelled: "ملغي",
  };

  return (
    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap inline-flex items-center gap-1.5 ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function TypeIcon({ type }: { type: string }) {
  switch (type) {
    case 'car_only': return <Car className="w-4 h-4" />;
    case 'domestic_trip': return <Compass className="w-4 h-4" />;
    case 'umrah': return <Moon className="w-4 h-4 shrink-0" />;
    default: return <Bell className="w-4 h-4" />;
  }
}

function formatType(type: string) {
  switch (type) {
    case 'car_only': return "سيارة فقط";
    case 'domestic_trip': return "رحلة داخلية";
    case 'umrah': return "عمرة";
    default: return "طلب مخصص";
  }
}

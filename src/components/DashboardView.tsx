import { motion } from "motion/react";
import { 
  BookOpen, 
  DollarSign, 
  Map, 
  Wallet, 
  ArrowLeft, 
  Trash2,
  TrendingUp,
  Trash
} from "lucide-react";
import { Program, Booking, Supplier } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";

const chartData = [
  { name: "Jan", value: 400 },
  { name: "Feb", value: 300 },
  { name: "Mar", value: 600 },
  { name: "Apr", value: 800 },
  { name: "May", value: 500 },
  { name: "Jun", value: 900 },
];

const ResentBookingsData = [
  { id: "BK-9021", avatar: "أ.ع", client: "أحمد علي", program: "عمرة رجب - الفاخرة", company: "نيولاين تورز", paid: "45,000", commission: "1,200", date: "24 مايو، 2024", tripDate: "15 يونيو، 2024", status: "confirmed", color: "bg-primary-fixed text-primary" },
  { id: "BK-9022", avatar: "س.م", client: "سارة محمود", program: "رحلة الغردقة - 4 أيام", company: "ترافكو مصر", paid: "8,400", commission: "450", date: "23 مايو، 2024", tripDate: "10 يوليو، 2024", status: "pending", color: "bg-secondary-fixed text-secondary" },
  { id: "BK-9023", avatar: "ي.م", client: "يوسف محمد", program: "دهب وسانت كاترين", company: "ستار ترافيل", paid: "3,200", commission: "300", date: "22 مايو، 2024", tripDate: "05 يونيو، 2024", status: "confirmed", color: "bg-tertiary-fixed text-tertiary" },
  { id: "BK-9024", avatar: "ن.هـ", client: "نهى هاني", program: "نايل كروز الأقصر", company: "إيجيبت تورز", paid: "12,500", commission: "800", date: "22 مايو، 2024", tripDate: "12 ديسمبر، 2024", status: "cancelled", color: "bg-surface-container-highest text-on-surface" },
];

const topPrograms = [
  { name: "عمرة رجب - برنامج الفنادق المطلة", supplier: "نيولاين تورز", stats: "85 حجزاً هذا الشهر" },
  { name: "رحلة الصيف - ريكسوس الغردقة", supplier: "ترافكو مصر", stats: "62 حجزاً هذا الشهر" },
  { name: "نايل كروز الأقصر وأسوان - الشتاء", supplier: "إيجيبت تورز", stats: "48 حجزاً هذا الشهر" },
];

interface DashboardViewProps {
  programs: Program[];
  bookings: Booking[];
  suppliers: Supplier[];
}

export default function DashboardView({ programs, bookings, suppliers }: DashboardViewProps) {
  const totalRevenue = bookings.reduce((acc, curr) => acc + curr.amount, 0);
  const activeProgramsCount = programs.filter(p => p.status === 'active').length;
  const recentBookings = [...bookings]
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
    .slice(0, 5);

  const handleDelete = async (id: string, type: 'bookings' | 'programs' | 'suppliers') => {
    const label = type === 'bookings' ? 'الحجز' : type === 'programs' ? 'البرنامج' : 'المورد';
    if (confirm(`هل أنت متأكد من مسح هذا ${label}؟ نعم، سيتم حذفه نهائياً.`)) {
      try {
        await deleteDoc(doc(db, type, id));
        alert(`تم حذف ${label} بنجاح`);
      } catch (error: any) {
        console.error("Delete Error:", error);
        if (error.message.includes("permission")) {
          alert("فشل الحذف: ليس لديك الصلاحيات الكافية لمسح هذا العنصر.");
        } else {
          alert("حدث خطأ غير متوقع أثناء الحذف. يرجى المحاولة لاحقاً.");
        }
        try {
          handleFirestoreError(error, OperationType.DELETE, `${type}/${id}`);
        } catch (e) {
          // Alerted
        }
      }
    }
  };

  return (
    <div className="space-y-10">
      {/* Operational Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard icon={BookOpen} label="إجمالي الحجوزات" value={bookings.length.toLocaleString()} color="bg-secondary-fixed text-secondary" delay={0.1} />
        <StatCard icon={DollarSign} label="إجمالي الإيرادات" value={(totalRevenue / 1000).toFixed(1) + "K"} suffix="ج.م" color="bg-tertiary-fixed text-tertiary" delay={0.2} />
        <StatCard icon={Map} label="البرامج النشطة" value={activeProgramsCount.toString()} color="bg-primary-fixed text-primary" delay={0.3} />
        <StatCard icon={Wallet} label="الموردين" value={suppliers.length.toString()} color="bg-primary-fixed-dim/20 text-on-primary-fixed-variant" delay={0.4} />
      </section>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-12 gap-8">
        
        {/* Detailed Bookings Column */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          
          {/* Table Container */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-outline-variant/10"
          >
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-black text-on-surface">أحدث الحجوزات</h3>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-right min-w-[600px]">
                <thead>
                  <tr className="border-b border-outline-variant/10 text-outline text-[10px] font-black uppercase tracking-[2px]">
                    <th className="pb-6">العميل</th>
                    <th className="pb-6">البرنامج</th>
                    <th className="pb-6 text-center">المبلغ</th>
                    <th className="pb-6">الحالة</th>
                    <th className="pb-6 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/5">
                  {recentBookings.map((book) => (
                    <tr key={book.id} className="group hover:bg-surface-container-low transition-colors">
                      <td className="py-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shadow-sm bg-primary/10 text-primary`}>
                            {book.client[0]}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-on-surface text-sm">{book.client}</span>
                            <span className="text-[10px] text-outline font-bold truncate max-w-[100px]">{book.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-5">
                        <span className="text-on-surface-variant font-bold text-sm tracking-tight">{book.program}</span>
                      </td>
                      <td className="py-5 text-center font-black text-on-surface text-sm tracking-tighter">{book.amount.toLocaleString()} <span className="text-[10px] opacity-50">ج.م</span></td>
                      <td className="py-5">
                        <StatusBadge status={book.status} />
                      </td>
                      <td className="py-5 text-left">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleDelete(book.id, 'bookings')}
                            className="p-2 rounded-lg hover:bg-error/10 text-error transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {recentBookings.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-outline-variant font-bold">لا يوجد حجوزات حالياً</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Analytical Sidebar Column */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          
          {/* Best Performers List Placeholder */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-outline-variant/10"
          >
            <h3 className="text-xl font-black text-on-surface mb-8">إحصائيات البرامج</h3>
            <div className="space-y-6">
              <ProgressBar label="العمرة" value={programs.filter(p => p.category === 'عمرة').length > 0 ? Math.round((programs.filter(p => p.category === 'عمرة').length / programs.length) * 100) : 0} color="bg-secondary-container" />
              <ProgressBar label="سياحة داخلية" value={programs.filter(p => p.category === 'سياحة داخلية').length > 0 ? Math.round((programs.filter(p => p.category === 'سياحة داخلية').length / programs.length) * 100) : 0} color="bg-primary" />
              <ProgressBar label="الليموزين" value={programs.filter(p => p.category === 'ليموزين').length > 0 ? Math.round((programs.filter(p => p.category === 'ليموزين').length / programs.length) * 100) : 0} color="bg-tertiary" />
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, suffix = "", color, delay }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="glass-card p-8 rounded-[2.5rem] group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 overflow-hidden relative"
    >
      <div className={`p-4 rounded-2xl w-fit mb-6 transition-transform group-hover:scale-110 duration-500 shadow-sm ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-outline font-black mb-2 text-xs uppercase tracking-widest opacity-70">{label}</p>
      <h2 className="text-4xl font-black text-on-surface tracking-tighter">
        {value} <span className="text-lg font-medium opacity-50">{suffix}</span>
      </h2>
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-current opacity-[0.03] rounded-full group-hover:scale-150 transition-transform duration-700" />
    </motion.div>
  );
}

function ProgressBar({ label, value, color }: any) {
  return (
    <div className="group">
      <div className="flex justify-between items-baseline mb-3">
        <span className="text-on-surface-variant font-black text-xs uppercase tracking-[1px]">{label}</span>
        <span className="text-on-surface font-black text-lg tracking-tighter">{value}%</span>
      </div>
      <div className="h-2.5 bg-surface-container rounded-full overflow-hidden shadow-inner p-0.5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1.5, ease: "circOut" }}
          className={`h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] ${color}`} 
        />
      </div>
    </div>
  );
}

function Tab({ label, active }: any) {
  return (
    <button className={`px-6 py-2.5 rounded-xl font-black text-xs whitespace-nowrap transition-all ${
      active ? "bg-primary text-white shadow-xl shadow-primary/25 scale-105" : "text-on-surface hover:bg-primary/5 opacity-60 hover:opacity-100"
    }`}>
      {label}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    confirmed: "bg-green-50 text-green-700",
    pending: "bg-tertiary-fixed text-tertiary",
    cancelled: "bg-surface-container-highest text-on-surface opacity-50",
  };
  
  const labels: Record<string, string> = {
    confirmed: "تم التأكيد",
    pending: "قيد المراجعة",
    cancelled: "ملغي",
  };

  return (
    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

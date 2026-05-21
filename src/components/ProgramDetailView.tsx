import React from "react";
import { motion } from "motion/react";
import { 
  ArrowRight, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Info, 
  ListChecks, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Star
} from "lucide-react";
import { Program } from "../types";

interface ProgramDetailViewProps {
  program: Program;
  onBack: () => void;
}

export default function ProgramDetailView({ program, onBack }: ProgramDetailViewProps) {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-outline-variant/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all active:scale-95 group"
          >
            <ArrowRight className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                program.category === 'عمرة' ? 'bg-primary-fixed text-on-primary-fixed' :
                program.category === 'سياحة داخلية' ? 'bg-secondary-fixed text-on-secondary-fixed' :
                'bg-tertiary-fixed text-on-tertiary-fixed'
              }`}>
                {program.category}
              </span>
              <span className="text-outline text-[10px] font-black uppercase tracking-[2px]">PRG-{program.id.slice(-4).toUpperCase()}</span>
            </div>
            <h1 className="text-4xl font-black text-on-surface tracking-tight font-headline">{program.nameAr}</h1>
            <p className="text-outline text-lg font-medium font-headline">{program.nameEn}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-[2.5rem] border border-outline-variant/10 shadow-sm flex items-center gap-8 min-w-[300px]">
          <div className="flex-1 text-center border-l border-outline-variant/10">
            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">السـعر للفرد</p>
            <p className="text-3xl font-black text-primary font-manrope">
              {program.price.toLocaleString()} 
              <span className="text-xs font-bold text-primary/50 mr-1 uppercase">ج.م</span>
            </p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">المدة</p>
            <p className="text-xl font-black text-on-surface">
              {program.days} <span className="text-xs opacity-50">أيـام</span>
              <span className="mx-2 text-outline-variant">/</span>
              {program.nights} <span className="text-xs opacity-50">ليالي</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details & Sections */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-outline-variant/10 shadow-sm space-y-4">
              <div className="flex items-center gap-4 text-primary">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black font-headline">بيانات الوجهة</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">الوجهـة</p>
                  <p className="font-bold text-on-surface">{program.destination || "غير محدد"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">نقطة الانطلاق</p>
                  <p className="font-bold text-on-surface">{program.startCity || "القاهرة"}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-outline-variant/10 shadow-sm space-y-4">
              <div className="flex items-center gap-4 text-secondary">
                <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black font-headline">بيانات المورد</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">اسم المورد</p>
                  <p className="font-bold text-on-surface">{program.supplier}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">حالة التوثيق</p>
                  <div className="flex items-center gap-1 text-primary text-xs font-black uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    شريك موثق
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Itinerary Section */}
          <SectionContainer icon={Clock} title="خط سير الرحلة (Itinerary)" color="text-primary">
            <div className="prose prose-slate max-w-none">
              {program.itinerary ? (
                <div className="whitespace-pre-line text-on-surface-variant leading-relaxed font-medium">
                  {program.itinerary}
                </div>
              ) : (
                <p className="text-outline italic">لا يوجد تفاصيل لخط سير الرحلة حالياً.</p>
              )}
            </div>
          </SectionContainer>

          {/* Inclusions Section */}
          <SectionContainer icon={ListChecks} title="ماذا تشمل الرحلة؟ (Inclusions)" color="text-secondary">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {program.inclusions && program.inclusions.length > 0 ? (
                program.inclusions.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/5">
                    <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                    <span className="font-bold text-on-surface text-sm">{item}</span>
                  </div>
                ))
              ) : (
                <p className="text-outline italic col-span-2">لا يوجد قائمة تشملها الرحلة موضحة حالياً.</p>
              )}
            </div>
          </SectionContainer>

          {/* Accommodation Info (Special for Umrah) */}
          {program.category === 'عمرة' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <HotelCard 
                title="فندق مكة المكرمة" 
                hotelName={program.makkahHotel} 
                rating={program.makkahHotelRating} 
                distance={program.makkahDistance} 
              />
              <HotelCard 
                title="فندق المدينة المنورة" 
                hotelName={program.madinahHotel} 
                rating={program.madinahHotelRating} 
                distance={program.madinahDistance} 
              />
            </div>
          )}
        </div>

        {/* Right Column: Policies & Metadata */}
        <div className="space-y-8">
          {/* Booking Policies */}
          <SectionContainer icon={FileText} title="سياسات الحجز" color="text-tertiary">
            <div className="space-y-4">
              <div className="bg-tertiary/5 p-6 rounded-3xl border border-tertiary/10">
                <h4 className="font-black text-sm text-tertiary mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  سياسة التأكيد
                </h4>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {program.bookingPolicies || "تطبق الشروط والأحكام العامة للمورد."}
                </p>
              </div>
              
              <div className="bg-error/5 p-6 rounded-3xl border border-error/10">
                <h4 className="font-black text-sm text-error mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  سياسة الإلغاء
                </h4>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {program.cancellationPolicies || "يتم التواصل مع خدمة العملاء لمعرفة سياسة الإلغاء لهذا البرنامج."}
                </p>
              </div>
            </div>
          </SectionContainer>

          {/* Description */}
          <SectionContainer icon={Info} title="وصف إضافي" color="text-primary-container">
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {program.description || "لا يوجد وصف إضافي متاح لهذا البرنامج."}
            </p>
          </SectionContainer>

          {/* Quick Stats Sidebar */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-outline-variant/10 shadow-sm space-y-6">
            <h3 className="font-black text-on-surface font-headline border-b border-outline-variant/10 pb-4">إحصائيات سريعة</h3>
            <div className="space-y-4">
              <SidebarStat label="حالة البرنامج" value={program.status === 'active' ? 'نشـط' : 'مسودة'} color={program.status === 'active' ? 'text-primary' : 'text-outline'} />
              <SidebarStat label="تاريخ البدء" value={program.startDate || "متاح دائماً"} />
              <SidebarStat label="وسيلة النقل" value={program.transportType || "غير محدد"} />
              <SidebarStat label="التقييم المتوقع" value={`${program.rating || 4.5} / 5`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionContainer({ icon: Icon, title, color, children }: any) {
  return (
    <div className="bg-white p-10 rounded-[3rem] border border-outline-variant/10 shadow-sm space-y-8 overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-32 h-32 ${color.replace('text-', 'bg-')}/5 rounded-full blur-3xl -mr-16 -mt-16`} />
      <div className="flex items-center gap-4 relative z-10">
        <div className={`w-12 h-12 rounded-2xl ${color.replace('text-', 'bg-')}/10 flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <h3 className={`text-2xl font-black font-headline ${color}`}>{title}</h3>
      </div>
      <div className="relative z-10 pt-2">
        {children}
      </div>
    </div>
  );
}

function HotelCard({ title, hotelName, rating, distance }: any) {
  return (
    <div className="bg-surface-container-low p-10 rounded-[2.5rem] border border-outline-variant/10 shadow-sm space-y-6">
      <h3 className="font-black text-primary font-headline">{title}</h3>
      <div className="space-y-3">
        <div>
          <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">اسم الفنـدق</p>
          <p className="font-bold text-on-surface text-lg">{hotelName || "سيتم التحديد لاحقاً"}</p>
        </div>
        <div className="flex justify-between items-center bg-white px-6 py-4 rounded-2xl shadow-sm border border-outline-variant/5">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span className="font-black text-sm">{rating || "٤ نجوم"}</span>
          </div>
          <div className="flex items-center gap-2 text-primary font-bold text-xs">
            <MapPin className="w-4 h-4" />
            <span>{distance || "مركز المدينة"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarStat({ label, value, color = "text-on-surface" }: any) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm font-bold text-on-surface-variant opacity-60">{label}</span>
      <span className={`font-black text-sm ${color}`}>{value}</span>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, Search, MapPin, Calendar, User, Heart, LogOut, Waves,
  Star, ChevronRight, Filter, Car, Moon, Globe, ChevronLeft, Hotel,
  Smartphone, Mail, Lock, ShieldCheck, Trash2, Plus, Navigation,
  Menu, Bell, Settings, Ticket, ArrowLeft, ArrowRight, Clock,
  Users, Share2, CheckCircle2, AlertCircle, Info, Scan, Phone,
  ArrowRightLeft, HelpCircle, Sparkles, CheckCircle, SendHorizontal,
  Receipt, Download, BadgeCheck, Send, Home, Save, Handshake,
  MessageSquare, History, X, FileText, AirVent, Luggage, Plane, MessageCircle,
  Bus, Map, MoreVertical, Wallet, CreditCard, Headset, Minus, Loader2,
  TrendingUp, PanelsTopLeft, Sparkle
} from "lucide-react";

const agencies = [
  {
    id: "nile-horizon",
    nameAr: "نايل هورايزون للسياحة",
    nameEn: "Nile Horizon Tours",
    location: "القاهرة، مصر",
    experience: 10,
    travelers: 5000,
    rating: 4.9,
    description: "إحنا في نايل هورايزون بنآمن إن السفر مش مجرد تذكرة وأوتيل، السفر هو حكاية بتعيشها. بنهتم بكل تفصيلة في رحلتك عشان نضمن لك خدمة تليق بتاريخنا وتراثنا المصري الأصيل، بجودة عالمية وراحة مالهاش مثيل.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYhA4Ne-02YmvVx7k3dwn-VLswfptffTuMCAb3gErUjHrU_qLdik57OAjYaZUUh2R6WwhN6FrdEZVicUNaknl2XF4dHsLEWW6fjOell3gNmmDjzdjAv5rF7ZvucZoF_a1_0qCf_DhsM4zP66G5W_GRuiTGFQY_01cNNOKrb8pOaqn4v5PWTBPV9u98EVDlTDujYq8UwlAcel-YFChnHjPx48VGXLsyvw6sm6ZyDuyOph3gjvtVzixaGnDh40Bk1bkVCFruk1k-8jw",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuAygGHBKWIjopLXd7SPXGIUQE19Lc6hSQ_TwW3kPpbzdmDfsUbcEAVq1JfvWlUIQ6rbNV8cyNbv1p2sn3azKJfqENyAc4LtY5rPR1szDs0uefzGHS_g9Hj_Hr7WJmcnN3TOA7t5YVVB2TbHV8Xye70keHCkWwix55o_Eh-PNkOP3lHP5UVRBujK6vpfAoxETtvajmOc8XElHSdeysFqWN2g6LW0l39LB-2RKVI3OxW9x9mkWT9oBwLTllaw22Ocsp3aUpGnYRVloCg"
  }
];

const APP_LOGO = "https://lh3.googleusercontent.com/d/1a1msJfh0DeXnf-ypEbmULIi4W_kcJo0I";

import { Program } from "../types";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from "firebase/firestore";
import TravelerAuth from "./TravelerAuth";

const getCarTypeMaxCapacity = (type: string): number => {
  if (!type) return 4;
  if (type.includes("سيدان")) return 4;
  if (type.includes("6")) return 6;
  if (type.includes("12")) return 12;
  if (type.includes("20")) return 20;
  return 4;
};

interface TravelerAppProps {
  programs: Program[];
  onExit: () => void;
}

export default function TravelerApp({ programs, onExit }: TravelerAppProps) {
  const [view, setView] = useState<"catalog" | "search" | "bookings" | "profile" | "item-detail" | "profile-settings" | "profile-addresses" | "add-address" | "special-request" | "compare-programs" | "request-success" | "logout-confirm" | "traveler-info" | "payment-method" | "valu-setup" | "valu-otp" | "all-offers" | "limousine-catalog" | "limousine-booking" | "limousine-payment" | "agency-profile" | "domestic-programs" | "booking-selection" | "wishlist" | "survey">("catalog");
  const [bookingTab, setBookingTab] = useState<"upcoming" | "past">("upcoming");
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [selectedBookingForSurvey, setSelectedBookingForSurvey] = useState<any>(null);
  const [surveyData, setSurveyData] = useState({ rating: 0, feedback: "", tags: [] as string[] });
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };
  const [selectedCar, setSelectedCar] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState<any>(null);
  const [limoRideData, setLimoRideData] = useState({
    pickup: "التجمع الخامس",
    destination: "مطار القاهرة",
    date: "2024-10-25",
    time: "10:00",
    modelYear: "2024",
    carType: "سيدان",
    passengersCount: 1,
    passengerNames: [""] as string[]
  });
  const [bookingSelection, setBookingSelection] = useState({
    date: "١٥ نوفمبر ٢٠٢٤",
    adults: 2,
    kids: 0
  });
  const [comparisonPrograms, setComparisonPrograms] = useState<Program[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "valu">("online");
  const [valuMonths, setValuMonths] = useState<number>(12);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(["الأقصر", "شرم الشيخ", "الغردقة"]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [limoFilter, setLimoFilter] = useState<"all" | "intercity" | "airport">("all");
  const [showAuth, setShowAuth] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [travelerNames, setTravelerNames] = useState<string[]>([]);
  const [travelerGenders, setTravelerGenders] = useState<string[]>([]);
  const [travelerPassports, setTravelerPassports] = useState<string[]>([]);
  const [travelerPassportExpiries, setTravelerPassportExpiries] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states for Special Request
  const [requestType, setRequestType] = useState<"car_only" | "domestic_trip" | "umrah">("domestic_trip");
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [requestData, setRequestData] = useState({
    name: "",
    phone: "",
    email: "",
    destination: "",
    travelMethod: "air",
    details: "",
    date: "",
    endDate: "",
    budget: "",
    umrahIncludes: {
      visa: false,
      flights: false,
      meals: false,
      transfers: false
    },
    hotelName: "",
    hotelRating: "5 نجوم",
    hotelDistance: "",
    requestedDays: "5"
  });

  // Use a local auth check
  const [user, setUser] = useState(auth.currentUser);
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const handleProtectedAction = (targetView: typeof view) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setView(targetView);
  };

  const filteredPrograms = programs.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    const nameAr = (p.nameAr || "").toLowerCase();
    const destination = (p.destination || "").toLowerCase();
    const startCity = (p.startCity || "").toLowerCase();
    const description = (p.description || "").toLowerCase();
    const matchesSearch = !q || 
      nameAr.includes(q) || 
      destination.includes(q) || 
      startCity.includes(q) ||
      description.includes(q);
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory && p.status === "active";
  });

  const handleConfirmBooking = async () => {
    if (!selectedProgram) return;
    
    setIsSubmitting(true);
    try {
      const totalTravelersCount = bookingSelection.adults + bookingSelection.kids;
      const tDetails = Array.from({ length: totalTravelersCount }).map((_, idx) => {
        const isAdult = idx < bookingSelection.adults;
        return {
          name: travelerNames[idx] || "",
          type: isAdult ? "adult" : "kid",
          gender: travelerGenders[idx] || "ذكر",
          passportNumber: travelerPassports[idx] || "",
          passportExpiry: travelerPassportExpiries[idx] || "",
        };
      });

      const bookingData = {
        client: travelerNames[0] || (user?.email || "غير معروف"),
        clientId: user?.uid || null,
        program: selectedProgram.nameAr,
        programId: selectedProgram.id,
        date: bookingSelection.date,
        adults: bookingSelection.adults,
        kids: bookingSelection.kids,
        amount: totalBookingPrice,
        status: "new",
        paymentMethod,
        valuMonths: paymentMethod === 'valu' ? valuMonths : null,
        createdAt: serverTimestamp(),
        travelers: travelerNames,
        travelerDetails: tDetails,
      };

      await addDoc(collection(db, "bookings"), bookingData);
      setView("request-success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "bookings");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmLimoBooking = async () => {
    setIsSubmitting(true);
    try {
      const clientName = limoRideData.passengerNames?.[0]?.trim() || user?.displayName || user?.email || "عميل ليموزين";
      const bookingData = {
        client: clientName,
        clientId: user?.uid || null,
        program: `ليموزين: ${selectedProgram?.nameAr || "رحلة خاصة"} (${limoRideData.carType || "سيدان"} - من ${limoRideData.pickup} إلى ${limoRideData.destination})`,
        programId: selectedProgram?.id || "limo",
        date: `${limoRideData.date} ${limoRideData.time}`,
        amount: Number(selectedProgram?.price) || 950,
        status: "new",
        paymentMethod,
        createdAt: serverTimestamp(),
        travelers: limoRideData.passengerNames || [],
        pickup: limoRideData.pickup,
        destination: limoRideData.destination,
        carType: limoRideData.carType,
        passengersCount: limoRideData.passengersCount,
        modelYear: limoRideData.modelYear,
      };

      await addDoc(collection(db, "bookings"), bookingData);
      setView("request-success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "bookings");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRateProgram = async (programId: string, value: number) => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setSubmittingRating(true);
    try {
      const programRef = doc(db, "programs", programId);
      const programDoc = await getDoc(programRef);
      
      if (programDoc.exists()) {
        const data = programDoc.data() as Program;
        const currentRating = data.rating || 0;
        const currentCount = data.ratingCount || 0;
        
        const newCount = currentCount + 1;
        const newRating = (currentRating * currentCount + value) / newCount;
        
        await updateDoc(programRef, {
          rating: Number(newRating.toFixed(1)),
          ratingCount: newCount
        });
        
        setRating(value);
      }
    } catch (error) {
      console.error("Error rating program:", error);
      handleFirestoreError(error, OperationType.UPDATE, "programs");
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleSpecialRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "special_requests"), {
        clientName: requestData.name || user?.displayName || "عميل",
        clientPhone: requestData.phone,
        clientEmail: requestData.email || user?.email || "",
        type: requestType,
        destination: requestData.destination,
        details: {
          adults,
          kids,
          travelMethod: requestData.travelMethod,
          additionalDetails: requestData.details,
          date: requestData.date,
          budget: requestData.budget,
          requestedDays: requestData.requestedDays,
          endDate: requestData.endDate,
          ...(requestType === 'umrah' && {
            umrahIncludes: requestData.umrahIncludes,
            hotelName: requestData.hotelName,
            hotelRating: requestData.hotelRating,
            hotelDistance: requestData.hotelDistance
          })
        },
        status: "new",
        createdAt: serverTimestamp()
      });
      setView("request-success");
    } catch (error) {
      console.error("Error submitting special request:", error);
      handleFirestoreError(error, OperationType.CREATE, "special_requests");
    } finally {
      setIsSubmitting(false);
    }
  };

  const omrahPrograms = programs.filter(p => p.category === "عمرة" && p.status === "active");
  const omrahCount = omrahPrograms.length;
  const avgOmrahPrice = omrahCount > 0 
    ? Math.round(omrahPrograms.reduce((acc, p) => acc + p.price, 0) / omrahCount)
    : 0;

  const domesticCount = programs.filter(p => p.category === "سياحة داخلية" && p.status === "active").length;
  const limousineCount = programs.filter(p => p.category === "ليموزين" && p.status === "active").length;
  
  const totalBookingPrice = selectedProgram 
    ? (selectedProgram.price * bookingSelection.adults) + (selectedProgram.price * bookingSelection.kids * 0.5) 
    : 0;

  if (showAuth) {
    return (
      <TravelerAuth
        onSuccess={() => {
          if (auth.currentUser) setShowAuth(false);
        }}
        onBack={() => setShowAuth(false)}
      />
    );
  }

  const PageHeader = ({ title, showBack = false }: { title: string, showBack?: boolean }) => (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-4">
        {showBack && (
          <button onClick={() => setView("catalog")} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
        <h2 className="text-4xl font-black text-on-surface tracking-tight">{title}</h2>
      </div>
      {!showBack && (
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
          {view === 'catalog' && <Compass className="w-6 h-6" />}
          {view === 'search' && <Search className="w-6 h-6" />}
          {view === 'bookings' && <Calendar className="w-6 h-6" />}
          {view === 'profile' && <User className="w-6 h-6" />}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans selection:bg-primary/10 relative overflow-hidden flex flex-col mb-20 lg:mb-0 lg:pb-0">
      {/* Background Pattern */}
      <div className="fixed inset-0 cairo-pattern pointer-events-none z-0" />

      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-primary/20 backdrop-blur-sm z-[60]"
            />
            <motion.aside 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 z-[70] w-80 bg-surface shadow-2xl p-6 flex flex-col rounded-l-3xl shadow-on-surface/10 border-l border-outline-variant/5 font-sans"
            >
              {/* Profile Header Section */}
              <div className="mb-10 text-left">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-secondary-container bg-tertiary-container flex items-center justify-center text-xl font-bold shadow-lg transition-transform hover:scale-105" style={{ borderColor: '#FF5722' }}>
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xl font-bold text-on-tertiary-container">
                        {user?.displayName?.split(' ').map((n: string)=>n[0]).join('') || 'أب'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-lg font-bold text-on-surface dark:text-primary-fixed">{user?.displayName || "أحمد بوتو"}</h2>
                  </div>
                </div>
              </div>

              {/* Navigation Items */}
              <nav className="flex-1 space-y-1">
                <DrawerItem icon={User} label="حسابي" onClick={() => { setView('profile'); setIsDrawerOpen(false); }} />
                <DrawerItem icon={Ticket} label="حجوزاتي" onClick={() => { setView('bookings'); setIsDrawerOpen(false); }} />
                <DrawerItem icon={Compass} label="طلب رحلة خاصة" onClick={() => { setView('special-request'); setIsDrawerOpen(false); }} />
                <DrawerItem icon={ArrowRightLeft} label="مقارنة بين البرامج" onClick={() => { setView('compare-programs'); setIsDrawerOpen(false); }} />
                <DrawerItem icon={HelpCircle} label="مركز المساعدة" onClick={() => { setIsDrawerOpen(false); }} />
                <DrawerItem icon={Settings} label="الإعدادات" onClick={() => { setView('profile-settings'); setIsDrawerOpen(false); }} />
              </nav>

              {/* Footer Section */}
              <div className="mt-auto space-y-6">
                <button 
                  onClick={() => { setView('logout-confirm'); setIsDrawerOpen(false); }}
                  className="w-full flex items-center justify-center gap-3 py-4 bg-surface-container-low text-error font-bold rounded-xl hover:bg-error-container/20 transition-all active:scale-95 shadow-sm"
                  style={{ color: '#FF5722', backgroundColor: 'rgba(255, 87, 34, 0.1)' }}
                >
                  <LogOut className="w-5 h-5 rotate-180" />
                  <span>تسجيل الخروج</span>
                </button>
                <div className="flex flex-col items-center gap-1 opacity-40">
                  <img src={APP_LOGO} alt="Logo" className="w-10 h-10 rounded-lg object-cover mb-1" />
                  <span className="text-2xl font-black text-[#001e40] dark:text-[#fed488]">بوتو</span>
                  <span className="text-[10px] font-bold tracking-widest uppercase">الإصدار 2.4.0</span>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Navigation Side (hidden on mobile) */}
      <div className="hidden lg:flex fixed left-0 top-0 bottom-0 w-24 bg-white border-r border-outline-variant/10 flex-col items-center py-8 gap-8 z-50">
        <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-primary/20 mb-8">
            <img src={APP_LOGO} alt="Logo" className="w-full h-full object-cover" />
        </div>
        <DeskNavIcon icon={Compass} active={view === 'catalog'} onClick={() => setView('catalog')} />
        <DeskNavIcon icon={Search} active={view === 'search'} onClick={() => setView('search')} />
        <DeskNavIcon icon={Calendar} active={view === 'bookings'} onClick={() => handleProtectedAction('bookings')} />
        <DeskNavIcon icon={User} active={view.startsWith('profile')} onClick={() => handleProtectedAction('profile')} />
        <div className="mt-auto">
          <DeskNavIcon icon={LogOut} active={false} onClick={onExit} />
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 lg:pr-24 w-full">
        {/* Top Header for Mobile */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-outline-variant/10 px-6 py-4 lg:hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button 
              onClick={() => setIsDrawerOpen(true)}
              className="text-primary hover:opacity-70 transition-opacity p-1"
            >
              <Menu className="w-7 h-7" />
            </button>
            <div className="flex items-center gap-2">
              <img src={APP_LOGO} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
              <h1 className="text-xl font-black text-primary font-headline">بوتو ترييبس</h1>
            </div>
            <button className="text-primary hover:opacity-70 transition-opacity p-1">
              <Bell className="w-6 h-6" />
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-8 md:p-16 pb-32 lg:pb-12">
          <AnimatePresence mode="wait">
            {view === "catalog" && (
              <motion.div key="catalog" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-20">
                {/* Hero Greeting */}
                <section>
                  <h2 className="text-4xl font-black text-primary mb-2 leading-tight font-headline">نورت يا مسافر،</h2>
                  <p className="text-2xl font-bold text-secondary font-headline">ناوي على فين؟</p>
                </section>

                {/* Search Bar */}
                <section>
                  <div className="relative group max-w-2xl">
                    <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none">
                      <Search className="text-primary/60 w-6 h-6" />
                    </div>
                    <input 
                      onClick={() => setView('search')}
                      readOnly
                      className="block w-full pr-16 pl-8 py-7 bg-white border-none rounded-[2.5rem] focus:ring-4 focus:ring-primary/10 text-on-surface placeholder:text-outline/60 transition-all shadow-xl shadow-primary/5 cursor-pointer text-lg font-bold" 
                      placeholder="ابحث عن وجهتك القادمة..." 
                    />
                  </div>
                </section>

                {/* Service Categories (Bento Grid) */}
                <section className="flex flex-col gap-6 max-w-4xl">
                  {/* Umrah: Full Width */}
                  <div 
                    onClick={() => { setCategoryFilter('عمرة'); setView('search'); }}
                    className="w-full bg-gradient-to-br from-[#00A3AD] to-[#008a93] p-12 rounded-[3rem] flex flex-col justify-between min-h-[16rem] relative overflow-hidden group active:scale-[0.98] transition-all hover:shadow-2xl cursor-pointer"
                  >
                    <div className="z-10 text-right">
                      <Moon className="text-white w-12 h-12 mb-4 fill-white" />
                      <h3 className="text-white font-black text-3xl mt-2 tracking-tight font-headline">عمرة</h3>
                      <p className="text-white/80 text-lg font-bold mt-2">{omrahCount} برنامج متاح</p>
                    </div>
                    <div className="absolute -bottom-8 -left-8 opacity-10 group-hover:scale-110 transition-transform rotate-12">
                      <Moon className="w-64 h-64 fill-white text-white" />
                    </div>
                  </div>

                  {/* Two Column Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Domestic Tourism */}
                    <div 
                      onClick={() => { setView('domestic-programs'); }}
                      className="bg-white p-10 rounded-[3rem] flex flex-col justify-between h-64 relative overflow-hidden group active:scale-[0.98] transition-all hover:shadow-xl shadow-sm border-2 border-primary/10 cursor-pointer"
                    >
                      <div className="z-10 text-right">
                        <Compass className="text-primary w-10 h-10 mb-4" />
                        <h3 className="text-primary font-black text-2xl mt-2 tracking-tight font-headline">سياحة داخلية</h3>
                        <p className="text-primary/60 text-sm font-black mt-2">{domesticCount} وجهة رائعة</p>
                      </div>
                    </div>
                    {/* Limousine */}
                    <div 
                      onClick={() => { setView('limousine-catalog'); }}
                      className="bg-[#FF8200] p-10 rounded-[3rem] flex flex-col justify-between h-64 relative overflow-hidden group active:scale-[0.98] transition-all hover:shadow-xl shadow-lg cursor-pointer"
                    >
                      <div className="z-10 text-right text-white">
                        <Car className="w-10 h-10 mb-4" />
                        <h3 className="font-black text-2xl mt-2 tracking-tight font-headline">ليموزين</h3>
                        <p className="text-white/80 text-sm font-black mt-2">{limousineCount} سيارة متاحة</p>
                      </div>
                      <div className="absolute -bottom-8 -left-8 opacity-10 group-hover:scale-110 transition-transform">
                        <Car className="w-48 h-48 text-white" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Featured Offers */}
                <section className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-black text-primary tracking-tight font-headline">عروض بتخطف العين</h2>
                    <button onClick={() => setView('all-offers')} className="text-secondary font-black text-sm px-4 py-2 bg-secondary/10 rounded-full">عرض الكل</button>
                  </div>
                  <div className="flex gap-8 overflow-x-auto pb-8 -mx-6 px-6 no-scrollbar">
                    {programs.slice(0, 4).map(p => (
                       <OfferCard key={p.id} program={p} onClick={() => { setSelectedProgram(p); setView('item-detail'); }} />
                    ))}
                  </div>
                </section>

                {/* Explore Egypt */}
                <section className="space-y-8">
                  <h2 className="text-4xl font-black text-primary tracking-tight">استكشف مصر</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <ExploreCityCard 
                      title="الإسكندرية" 
                      category="البحر المتوسط" 
                      image="https://lh3.googleusercontent.com/aida-public/AB6AXuDGX3mZH12XFofX1a2NMA6f96ZMj-ETU3iLMEydh06dJtT1X6C4tSAvfkaCcdXJxqZQORG5zEIl5t3Qqy7B6H9ij16_wiz5YWj_JzvTDMlA73cnRtgectMHx59A0DdqKcGuU3u37TX044uZLAdENbWZYJy4jFemaW8VsFsfVtwNPVwhetLOzL3v4qr4Z_HSPy3mHsDP4PZeu91t2_IfuAWJIrlWPxKMyg3EGsazzPOCcdnd6qGVI_LG1DCbl7hBontDtlcqQZpIras" 
                      onClick={() => {
                        setSearchQuery("الإسكندرية");
                        setCategoryFilter("all");
                        setView("search");
                      }}
                    />
                    <ExploreCityCard 
                      title="دهب" 
                      category="سيناء" 
                      image="https://lh3.googleusercontent.com/aida-public/AB6AXuDW89ENK17tTaNiTJTPK_cgQjpqW_vGoj_q2OyHHvLmIGb87hCVTHKf21nBWbUIo-7vH4oSQ0dUyPNWs-pMfJ-bvLKXVONYFh9UQPh8IIAFZd9QaQdAlpgI0DqLrmnyeWmIN3yrrf0wf2AOyfDxo2J_ZybFBg3ZoXGxJ0dwMgwxH40i4JP0mspRwoGPyOfkkMs9-AiWzRzG6yvkPFH2RiRqlRR1SZgnzYPw8SsdaZTdDe-N2cpiCgVI9a7T31GE8z5HiXlB3dF32YE" 
                      onClick={() => {
                        setSearchQuery("دهب");
                        setCategoryFilter("all");
                        setView("search");
                      }}
                    />
                    <ExploreCityCard 
                      title="الأقصر" 
                      category="تاريخ وحضارة" 
                      image="https://lh3.googleusercontent.com/aida-public/AB6AXuBH1ZWCNPjyhVuKkzRMip4uPosjTN0JbO95GPB8kmjhLG0fjyG1SAh2MH3F5_o4wJlpR6mvkkUy1qLjPArlzh_zTEhPcZXxBR4_G46hKejUnEBW_bO3QID-4Uj2diPyzfOmF2BeOvb9VN0ScuxagEmtEeO2z2XJeFEJJon4tmwzO1BqAOrZhM1Fzeuto1cj8O3AnjizzjEApRxVjOrU_hlDUAxNL-8jyLrse-S14WYTE6Qwej-sVwehUcxtEzOljbYfNnahyifBa14" 
                      className="md:col-span-2 lg:col-span-1" 
                      onClick={() => {
                        setSearchQuery("الأقصر");
                        setCategoryFilter("all");
                        setView("search");
                      }}
                    />
                  </div>
                </section>
              </motion.div>
            )}

            {view === "search" && (
                <motion.div key="search" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12 pb-32">
                    <PageHeader title="البحث" />
                    <div className="relative group">
                        <Search className="absolute right-8 top-1/2 -translate-y-1/2 text-primary w-7 h-7 transition-all group-focus-within:scale-110" />
                        <input 
                          autoFocus
                          placeholder="أين تود الذهاب؟ (الأقصر، أسوان، مكة...)"
                          className="w-full bg-white border-2 border-outline-variant/10 rounded-[2.5rem] pr-20 pl-8 py-7 text-2xl font-black focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all shadow-2xl shadow-primary/5 text-right placeholder:text-outline/40"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button 
                                onClick={() => setSearchQuery("")}
                                className="absolute left-6 top-1/2 -translate-y-1/2 p-3 hover:bg-surface-container-low rounded-full transition-all active:scale-90"
                            >
                                <X className="w-6 h-6 text-outline" />
                            </button>
                        )}
                    </div>

                    {searchQuery === "" && categoryFilter === "all" ? (
                        <div className="space-y-16">
                            {recentSearches.length > 0 && (
                                <section className="space-y-8">
                                    <div className="flex items-center justify-between flex-row-reverse px-2">
                                        <h4 className="text-2xl font-black text-on-surface">عمليات بحث أخيرة</h4>
                                        <button onClick={() => setRecentSearches([])} className="text-sm font-bold text-outline hover:text-primary transition-colors">مسح الكل</button>
                                    </div>
                                    <div className="flex flex-wrap gap-4 justify-end">
                                        {recentSearches.map(s => (
                                            <button 
                                                key={s} 
                                                onClick={() => setSearchQuery(s)}
                                                className="px-8 py-4 bg-surface-container-low hover:bg-primary/5 hover:text-primary rounded-2xl text-lg font-black border border-outline-variant/10 transition-all flex items-center gap-3 flex-row-reverse group"
                                            >
                                                <History className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
                                                <span>{s}</span>
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            )}

                            <section className="space-y-8">
                                <h4 className="text-2xl font-black text-on-surface text-right px-2">وجهات شائعة</h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                    {[
                                        { name: "الأقصر", img: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&q=80&w=400", count: "١٥ رحلة" },
                                        { name: "شرم الشيخ", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=400", count: "٢٠ رحلة" },
                                        { name: "الغردقة", img: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400", count: "١٢ رحلة" },
                                        { name: "دهب", img: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=400", count: "٨ رحلات" }
                                    ].map(city => (
                                        <button 
                                            key={city.name}
                                            onClick={() => setSearchQuery(city.name)}
                                            className="group relative h-56 rounded-[3rem] overflow-hidden active:scale-95 transition-all text-right shadow-xl shadow-primary/5"
                                        >
                                            <img src={city.img} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125" alt={city.name} />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                                            <div className="absolute bottom-6 right-6 text-white">
                                                <p className="font-black text-2xl mb-1">{city.name}</p>
                                                <p className="text-xs font-bold opacity-70 tracking-widest uppercase">{city.count}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {categoryFilter === "عمرة" && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-8"
                                >
                                    {/* Editorial Intro (Only if no search query) */}
                                    {searchQuery === "" && (
                                        <section>
                                            <h2 className="text-4xl font-black text-on-surface mb-3 font-headline leading-tight">اكتشف رحلتك المباركة</h2>
                                            <p className="text-xl text-on-surface-variant max-w-xl font-bold opacity-80">اختر من بين باقاتنا المختارة بعناية لتجربة إيمانية مريحة في رحاب الحرمين الشريفين.</p>
                                        </section>
                                    )}

                                    {/* Average Price Section */}
                                    <section className="bg-primary-container p-8 rounded-[2.5rem] flex items-center justify-between border border-primary/10 shadow-xl shadow-primary/5">
                                        <div className="flex items-center gap-5">
                                            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                                <Wallet className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-primary font-black uppercase tracking-widest opacity-70 mb-1">متوسط سعر العمرة حالياً</p>
                                                <div className="flex items-end gap-2">
                                                    <p className="text-3xl font-black text-primary">{avgOmrahPrice.toLocaleString('ar-EG')}</p>
                                                    <span className="text-lg font-bold text-primary opacity-60 mb-1">ج.م</span>
                                                </div>
                                            </div>
                                        </div>

                                    </section>

                                    {/* Quick Filters */}
                                    <section className="flex flex-wrap gap-3 items-center">
                                        <div className="flex items-center gap-2 bg-white px-6 py-4 rounded-full border border-outline-variant/10 text-on-surface shadow-sm font-black text-sm">
                                            <Filter className="w-4 h-4 text-primary" />
                                            <span>تصفية</span>
                                        </div>
                                        <button className="bg-secondary text-white px-8 py-4 rounded-full text-sm font-black shadow-lg shadow-secondary/20 hover:scale-105 transition-transform">اقتصادي</button>
                                        <button className="bg-white text-on-surface-variant px-8 py-4 rounded-full text-sm font-black border border-outline-variant/10 hover:bg-surface-container-low transition-colors">٥ نجوم</button>
                                        <button className="bg-white text-on-surface-variant px-8 py-4 rounded-full text-sm font-black border border-outline-variant/10 flex items-center gap-2 hover:bg-surface-container-low transition-colors">
                                            <span>مدة الرحلة</span>
                                            <ChevronLeft className="w-4 h-4 -rotate-90" />
                                        </button>
                                    </section>
                                </motion.div>
                            )}

                            <div className="flex items-center justify-between flex-row-reverse border-b border-outline-variant/10 pb-10 px-2 transition-all">
                                <h4 className="text-2xl font-black text-on-surface-variant">
                                    {categoryFilter === "عمرة" ? "برامج العمرة المتاحة" : `نتائج البحث (${filteredPrograms.length})`}
                                </h4>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => setCategoryFilter('all')}
                                        className={`px-10 py-3 rounded-full text-sm font-black transition-all ${categoryFilter === 'all' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-surface-container-low text-outline'}`}
                                    >
                                        الكل
                                    </button>
                                    <button 
                                        onClick={() => setCategoryFilter('عمرة')}
                                        className={`px-10 py-3 rounded-full text-sm font-black transition-all ${categoryFilter === 'عمرة' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-surface-container-low text-outline'}`}
                                    >
                                        عمرة
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                 {filteredPrograms.map((program, idx) => (
                                     <ProgramCard 
                                        key={program.id} 
                                        program={program} 
                                        delay={idx * 0.05} 
                                        isFavorite={favorites.includes(program.id)}
                                        onToggleFavorite={() => toggleFavorite(program.id)}
                                        onClick={() => { setSelectedProgram(program); setView("item-detail"); }} 
                                      />
                                 ))}
                                 {filteredPrograms.length === 0 && (
                                     <div className="col-span-full py-40 text-center space-y-8">
                                         <div className="w-28 h-28 bg-surface-container-high rounded-[2rem] flex items-center justify-center mx-auto text-outline/30 rotate-12">
                                             <Search className="w-14 h-14" />
                                         </div>
                                         <div className="space-y-3">
                                             <p className="text-on-surface text-3xl font-black">مافيش نتائج..</p>
                                             <p className="text-xl text-on-surface-variant font-bold opacity-50">جرب تبحث بكلمة تانية أو وجهة تانية</p>
                                         </div>
                                         <button 
                                            onClick={() => setSearchQuery("")}
                                            className="px-10 py-4 bg-primary/10 text-primary rounded-2xl font-black text-lg active:scale-95 transition-transform"
                                         >
                                            استعرض كل الرحلات
                                         </button>
                                     </div>
                                 )}
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {view === "wishlist" && (
                <motion.div key="wishlist" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                   <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-outline-variant/10 px-6 py-4 flex items-center justify-between -mx-6 md:-mx-12 -mt-6 md:-mt-12 mb-8">
                       <h1 className="text-xl font-black text-primary font-headline">المفضلة</h1>
                       <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                           <Heart className="w-6 h-6 text-secondary fill-current" />
                       </div>
                   </header>

                   <section>
                      <h2 className="text-3xl font-black text-primary mb-2 font-headline">رحلاتك المفضلة</h2>
                      <p className="text-on-surface-variant font-bold text-lg opacity-80 font-headline">الرحلات اللي حفظتها عشان ترجعلها في أي وقت.</p>
                   </section>

                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                      {programs.filter(p => favorites.includes(p.id)).map((program, idx) => (
                          <ProgramCard 
                            key={program.id} 
                            program={program} 
                            delay={idx * 0.05} 
                            isFavorite={true}
                            onToggleFavorite={() => toggleFavorite(program.id)}
                            onClick={() => { setSelectedProgram(program); setView("item-detail"); }} 
                          />
                      ))}
                      {programs.filter(p => favorites.includes(p.id)).length === 0 && (
                          <div className="col-span-full py-40 text-center space-y-8">
                              <div className="w-28 h-28 bg-surface-container-high rounded-[2rem] flex items-center justify-center mx-auto text-outline/30 rotate-12">
                                  <Heart className="w-14 h-14" />
                              </div>
                              <div className="space-y-3">
                                  <p className="text-on-surface text-3xl font-black">لسة مفيش مفضلة..</p>
                                  <p className="text-xl text-on-surface-variant font-bold opacity-50">ابدأ باستكشاف الرحلات وضيف اللي يعجبك هنا</p>
                              </div>
                              <button 
                                 onClick={() => setView("catalog")}
                                 className="px-10 py-4 bg-primary text-white rounded-2xl font-black text-lg active:scale-95 transition-all shadow-xl shadow-primary/20"
                              >
                                 اكتشف الرحلات
                              </button>
                          </div>
                      )}
                   </div>
                </motion.div>
            )}

            {view === "bookings" && (
                <motion.div key="bookings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                   <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-outline-variant/10 px-6 py-4 flex items-center justify-between -mx-6 md:-mx-12 -mt-6 md:-mt-12 mb-8">
                       <h1 className="text-xl font-black text-primary font-headline">حجوزاتي</h1>
                       <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                           <Ticket className="w-6 h-6 text-primary" />
                       </div>
                   </header>

                   <section>
                      <h2 className="text-3xl font-black text-primary mb-2 font-headline">جاهز لرحلتك الجاية؟</h2>
                      <p className="text-on-surface-variant font-bold text-lg opacity-80 font-headline">كل تفاصيل مغامراتك وحجوزاتك هنا في مكان واحد.</p>
                   </section>

                   <nav className="flex p-1.5 bg-surface-container-low rounded-2xl mb-10">
                      <button 
                         onClick={() => setBookingTab('upcoming')}
                         className={`flex-1 py-4 text-sm font-black rounded-xl transition-all ${bookingTab === 'upcoming' ? 'bg-white shadow-xl shadow-primary/5 text-primary' : 'text-on-surface-variant hover:bg-white/50'}`}
                      >
                         رحلات جاية
                      </button>
                      <button 
                         onClick={() => setBookingTab('past')}
                         className={`flex-1 py-4 text-sm font-black rounded-xl transition-all ${bookingTab === 'past' ? 'bg-white shadow-xl shadow-primary/5 text-primary' : 'text-on-surface-variant hover:bg-white/50'}`}
                      >
                         رحلات خلصت
                      </button>
                   </nav>

                   <div className="grid grid-cols-1 gap-8">
                      {bookingTab === 'upcoming' ? (
                          programs.slice(0, 1).map(p => (
                             <BookingCard key={p.id} program={p} status="confirmed" date="١٥ نوفمبر ٢٠٢٤" />
                          ))
                      ) : (
                          <div className="text-center py-20 bg-surface-container-low rounded-[2rem] border-2 border-dashed border-outline-variant/20">
                             <History className="w-16 h-16 text-outline mx-auto mb-4 opacity-20" />
                             <p className="text-outline font-bold">لسة مفيش رحلات خلصت</p>
                          </div>
                      )}
                   </div>
                </motion.div>
            )}

            {view === "special-request" && (
                <motion.div 
                    key="special" 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }} 
                    className="min-h-screen bg-surface"
                >
                    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setView('catalog')} className="scale-95 active:duration-150 hover:opacity-80 transition-opacity">
                                <ArrowRight className="w-7 h-7 text-primary" />
                            </button>
                            <h1 className="text-lg font-bold text-primary font-headline">طلب رحلة خاصة</h1>
                        </div>
                    </header>

                    <main className="px-6 max-w-2xl mx-auto pt-24 pb-32">
                        <form className="space-y-8" onSubmit={handleSpecialRequestSubmit}>
                            {/* Basic Info Section */}
                            <div className="bg-surface-container-low p-6 rounded-2xl space-y-5">
                                <h3 className="font-bold text-primary text-lg flex items-center gap-2 font-headline">
                                    <BadgeCheck className="w-5 h-5" />
                                    بياناتك الأساسية
                                </h3>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            اسم العميل
                                        </label>
                                        <input 
                                            className="w-full bg-white border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all" 
                                            placeholder="ادخل اسمك بالكامل..." 
                                            required 
                                            value={requestData.name}
                                            onChange={(e) => setRequestData({...requestData, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                                <Smartphone className="w-4 h-4" />
                                                رقم الموبايل
                                            </label>
                                            <input 
                                                className="w-full bg-white border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all text-left" 
                                                dir="ltr" 
                                                placeholder="01xxxxxxxxx" 
                                                required 
                                                type="tel" 
                                                value={requestData.phone}
                                                onChange={(e) => setRequestData({...requestData, phone: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                                <Mail className="w-4 h-4" />
                                                البريد الإلكتروني
                                            </label>
                                            <input 
                                                className="w-full bg-white border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all text-left" 
                                                dir="ltr" 
                                                placeholder="example@mail.com" 
                                                required 
                                                type="email" 
                                                value={requestData.email}
                                                onChange={(e) => setRequestData({...requestData, email: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Request Type Selection */}
                            <div className="space-y-4">
                                <label className="block text-primary font-bold text-lg flex items-center gap-2 font-headline">
                                    <Sparkles className="w-5 h-5" />
                                    محتاج إيه بالظبط؟
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    <RequestTypeCard 
                                        type="car_only" 
                                        label="عربية بس" 
                                        icon={Car} 
                                        active={requestType === "car_only"} 
                                        onClick={() => setRequestType("car_only")} 
                                    />
                                    <RequestTypeCard 
                                        type="domestic_trip" 
                                        label="رحلة داخلية" 
                                        icon={Compass} 
                                        active={requestType === "domestic_trip"} 
                                        onClick={() => setRequestType("domestic_trip")} 
                                    />
                                    <RequestTypeCard 
                                        type="umrah" 
                                        label="عمرة" 
                                        icon={Moon} 
                                        active={requestType === "umrah"} 
                                        onClick={() => setRequestType("umrah")} 
                                    />
                                </div>
                            </div>

                            {/* Destination */}
                            <div className="space-y-3">
                                <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    على فين؟
                                </label>
                                <input 
                                    className="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all" 
                                    placeholder="مثلاً: أسوان، واحة سيوة، مكة..." 
                                    required 
                                    value={requestData.destination}
                                    onChange={(e) => setRequestData({...requestData, destination: e.target.value})}
                                />
                            </div>

                            {/* Omrah Specific Section */}
                            <AnimatePresence>
                                {requestType === "umrah" && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="p-6 bg-secondary/5 border-r-4 border-secondary rounded-xl space-y-6 overflow-hidden"
                                    >
                                        <h3 className="font-bold text-primary flex items-center gap-2 font-headline">
                                            <Moon className="w-5 h-5" />
                                            تفاصيل خاصة بالعمرة
                                        </h3>
                                        
                                        <div className="space-y-3">
                                            <label className="block text-primary font-bold text-sm">طريقة السفر</label>
                                            <div className="flex gap-4">
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${requestData.travelMethod === 'land' ? 'border-secondary bg-secondary' : 'border-outline-variant hover:border-secondary'}`}>
                                                        {requestData.travelMethod === 'land' && <div className="w-2 h-2 bg-white rounded-full" />}
                                                    </div>
                                                    <input 
                                                        className="hidden" 
                                                        type="radio" 
                                                        checked={requestData.travelMethod === "land"}
                                                        onChange={() => setRequestData({...requestData, travelMethod: "land"})}
                                                    />
                                                    <span className="text-on-surface font-medium">بري</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${requestData.travelMethod === 'air' ? 'border-secondary bg-secondary' : 'border-outline-variant hover:border-secondary'}`}>
                                                        {requestData.travelMethod === 'air' && <div className="w-2 h-2 bg-white rounded-full" />}
                                                    </div>
                                                    <input 
                                                        className="hidden" 
                                                        type="radio" 
                                                        checked={requestData.travelMethod === "air"}
                                                        onChange={() => setRequestData({...requestData, travelMethod: "air"})}
                                                    />
                                                    <span className="text-on-surface font-medium">طيران</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="block text-primary font-bold text-sm">البرنامج يشمل:</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {['visa', 'flights', 'meals', 'transfers'].map((key) => (
                                                    <label key={key} className="flex items-center gap-2 cursor-pointer group">
                                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${requestData.umrahIncludes[key as keyof typeof requestData.umrahIncludes] ? 'bg-secondary border-secondary' : 'border-outline-variant group-hover:border-secondary'}`}>
                                                            {requestData.umrahIncludes[key as keyof typeof requestData.umrahIncludes] && <CheckCircle className="w-3 h-3 text-white" />}
                                                        </div>
                                                        <input 
                                                            type="checkbox" 
                                                            className="hidden"
                                                            checked={requestData.umrahIncludes[key as keyof typeof requestData.umrahIncludes]}
                                                            onChange={(e) => setRequestData({
                                                                ...requestData, 
                                                                umrahIncludes: { ...requestData.umrahIncludes, [key]: e.target.checked }
                                                            })}
                                                        />
                                                        <span className="text-sm font-medium">{key === 'visa' ? 'تأشيرة' : key === 'flights' ? 'تذاكر طيران' : key === 'meals' ? 'وجبات' : 'انتقالات داخلية'}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className="block text-primary font-bold text-sm">تفاصيل السكن</label>
                                            <input 
                                                className="w-full bg-white border-none rounded-xl py-3 px-4 text-on-surface focus:ring-1 focus:ring-secondary text-sm" 
                                                placeholder="اسم الفندق المفضل (اختياري)" 
                                                value={requestData.hotelName}
                                                onChange={(e) => setRequestData({...requestData, hotelName: e.target.value})}
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <span className="text-xs text-outline block">تصنيف الفندق</span>
                                                    <select 
                                                        className="w-full bg-white border-none rounded-xl py-3 px-4 text-on-surface text-sm focus:ring-1 focus:ring-secondary"
                                                        value={requestData.hotelRating}
                                                        onChange={(e) => setRequestData({...requestData, hotelRating: e.target.value})}
                                                    >
                                                        <option>5 نجوم</option>
                                                        <option>4 نجوم</option>
                                                        <option>3 نجوم</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <span className="text-xs text-outline block">البعد عن الحرم</span>
                                                    <input 
                                                        className="w-full bg-white border-none rounded-xl py-3 px-4 text-on-surface text-sm focus:ring-1 focus:ring-secondary" 
                                                        placeholder="مثلاً: 500 متر" 
                                                        value={requestData.hotelDistance}
                                                        onChange={(e) => setRequestData({...requestData, hotelDistance: e.target.value})}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Date and Budget */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        {requestType === 'umrah' ? 'تاريخ السفر (من)' : 'ميعاد السفر المقترح'}
                                    </label>
                                    <input 
                                        className="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all" 
                                        type="date" 
                                        required 
                                        value={requestData.date}
                                        onChange={(e) => setRequestData({...requestData, date: e.target.value})}
                                    />
                                </div>
                                {requestType === 'umrah' && (
                                    <div className="space-y-3">
                                        <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            تاريخ العودة (إلى)
                                        </label>
                                        <input 
                                            className="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all" 
                                            type="date" 
                                            required 
                                            value={requestData.endDate}
                                            onChange={(e) => setRequestData({...requestData, endDate: e.target.value})}
                                        />
                                    </div>
                                )}
                                <div className="space-y-3">
                                    <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                        <Wallet className="w-4 h-4" />
                                        الميزانية التقريبية
                                    </label>
                                    <div className="relative">
                                        <input 
                                            className="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all" 
                                            placeholder="0.00" 
                                            type="number" 
                                            required 
                                            value={requestData.budget}
                                            onChange={(e) => setRequestData({...requestData, budget: e.target.value})}
                                        />
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline font-bold">ج.م</span>
                                    </div>
                                </div>
                            </div>

                            {/* Requested Days Count */}
                            {(requestType === 'domestic_trip' || requestType === 'umrah') && (
                                <div className="space-y-3">
                                    <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        عدد الأيام المطلوبة
                                    </label>
                                    <div className="bg-white border border-outline-variant/30 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                                        <span className="text-on-surface-variant font-bold text-sm">عدد الأيام</span>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                type="button" 
                                                onClick={() => setRequestData({...requestData, requestedDays: Math.max(1, parseInt(requestData.requestedDays) - 1).toString()})} 
                                                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary transition-all active:scale-90 hover:bg-primary/5"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="font-black text-lg min-w-[1.5rem] text-center">{requestData.requestedDays}</span>
                                            <button 
                                                type="button" 
                                                onClick={() => setRequestData({...requestData, requestedDays: (parseInt(requestData.requestedDays) + 1).toString()})} 
                                                className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center transition-all active:scale-90 hover:shadow-lg shadow-primary/20"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Travelers Count */}
                            <div className="space-y-4">
                                <label className="block text-primary font-bold text-base flex items-center gap-2 font-headline">
                                    <Users className="w-5 h-5" />
                                    عدد الأفراد
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white border border-outline-variant/30 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                                        <span className="text-on-surface-variant font-bold text-sm">بالغين</span>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                type="button" 
                                                onClick={() => setAdults(Math.max(1, adults - 1))} 
                                                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary transition-all active:scale-90 hover:bg-primary/5"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="font-black text-lg min-w-[1.5rem] text-center">{adults}</span>
                                            <button 
                                                type="button" 
                                                onClick={() => setAdults(adults + 1)} 
                                                className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center transition-all active:scale-90 hover:shadow-lg shadow-primary/20"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="bg-white border border-outline-variant/30 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                                        <span className="text-on-surface-variant font-bold text-sm">أطفال</span>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                type="button" 
                                                onClick={() => setKids(Math.max(0, kids - 1))} 
                                                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary transition-all active:scale-90 hover:bg-primary/5"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="font-black text-lg min-w-[1.5rem] text-center">{kids}</span>
                                            <button 
                                                type="button" 
                                                onClick={() => setKids(kids + 1)} 
                                                className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center transition-all active:scale-90 hover:shadow-lg shadow-primary/20"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Details */}
                            <div className="space-y-3">
                                <label className="block text-primary font-bold text-sm flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    طلبات خاصة تانية؟
                                </label>
                                <textarea 
                                    className="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-secondary transition-all min-h-[120px]" 
                                    placeholder="مثلاً: سائق خاص، مرشد سياحي، زيارة أماكن معينة..." 
                                    value={requestData.details}
                                    onChange={(e) => setRequestData({...requestData, details: e.target.value})}
                                />
                            </div>

                            <div className="pt-6">
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="w-full bg-gradient-to-r from-primary to-primary-container text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                                >
                                    {isSubmitting ? (
                                        <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <span>ارسل طلبك الآن</span>
                                            <Send className="w-6 h-6" />
                                        </>
                                    )}
                                </button>
                                <p className="text-center text-outline text-xs mt-4 font-bold opacity-60">سنقوم بالرد على طلبك خلال من 24 ساعة</p>
                            </div>
                        </form>
                    </main>
                </motion.div>
            )}

            {view === "compare-programs" && (
                <motion.div key="compare" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12 pb-24">
                    <header className="fixed top-0 left-0 w-full z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl shadow-[0_32px_64px_rgba(0,16,92,0.06)] flex items-center justify-between px-6 h-16 lg:pr-24">
                      <div className="flex items-center gap-4">
                        <button onClick={() => setView('catalog')} className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100/50 dark:hover:bg-slate-800/50 active:scale-95 transition-transform">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </button>
                        <h1 className="font-headline font-bold text-lg text-primary">مقارنة بين البرامج</h1>
                      </div>
                      <div className="flex items-center gap-2">
                        <img src={APP_LOGO} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
                        <div className="text-xl font-black text-primary font-headline">NILE PULSE</div>
                      </div>
                    </header>

                    <div className="pt-20">
                      {/* Comparison Grid Header */}
                      <div className="grid grid-cols-2 gap-4 mb-8">
                        {/* Program 1 Card */}
                        <div className="relative overflow-hidden rounded-3xl bg-surface-container-lowest shadow-[0_32px_64px_rgba(0,16,92,0.04)] border-b-4 border-primary">
                          <div className="h-32 overflow-hidden">
                            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBPvlI-vRpu-d9BT5q4HZoEVQrcBPyM6HK-_Dsvo8Vn1SR8HuV92H_tRkQnOjKVpevVtrHiFmMowDL-PCIxcZ52WDrSgFGD7V6CHgi53KjKdxacuBtE6oc2LAsSt09GHDnwhuybdCE1ciHvFxnqwXcqHGTK5PUmekCbQ_IIqWfN-fA9rGwx6Wm3nWjkkzL33_G-xVdzDWTkmlk3opIxUGukkO77zgg6nShyA4Q6LHCtRxLL2jrVJh_WHozjLnZ_56KOo5775QOiU1A" alt="Program 1" />
                          </div>
                          <div className="p-4 text-center">
                            <h3 className="font-bold text-lg mb-1">رحلة الإيمان المميزة</h3>
                            <span className="text-xs font-label uppercase tracking-widest text-primary font-bold">باقة كبار الشخصيات</span>
                          </div>
                        </div>
                        {/* Program 2 Card */}
                        <div className="relative overflow-hidden rounded-3xl bg-surface-container-lowest shadow-[0_32px_64px_rgba(0,16,92,0.04)] border-b-4 border-secondary">
                          <div className="h-32 overflow-hidden">
                            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD2HbSXdpav_kLjOyuXOryd99aiKUmIoj9ZxB0Aozsz8D7m_tOsVt0bfHaUPtSMoZL7_Ef-_59M-nABxVk7-K_6OtpDIGBQbodx-iMJ4aM4kIij7Z-E6N-n3KmLWMuXodu0rlUO1tXIpBqJowq7c6P8cc2lAZ1eLyOMlySa7X1BSRHeMeKD90AF9MHPwS--nYudpsvx0d65YCfS2F5o47W9wR515RrCf1g0pNDKOHnoGqM1sXzg7Y59wP_vPjcnbqGeSS4sWCXcYEU" alt="Program 2" />
                          </div>
                          <div className="p-4 text-center">
                            <h3 className="font-bold text-lg mb-1">سحر سيوة والواحات</h3>
                            <span className="text-xs font-label uppercase tracking-widest text-secondary font-bold">مغامرة صحراوية</span>
                          </div>
                        </div>
                      </div>

                      {/* Comparison Table (Bento Style) */}
                      <div className="space-y-4">
                        {/* Price Section */}
                        <div className="bg-surface-container-low rounded-[2.5rem] p-8 border border-outline-variant/10">
                          <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                              <Star className="w-5 h-5 fill-primary" />
                            </div>
                            <h4 className="font-black text-xl">السعر الشخصي</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-8 relative">
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-outline-variant/20 -translate-x-1/2"></div>
                            <div className="text-center">
                              <p className="text-3xl font-black text-primary">12,500 <span className="text-sm font-medium">ج.م</span></p>
                              <p className="text-sm text-on-surface-variant font-bold mt-2">شامل كافة الرسوم</p>
                            </div>
                            <div className="text-center">
                              <p className="text-3xl font-black text-secondary">8,900 <span className="text-sm font-medium">ج.م</span></p>
                              <p className="text-sm text-on-surface-variant font-bold mt-2">أفضل قيمة للمال</p>
                            </div>
                          </div>
                        </div>

                        {/* Accommodation Section */}
                        <div className="bg-surface-container-low rounded-[2.5rem] p-8 border border-outline-variant/10">
                          <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                <Home className="w-5 h-5 fill-primary" />
                            </div>
                            <h4 className="font-black text-xl">الفندق والإقامة</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-8 relative">
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-outline-variant/20 -translate-x-1/2"></div>
                            <div className="px-4 text-right">
                              <p className="font-black text-primary text-lg mb-2">هيلتون مكة جبل عمر</p>
                              <div className="flex gap-1 mb-4">
                                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}
                              </div>
                              <p className="text-sm leading-relaxed text-on-surface-variant font-bold">إطلالة مباشرة على الحرم المكي، غرف فاخرة.</p>
                            </div>
                            <div className="px-4 text-right">
                              <p className="font-black text-secondary text-lg mb-2">منتجع بابنشال البيئي</p>
                              <div className="flex gap-1 mb-4">
                                {[1,2,3,4].map(i => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}
                              </div>
                              <p className="text-sm leading-relaxed text-on-surface-variant font-bold">بناء طيني تراثي صديق للبيئة في قلب الواحة.</p>
                            </div>
                          </div>
                        </div>

                        {/* Duration & Features */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-surface-container-low rounded-[2.5rem] p-8 border border-outline-variant/10 md:col-span-1">
                                <div className="flex items-center gap-3 mb-6">
                                    <Calendar className="w-6 h-6 text-primary" />
                                    <h4 className="font-black text-lg">مدة الرحلة</h4>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-black">برنامج الإيمان</span>
                                        <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-black">10 أيام</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-black">سحر سيوة</span>
                                        <span className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-xs font-black">4 أيام</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-surface-container-low rounded-[2.5rem] p-8 border border-outline-variant/10 md:col-span-2">
                                <div className="flex items-center gap-3 mb-6">
                                    <BadgeCheck className="w-6 h-6 text-[#00bcd4]" />
                                    <h4 className="font-black text-lg">المميزات والشمولية</h4>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-sm font-bold">
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                            <span>طيران ذهاب وعودة</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm font-bold">
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                            <span>إفطار وعشاء فاخر</span>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-sm font-bold">
                                            <div className="w-2 h-2 rounded-full bg-secondary" />
                                            <span>رحلات سفاري 4x4</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm font-bold">
                                            <div className="w-2 h-2 rounded-full bg-secondary" />
                                            <span>وجبات بدوية أصيلة</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        )}

            {view === "valu-setup" && (
                <motion.div key="valu-setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-surface">
                    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setView('payment-method')} className="scale-95 active:duration-150 hover:opacity-80 transition-opacity">
                                <ArrowRight className="w-7 h-7 text-primary" />
                            </button>
                            <h1 className="text-lg font-bold text-primary font-headline">التقسيط مع Valu</h1>
                        </div>
                    </header>

                    <main className="px-6 max-w-2xl mx-auto pt-24 pb-12">
                         <section className="mb-10 text-center space-y-6">
                            <div className="flex justify-center">
                                <div className="w-24 h-24 bg-surface-container-high rounded-3xl flex items-center justify-center shadow-inner">
                                    <Smartphone className="w-12 h-12 text-primary" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-4xl font-black text-primary font-headline">قسط براحتك</h2>
                                <p className="text-on-surface-variant font-bold text-lg">أدخل بيانات حسابك في Valu للمتابعة</p>
                            </div>
                        </section>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="block text-sm font-black text-on-surface px-2">رقم الموبايل المسجل في Valu</label>
                                <div className="relative">
                                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-outline w-6 h-6" />
                                    <input className="w-full bg-surface-container-low border-none rounded-3xl py-6 px-8 text-left font-manrope text-xl font-black focus:ring-4 focus:ring-primary/20 transition-all placeholder:text-outline/40" placeholder="01X XXXX XXXX" type="tel" />
                                </div>
                            </div>

                            <button onClick={() => setView('valu-otp')} className="w-full py-6 bg-secondary text-white rounded-3xl font-black text-2xl shadow-[0_20px_40px_-10px_rgba(255,130,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all">
                                متابعة الطلب
                            </button>

                            <p className="text-center text-xs text-outline font-bold leading-relaxed px-10">
                                بالضغط على متابعة، أنت بتوافق على شروط وأحكام Valu. سيتم إرسال كود تفعيل لرقم الموبايل.
                            </p>
                        </div>
                    </main>
                </motion.div>
            )}

            {view === "valu-otp" && (
                <motion.div key="valu-otp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-surface">
                     <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setView('valu-setup')} className="scale-95 active:duration-150 hover:opacity-80 transition-opacity">
                                <ArrowRight className="w-7 h-7 text-primary" />
                            </button>
                            <h1 className="text-lg font-bold text-primary font-headline">تأكيد الكود</h1>
                        </div>
                    </header>

                    <main className="px-6 max-w-lg mx-auto pt-24 pb-12 text-center h-screen flex flex-col items-center justify-center">
                        <div className="mb-12 space-y-4">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShieldCheck className="w-10 h-10 text-primary" />
                            </div>
                            <h2 className="text-3xl font-black text-primary font-headline">تحقق من هويتك</h2>
                            <p className="text-on-surface font-bold text-lg leading-relaxed">
                                بعتنا لك كود التأكيد في رسالة على رقم <span className="tracking-widest ltr inline-block font-manrope">0101****89</span>
                            </p>
                        </div>

                        <div className="grid grid-cols-4 gap-4 mb-10 w-full">
                            {[1,2,3,4].map(i => (
                                <input key={i} className="w-full aspect-square text-center text-3xl font-black bg-surface-container-low border-transparent focus:border-primary focus:ring-4 focus:ring-primary/20 rounded-2xl transition-all" maxLength={1} type="text" />
                            ))}
                        </div>

                        <div className="space-y-6 w-full">
                             <div className="flex items-center justify-center gap-2 text-outline font-bold text-sm">
                                <Clock className="w-4 h-4" />
                                <span>إعادة إرسال الكود خلال 00:59</span>
                            </div>
                            
                            <button onClick={() => setView('request-success')} className="w-full py-6 bg-primary text-white rounded-3xl font-black text-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all">
                                تأكيد العملية
                            </button>
                        </div>
                    </main>
                </motion.div>
            )}

            {view === "request-success" && (
                <motion.div 
                    key="success" 
                    initial={{ opacity: 0, scale: 0.9 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    exit={{ opacity: 0, scale: 1.1 }} 
                    className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-surface"
                >
                    {/* Decorative Elements */}
                    <div className="absolute inset-0 cairo-pattern opacity-[0.03] pointer-events-none" />
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

                    <div className="w-full max-w-lg z-10 px-6">
                        {/* Hero Success Section */}
                        <div className="flex flex-col items-center text-center mb-12">
                            <motion.div 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="relative mb-8"
                            >
                                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-2xl shadow-primary/20 relative z-10">
                                    <CheckCircle2 className="w-16 h-16 text-secondary" />
                                </div>
                                <div className="absolute inset-0 rounded-full bg-secondary/20 scale-125 animate-pulse blur-xl"></div>
                                <div className="absolute inset-0 rounded-full border-2 border-dashed border-secondary/20 scale-150 rotate-45 opacity-20"></div>
                            </motion.div>
                            
                            <h2 className="font-headline text-4xl md:text-5xl font-black tracking-tight text-primary mb-4">رحلتك مستنياك!</h2>
                            <p className="text-lg text-on-surface-variant max-w-sm font-bold opacity-70">جهز شنطك! مغامرتك مع بوتو تريبس بقت مضمونة خلاص.</p>
                        </div>

                        {/* Booking Summary Card */}
                        <motion.div 
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="relative mb-10 group"
                        >
                            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-xl relative z-10 text-right">
                                <div className="flex flex-col gap-6">
                                    <div className="flex flex-row-reverse justify-between items-start">
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-secondary mb-1">رقم التأكيد</p>
                                            <h3 className="font-headline text-2xl font-black text-primary">BT-{Math.floor(Math.random() * 90000 + 10000)}</h3>
                                        </div>
                                        <div className="bg-secondary/10 px-4 py-1.5 rounded-full">
                                            <span className="text-xs font-black text-secondary">تم التأكيد</span>
                                        </div>
                                    </div>
                                    
                                    <div className="h-px bg-outline-variant/20"></div>
                                    
                                    <div className="flex flex-row-reverse items-center gap-6">
                                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md shrink-0 border-2 border-white">
                                            <img 
                                                alt="Tours" 
                                                className="w-full h-full object-cover" 
                                                src={selectedProgram?.imageUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuDRK3qhNZBBrGIjOxjT7_GFlvWe8B7KqYyZJHNTZFtXLOqUG3Dq0J4dS7KNyixlHpvQvF0A-8jnEZtLsdymJ-cW2f9tujh-y_nYJMgasE4PBxkGPW2wXvQb6mImFXWiH5O7iWmEvckPmmdTJbrSoAMSoGdbL-8aFFj7lot4U6Ps57hbL-6NdGOeUbvqtM7KKy_rPY93U4xCnTh1B_b4ze1g4lnsKpvqjLklYcAsmY9_HyC-4LCqiLMYgq-y2R9eAcW9_TLD3U3HuWQ"} 
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-headline font-black text-lg text-primary">{selectedProgram?.nameAr || "رحلة مميزة"}</h4>
                                            <div className="flex items-center justify-end gap-2 text-on-surface-variant text-sm mt-1 font-bold">
                                                <span>{bookingSelection.adults + bookingSelection.kids} مسافرين</span>
                                                <Users className="w-4 h-4 text-secondary" />
                                            </div>
                                            <div className="flex items-center justify-end gap-2 text-on-surface-variant text-sm mt-1 font-bold">
                                                <span>{requestData.date || "قريباً"}</span>
                                                <Calendar className="w-4 h-4 text-secondary" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -left-2 w-full h-full bg-secondary/5 rounded-3xl -z-10 translate-x-[-8px] translate-y-2 group-hover:translate-x-[-12px] group-hover:translate-y-3 transition-transform duration-500"></div>
                        </motion.div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-4 w-full">
                            <button className="w-full py-5 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 text-lg">
                                <Download className="w-6 h-6" /> 
                                نزل التذكرة (PDF)
                            </button>
                            <button 
                                onClick={() => setView('catalog')}
                                className="w-full py-5 bg-white text-primary font-black rounded-2xl border border-outline-variant/10 hover:bg-surface-container-low transition-all active:scale-95 flex items-center justify-center gap-3 text-lg"
                            >
                                <Home className="w-6 h-6" /> 
                                ارجع للرئيسية
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {view === "all-offers" && (
                <motion.div key="all-offers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-surface">
                    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center justify-between px-6 py-4 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setView('catalog')} className="active:scale-95 transition-transform text-primary">
                                <ArrowRight className="w-7 h-7" />
                            </button>
                            <h1 className="text-lg font-bold text-primary font-headline">كل العروض</h1>
                        </div>
                        <Search className="w-6 h-6 text-primary" />
                    </header>

                    <main className="px-8 md:px-16 max-w-5xl mx-auto pt-24 pb-32">
                        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-8">
                            <button className="shrink-0 px-10 py-4 rounded-full bg-primary text-white font-black shadow-lg shadow-primary/20">الكل</button>
                            <button className="shrink-0 px-10 py-4 rounded-full bg-white border border-outline-variant/10 text-on-surface-variant font-bold shadow-sm">عمرة</button>
                            <button className="shrink-0 px-10 py-4 rounded-full bg-white border border-outline-variant/10 text-on-surface-variant font-bold shadow-sm">داخلية</button>
                        </div>

                        <div className="flex flex-col gap-8">
                            {programs.map(p => (
                                <div key={p.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-primary/5 border border-outline-variant/10 flex flex-col md:flex-row h-full">
                                    <div className="relative md:w-2/5 h-64 md:h-auto overflow-hidden">
                                        <img src={p.imageUrl} className="w-full h-full object-cover" />
                                        <div className="absolute top-4 left-4 bg-secondary text-white px-5 py-2 rounded-full text-xs font-black shadow-lg">خصم خاص</div>
                                    </div>
                                    <div className="p-10 md:w-3/5 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-4xl font-black text-primary font-headline leading-tight mb-4">{p.nameAr}</h3>
                                            <p className="text-xl text-on-surface-variant font-bold opacity-80 line-clamp-2 leading-relaxed">{p.description}</p>
                                        </div>
                                        <div className="flex items-center justify-between mt-10">
                                            <div className="text-right">
                                                <span className="text-3xl font-black text-primary font-manrope">{p.price} <span className="text-xs font-bold">ج.م</span></span>
                                            </div>
                                            <button 
                                                onClick={() => { setSelectedProgram(p); setView('item-detail'); }}
                                                className="px-8 py-5 bg-primary text-white rounded-2xl font-black text-lg active:scale-95 transition-all shadow-xl shadow-primary/20"
                                            >
                                                احجز الآن
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </main>
                </motion.div>
            )}

            {view === "logout-confirm" && (
                <motion.div key="logout-confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background overflow-y-auto overflow-x-hidden flex flex-col lg:pr-24">
                    {/* Subtle Artistic Background Elements */}
                    <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
                      <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] bg-secondary-container/20 rounded-full blur-[120px]"></div>
                      <div className="absolute bottom-[0%] right-[0%] w-[50%] h-[50%] bg-primary-container/5 rounded-full blur-[100px]"></div>
                    </div>
                    
                    {/* Top Navigation Anchor */}
                    <header className="fixed top-0 w-full z-50 bg-stone-50/80 backdrop-blur-xl flex items-center justify-between px-6 py-4 border-b border-outline-variant/10 shadow-sm">
                      <div className="flex items-center gap-4">
                        <button onClick={() => setView('catalog')} className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container transition-colors active:scale-95 duration-200">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </button>
                      </div>
                      <div className="font-headline font-bold text-xl tracking-tight text-primary">Buto Trips</div>
                      <div className="w-10"></div>
                    </header>

                    <main className="flex-grow flex items-center justify-center px-6 pt-20 pb-12 z-10 relative">
                      <div className="max-w-md w-full">
                        <div className="bg-surface-container-lowest rounded-3xl p-10 text-center border border-outline-variant/15 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.08)]">
                          {/* Visual Icon Anchor */}
                          <div className="mb-10 flex justify-center">
                            <div className="relative w-28 h-28 flex items-center justify-center">
                              <div className="absolute inset-0 bg-secondary-container/30 rounded-full animate-pulse"></div>
                              <div className="relative z-10 bg-surface-container-highest p-6 rounded-full shadow-inner">
                                <LogOut className="w-12 h-12 text-[#FF5722]" />
                              </div>
                            </div>
                          </div>
                          
                          {/* Text Content */}
                          <div className="space-y-6 mb-12">
                            <h1 className="text-4xl font-black text-primary tracking-tight">تسجيل الخروج</h1>
                            <div className="inline-block bg-primary/5 py-4 px-6 rounded-2xl">
                              <p className="text-xl font-bold text-secondary leading-tight">هتوحشنا يا بطل! مستنيينك في رحلة جديدة قريباً.</p>
                            </div>
                            <p className="text-on-surface-variant text-lg font-bold pt-4 opacity-80">متأكد إنك عايز تسجل خروج دلوقتي؟</p>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-col gap-4">
                            <button onClick={() => { auth.signOut(); onExit(); }} className="w-full py-5 rounded-2xl font-black text-xl bg-gradient-to-r from-primary to-primary-container text-white shadow-xl shadow-primary/20 active:scale-95 transition-all">
                              أيوة، سجل خروج
                            </button>
                            <button onClick={() => setView('catalog')} className="w-full py-5 rounded-2xl font-black text-xl bg-secondary-container/10 text-secondary hover:bg-secondary-container/20 transition-all active:scale-95">
                              خليني مكمل
                            </button>
                          </div>
                          
                          {/* Subtle Brand Detail */}
                          <div className="mt-10 pt-10 border-t border-outline-variant/10">
                            <div className="flex items-center justify-center gap-2 text-outline/50">
                              <BadgeCheck className="w-4 h-4" />
                              <span className="text-[10px] uppercase tracking-[0.3em] font-black">Buto Secure Session</span>
                            </div>
                          </div>
                        </div>

                        {/* Decorative Image */}
                        <div className="mt-12 opacity-80 flex justify-center">
                          <div className="relative w-full h-48 rounded-[2rem] overflow-hidden shadow-2xl">
                            <img className="w-full h-full object-cover brightness-90 saturate-50" src="https://lh3.googleusercontent.com/aida-public/AB6AXuApGjHJEIku4dIKfWveRbvN77cK25VjwJ5lOkDSIRyiHBDJ5WOJiH2YVlxeAgsH8_ST3UfvrY3qFODvhNcq0U78tBYXLes3YM9F7yrmrbnParU_yIgABBIa2SCyE7yaFGU2nymx9VBm_nP0LThUHL8aM6UVewoLH06wvBVRCnZjIU8EYH0W6JgRdiP22uO2pBnCgw0w_FAIpHhhjsijUYPQlB_SIhMshlTA1E0pFo1IDbe55ryyqWfIERQmuyEJYQINIvYw0ev_BF4" alt="Sunset" />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                          </div>
                        </div>
                      </div>
                    </main>
                    {/* Background Decorative Text */}
                    <div className="absolute -bottom-10 -left-20 opacity-[0.03] select-none pointer-events-none text-[15rem] font-black text-primary leading-none -rotate-12">
                      BUTO
                    </div>
                </motion.div>
            )}

            {view === "profile" && (
                <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
                   <header className="flex justify-between items-center mb-8">
                      <div className="flex items-center gap-3">
                        <button onClick={() => setView('catalog')} className="p-2 hover:bg-surface-container-low rounded-full transition-all">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </button>
                        <h1 className="text-2xl font-black text-on-surface">حسابي</h1>
                      </div>
                      <button onClick={() => setView('profile-settings')} className="p-2 text-primary hover:opacity-70 transition-all">
                        <Save className="w-6 h-6" />
                      </button>
                   </header>
                   
                   <section className="relative overflow-hidden bg-primary p-10 rounded-[3rem] text-white shadow-2xl">
                     <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
                     <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-black/20 rounded-full blur-3xl" />
                     <div className="relative z-10 flex flex-col items-center md:flex-row md:items-center gap-8">
                       <div className="relative">
                         <div className="w-28 h-28 rounded-full border-4 border-secondary shadow-lg flex items-center justify-center bg-white/20 backdrop-blur-xl overflow-hidden">
                           <img 
                             src={user?.photoURL || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=200"} 
                             className="w-full h-full object-cover"
                             alt="Avatar"
                           />
                         </div>
                         <div className="absolute bottom-1 right-1 bg-secondary text-white p-1.5 rounded-full border-2 border-primary">
                           <CheckCircle className="w-4 h-4 fill-secondary" />
                         </div>
                       </div>
                       <div className="text-center md:text-right space-y-2">
                         <h2 className="text-4xl font-black tracking-tight">{user?.displayName || "أحمد بوتو"}</h2>
                         <div className="inline-flex items-center gap-2 bg-secondary/20 px-4 py-1.5 rounded-full border border-secondary/30">
                           <Star className="w-4 h-4 fill-secondary" />
                           <span className="text-sm font-black text-secondary">عضو ذهبي</span>
                         </div>
                         <div className="pt-4 text-white/80 text-lg font-medium space-y-2">
                           <p className="flex items-center justify-center md:justify-start gap-3">
                             <Mail className="w-5 h-5" />
                             {user?.email || "ahmed.buto@example.com"}
                           </p>
                           <p className="flex items-center justify-center md:justify-start gap-3">
                             <Smartphone className="w-5 h-5" />
                             +٢٠ ١٠٠ ١٢٣ ٤٥٦٧
                           </p>
                         </div>
                       </div>
                     </div>
                   </section>

                   <section className="space-y-6">
                     <h3 className="text-2xl font-black text-primary px-2">مركز التحكم</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div onClick={() => setView('bookings')} className="bg-white p-8 rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:bg-surface-container-low transition-all shadow-sm border border-outline-variant/10">
                         <div className="flex items-center gap-6">
                           <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                             <Calendar className="w-7 h-7" />
                           </div>
                           <div>
                             <p className="font-black text-xl">حجوزاتي</p>
                             <p className="text-sm text-on-surface-variant font-bold">إدارة رحلاتك الحالية والمستقبلية</p>
                           </div>
                         </div>
                         <ChevronLeft className="w-6 h-6 text-outline-variant" />
                       </div>
                       <div onClick={() => setView('profile-addresses')} className="bg-white p-8 rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:bg-surface-container-low transition-all shadow-sm border border-outline-variant/10">
                         <div className="flex items-center gap-6">
                           <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                             <MapPin className="w-7 h-7" />
                           </div>
                           <div>
                             <p className="font-black text-xl">العناوين المحفوظة</p>
                             <p className="text-sm text-on-surface-variant font-bold">إدارة مواقع الوصول والإقامة</p>
                           </div>
                         </div>
                         <ChevronLeft className="w-6 h-6 text-outline-variant" />
                       </div>
                     </div>
                   </section>

                   <section className="space-y-6">
                     <h3 className="text-2xl font-black text-primary px-2">الإعدادات والدعم</h3>
                     <div className="bg-white rounded-[2.5rem] overflow-hidden border border-outline-variant/10 shadow-sm">
                       <ProfileSettingItem icon={Globe} label="اللغة" value="العربية (مصر)" />
                       <div className="h-px bg-on-surface/5 mx-8" />
                       <ProfileSettingItem icon={MessageSquare} label="تنبيهات التطبيق" />
                       <div className="h-px bg-on-surface/5 mx-8" />
                       <ProfileSettingItem icon={HelpCircle} label="مركز المساعدة" />
                     </div>
                   </section>

                   <section className="space-y-6">
                     <h3 className="text-2xl font-black text-primary px-2">الأمان</h3>
                     <div className="bg-white rounded-[2.5rem] overflow-hidden border border-outline-variant/10 shadow-sm">
                       <ProfileSettingItem icon={Lock} label="تغيير كلمة السر" onClick={() => setView('profile-settings')} />
                       <div className="h-px bg-on-surface/5 mx-8" />
                       <button 
                         onClick={() => setView('logout-confirm')}
                         className="w-full p-8 flex items-center justify-between group cursor-pointer bg-error/5 hover:bg-error/10 transition-all"
                       >
                         <div className="flex items-center gap-6 text-error">
                           <LogOut className="w-7 h-7" />
                           <p className="font-black text-xl">تسجيل الخروج</p>
                         </div>
                       </button>
                     </div>
                   </section>

                   <div className="py-10 text-center space-y-3 opacity-40">
                     <p className="text-sm font-black tracking-[0.3em] text-primary">BUTO TRIPS</p>
                     <p className="text-xs font-bold">الإصدار ٢,٤,٠</p>
                   </div>
                </motion.div>
            )}

            {view === "profile-settings" && (
                <motion.div key="settings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                    <button onClick={() => setView("profile")} className="flex items-center gap-2 text-on-surface font-black hover:text-primary transition-colors group">
                        <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        الرجوع للملف الشخصي
                    </button>
                    
                    <div className="max-w-3xl space-y-12 mx-auto">
                        {/* Profile Header Section with Gold Gradient (design 4) */}
                        <section className="text-center relative">
                            <div className="inline-block relative">
                                <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#FFD600] to-[#caa900] shadow-[0_20px_50px_rgba(0,16,92,0.15)] flex items-center justify-center border-4 border-white mb-6 overflow-hidden">
                                    {user?.photoURL ? (
                                        <img src={user.photoURL} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-5xl font-black text-[#221b00] tracking-widest leading-none">
                                            {user?.displayName?.split(' ').map(n=>n[0]).join('') || 'أب'}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <p className="text-on-surface-variant font-black text-lg">تعديل الصورة الشخصية</p>
                        </section>

                        <div className="space-y-10">
                            <section className="space-y-6">
                                <h3 className="text-2xl font-black text-on-surface border-r-8 border-primary pr-4">البيانات الشخصية</h3>
                                <div className="bg-white p-10 rounded-[3rem] shadow-[0_8px_32px_rgba(0,16,92,0.04)] border border-outline-variant/10 space-y-8">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-black text-primary px-2 uppercase tracking-widest">الاسم بالكامل</label>
                                        <div className="relative">
                                            <input className="w-full h-16 pr-14 pl-6 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-surface font-bold text-lg" type="text" defaultValue={user?.displayName || "أحمد بوتو"} />
                                            <User className="absolute right-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-black text-primary px-2 uppercase tracking-widest">رقم الموبايل</label>
                                        <div className="relative">
                                            <input className="w-full h-16 pr-14 pl-6 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-surface font-bold text-lg text-left" dir="ltr" type="tel" defaultValue="+٢٠ ١٠٠ ١٢٣ ٤٥٦٧" />
                                            <Smartphone className="absolute right-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-black text-primary px-2 uppercase tracking-widest">البريد الإلكتروني</label>
                                        <div className="relative">
                                            <input className="w-full h-16 pr-14 pl-6 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-surface font-bold text-lg text-left" dir="ltr" type="email" defaultValue={user?.email || "ahmed.buto@example.com"} />
                                            <Mail className="absolute right-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <h3 className="text-2xl font-black text-on-surface border-r-8 border-primary pr-4">الأمان وكلمة السر</h3>
                                <div className="bg-white p-10 rounded-[3rem] shadow-[0_8px_32px_rgba(0,16,92,0.04)] border border-outline-variant/10 space-y-8">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-black text-primary px-2 uppercase tracking-widest">كلمة السر الحالية</label>
                                        <div className="relative group">
                                            <input className="w-full h-16 pr-14 pl-6 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-surface placeholder:text-outline/40" placeholder="••••••••" type="password" />
                                            <Lock className="absolute right-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-black text-primary px-2 uppercase tracking-widest">كلمة السر الجديدة</label>
                                        <div className="relative group">
                                            <input className="w-full h-16 pr-14 pl-6 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary transition-all text-on-surface placeholder:text-outline/40" placeholder="••••••••" type="password" />
                                            <ShieldCheck className="absolute right-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="p-6 bg-surface-container-low rounded-3xl border border-primary/10 flex gap-4">
                                        <Info className="w-7 h-7 text-primary shrink-0" />
                                        <p className="text-sm text-on-surface-variant leading-relaxed font-bold">
                                            يجب أن تحتوي كلمة السر على 8 أحرف على الأقل، وتتضمن مزيجاً من الحروف والأرقام لضمان أعلى مستوى من الأمان لرحلاتك.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="pt-10 space-y-4">
                            <button className="w-full bg-secondary text-white py-6 rounded-[2rem] font-black text-2xl shadow-2xl shadow-secondary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4">
                                <span>حفظ التغييرات</span>
                                <Save className="w-7 h-7" />
                            </button>
                            <button onClick={() => setView("profile")} className="w-full text-outline font-black text-xl py-6 rounded-[2rem] hover:bg-surface-container-low transition-all">إلغاء التعديلات</button>
                        </div>
                    </div>
                </motion.div>
            )}

            {view === "profile-addresses" && (
                <motion.div key="addresses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                   <header className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <button onClick={() => setView('profile')} className="p-2 hover:bg-surface-container-low rounded-full transition-all">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </button>
                        <h1 className="text-2xl font-black text-on-surface">العناوين المحفوظة</h1>
                      </div>
                      <div className="font-black text-primary opacity-30 text-2xl tracking-tighter">BUTO</div>
                   </header>

                    <div className="max-w-3xl space-y-12 mx-auto">
                        <div className="mb-10 relative">
                            <div className="flex flex-col gap-1">
                                <span className="text-secondary font-black text-xs tracking-widest uppercase">المواقع المفضلة</span>
                                <h2 className="text-5xl font-black text-on-surface leading-tight tracking-tight">احفظ عناوينك.</h2>
                            </div>
                            <div className="absolute -left-10 -top-6 w-32 h-32 bg-primary/10 rounded-full blur-3xl -z-10" />
                        </div>

                        <div className="space-y-6">
                            <AddressCard icon={Home} label="البيت" address="شارع المعز لدين الله الفاطمي، حارة برجوان، القاهرة القديمة، مصر." />
                            <AddressCard icon={Navigation} label="الشغل" address="القرية الذكية، مبنى B12، طريق القاهرة الإسكندرية الصحراوي." />
                        </div>

                        <button onClick={() => setView("add-address")} className="w-full py-6 rounded-[2rem] bg-primary text-white font-black text-xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4">
                            <Plus className="w-7 h-7" />
                            <span>إضافة عنوان جديد</span>
                        </button>
                    </div>
                </motion.div>
            )}

            {view === "add-address" && (
                <motion.div key="add-address" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                   <header className="flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 px-6 h-16 border-b border-outline-variant/10">
                      <div className="flex items-center gap-3">
                        <button onClick={() => setView('profile-addresses')} className="p-2 hover:bg-surface-container-low rounded-full transition-all">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </button>
                        <h1 className="text-xl font-bold text-on-surface">إضافة عنوان جديد</h1>
                      </div>
                      <div className="font-black text-primary opacity-30 text-xl tracking-tighter">BUTO</div>
                   </header>

                    <main className="max-w-4xl mx-auto space-y-10 p-6">
                        <section className="relative group">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-on-surface font-bold text-lg">حدد موقعك على الخريطة</h2>
                                <span className="text-secondary font-semibold text-sm flex items-center gap-1 cursor-pointer hover:opacity-70">
                                    <Navigation className="w-4 h-4" />
                                    الموقع الحالي
                                </span>
                            </div>
                            <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/15 group">
                                <img className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCC7zeVALaSqjPCcVFnZcug3vt2hvNWeq8HRrYZRFuJXMpfEicYKEgM0PXK9_7jT9vba2MPPgfClxzMOFsrbEUdedVRa6pndQ3fOgrmjNiG1Fe7a35RA1cIJel_fL7yPeCTImolk6hO8H1ig1OlBV8zY5ihV1UE6NGWLqCwZu_knF2pLtDuKbElZpCH7_UVNwZxnyF5G3s1R3blc4kLjctzbv7eeuy6ZVZMyv5AAl3ChaI4whduQqHxVwD_evTOkT6lWjVmKhbMHTw" alt="Map" />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="relative mb-8">
                                        <MapPin className="text-primary w-14 h-14 drop-shadow-2xl fill-primary/30" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-8">
                            <div className="flex items-center gap-3">
                                <div className="h-1 w-8 bg-secondary-container rounded-full" />
                                <h2 className="text-on-surface font-bold text-lg">تفاصيل العنوان</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-on-surface-variant pr-1">اسم المكان (زي البيت أو المكتب)</label>
                                    <div className="relative">
                                        <input className="w-full h-16 bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary transition-all shadow-sm" placeholder="مثلاً: فيلا المعادي" type="text" />
                                        <Home className="absolute left-6 top-1/2 -translate-y-1/2 text-outline-variant w-6 h-6" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-on-surface-variant pr-1">الشارع / المنطقة</label>
                                    <div className="relative">
                                        <input className="w-full h-16 bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary transition-all shadow-sm" placeholder="اسم الشارع أو المربع السكني" type="text" />
                                        <Waves className="absolute left-6 top-1/2 -translate-y-1/2 text-outline-variant w-6 h-6" />
                                    </div>
                                </div>
                                <div className="space-y-2 col-span-full">
                                    <label className="text-sm font-black text-on-surface-variant pr-1">رقم العمارة / الدور / الشقة</label>
                                    <div className="relative">
                                        <input className="w-full h-16 bg-surface-container-low border-none rounded-2xl px-6 py-4 text-on-surface font-bold focus:ring-2 focus:ring-primary transition-all shadow-sm" placeholder="مثلاً: عمارة 5، دور 3، شقة 12" type="text" />
                                        <Info className="absolute left-6 top-1/2 -translate-y-1/2 text-outline-variant w-6 h-6" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <button className="w-full py-6 rounded-[2rem] bg-primary text-white font-black text-2xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4">
                            <span>حفظ العنوان</span>
                            <CheckCircle className="w-7 h-7" />
                        </button>
                    </main>
                </motion.div>
            )}

            {view === "item-detail" && selectedProgram && (
              <motion.div key="detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative">
                <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-xl flex flex-row-reverse justify-between items-center px-6 h-16 border-b border-outline-variant/10 lg:pr-24">
                    <div className="flex flex-row-reverse items-center gap-4">
                        <button onClick={() => setView('catalog')} className="p-2 hover:bg-surface-container-low rounded-full transition-all text-primary">
                            <ArrowRight className="w-7 h-7" />
                        </button>
                        <h1 className="text-xl font-black text-primary font-headline tracking-tight">بوتو تريبس</h1>
                    </div>
                    <div className="flex items-center gap-3">
                         <button 
                            onClick={() => toggleFavorite(selectedProgram.id)}
                            className={`p-2 rounded-full transition-all ${favorites.includes(selectedProgram.id) ? 'bg-secondary/10 text-secondary' : 'hover:bg-surface-container-low text-outline-variant'}`}
                         >
                            <Heart className={`w-6 h-6 ${favorites.includes(selectedProgram.id) ? 'fill-current' : ''}`} />
                         </button>
                         <Share2 className="w-6 h-6 text-outline-variant cursor-pointer hover:text-primary transition-colors" />
                         <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/20 p-0.5">
                              <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzBcxv5OkJMdwLV-dq_uZvu5hg2ywYoUBdTHI7ocTKFCqXGfrsq1XHTK1os104qiZGkVvLVAZhnIii2RIwEJSwesnFllz2Z8L6NLIkOl2RL6n7K6t4T17fsBif30My1yN6i0bse8GAg7A3eywFhYOOjLHKtizc6ScZNdoSw7Upv2oGz0D4LHp4hFtAxXsIxfBZ-IhnmGUgTwQ8bd7kxqNrxjNJ62hSV8jLuItq3rj3Q2lVCNqdvgHrAC0Lelv5bpmn15NwlcX-5UE" className="w-full h-full object-cover rounded-full" />
                         </div>
                    </div>
                </header>

                <main className="pt-16 pb-32">
                    <section className="relative w-full h-[600px] overflow-hidden -mx-8 md:-mx-16">
                        <img src={selectedProgram.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957"} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                        <div className="absolute bottom-12 left-10 right-10 flex flex-col items-start gap-8 lg:px-16">
                            <div className="space-y-4 text-right w-full">
                                <span className="bg-secondary text-white px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest shadow-2xl shadow-secondary/20">{selectedProgram.category}</span>
                                <h2 className="text-6xl md:text-7xl font-black text-white font-headline leading-tight drop-shadow-2xl">{selectedProgram.nameAr}</h2>
                                <p className="text-primary-fixed font-black text-xl opacity-90">تنظيم: {selectedProgram.supplier}</p>
                            </div>
                        </div>
                    </section>

                    <div className="sticky top-16 bg-white/95 backdrop-blur-md z-40 border-b border-outline-variant/10 shadow-sm -mx-6 md:-mx-12">
                        <div className="max-w-screen-xl mx-auto px-6 overflow-x-auto no-scrollbar flex flex-row-reverse gap-10 py-4">
                            <button className="text-primary font-black border-b-4 border-primary whitespace-nowrap px-4 pb-1">نظرة عامة</button>
                            <button className="text-outline-variant font-black hover:text-primary transition-colors whitespace-nowrap px-4">برنامج الرحلة</button>
                            <button onClick={() => {
                                const el = document.getElementById('ratings');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }} className="text-outline-variant font-black hover:text-primary transition-colors whitespace-nowrap px-4">التقييمات</button>
                            <button className="text-outline-variant font-black hover:text-primary transition-colors whitespace-nowrap px-4">الموقع</button>
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto mt-20 space-y-24 lg:px-0">
                         <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                              <div className="lg:col-span-7 space-y-8 text-right">
                                   {/* Description Section */}
                                   <section className="space-y-6">
                                        <div className="flex items-center flex-row-reverse gap-3 text-secondary font-black">
                                             <Sparkles className="w-6 h-6" />
                                             <p className="uppercase tracking-[0.2em] text-xs">نظرة سريعة</p>
                                        </div>
                                        <h3 className="text-4xl font-black text-on-surface leading-tight font-headline">تفاصيل الرحلة</h3>
                                        <p className="text-2xl text-on-surface-variant font-medium leading-relaxed opacity-70">
                                             {selectedProgram.description}
                                        </p>
                                   </section>

                                   {/* Accommodation Section for Umrah */}
                                   {selectedProgram.category === "عمرة" && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                             <div className="bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10 text-right group hover:bg-primary/10 transition-colors">
                                                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm mb-4">
                                                       <Hotel className="w-8 h-8" />
                                                  </div>
                                                  <h4 className="font-black text-on-surface text-xl mb-1">فندق مكة</h4>
                                                  <p className="text-lg font-bold text-primary">{selectedProgram.makkahHotel || "فندق موحد بالمنطقة المركزية"}</p>
                                                  <div className="flex flex-row-reverse items-center gap-4 mt-3 text-sm font-bold text-outline-variant">
                                                       <span>{selectedProgram.makkahHotelRating || "٤ نجوم"}</span>
                                                       <span className="w-1.5 h-1.5 rounded-full bg-outline-variant/30" />
                                                       <span>{selectedProgram.makkahDistance || "٥٠٠"} متر من الحرم</span>
                                                  </div>
                                             </div>
                                             <div className="bg-secondary/5 p-8 rounded-[2.5rem] border border-secondary/10 text-right group hover:bg-secondary/10 transition-colors">
                                                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-secondary shadow-sm mb-4">
                                                       <Moon className="w-8 h-8" />
                                                  </div>
                                                  <h4 className="font-black text-on-surface text-xl mb-1">فندق المدينة</h4>
                                                  <p className="text-lg font-bold text-secondary">{selectedProgram.madinahHotel || "فندق متميز بجوار المسجد النبوي"}</p>
                                                  <div className="flex flex-row-reverse items-center gap-4 mt-3 text-sm font-bold text-outline-variant">
                                                       <span>{selectedProgram.madinahHotelRating || "٤ نجوم"}</span>
                                                       <span className="w-1.5 h-1.5 rounded-full bg-outline-variant/30" />
                                                       <span>{selectedProgram.madinahDistance || "٢٥٠"} متر من الحرم</span>
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {/* Generic Logistics for non-Umrah or general */}
                                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                                        <div className="bg-surface-container-low p-6 rounded-[2rem] border border-outline-variant/10 text-right">
                                             <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">الانطلاق من</p>
                                             <p className="text-lg font-black text-on-surface">{selectedProgram.startCity || "القاهرة"}</p>
                                        </div>
                                        {selectedProgram.category === 'ليموزين' ? (
                                            <>
                                                <div className="bg-surface-container-low p-6 rounded-[2rem] border border-outline-variant/10 text-right">
                                                    <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">موديل السيارة من سنة</p>
                                                    <div className="flex items-center justify-end gap-2 text-lg font-black text-on-surface">
                                                        <span>{selectedProgram.details?.year || "٢٠٢٤"}</span>
                                                        <Calendar className="w-5 h-5 text-primary" />
                                                    </div>
                                                </div>
                                                <div className="bg-surface-container-low p-6 rounded-[2rem] border border-outline-variant/10 text-right">
                                                    <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">السعة القصوى</p>
                                                    <div className="flex items-center justify-end gap-2 text-lg font-black text-on-surface">
                                                        <span>{selectedProgram.details?.seats || "٤"} ركاب</span>
                                                        <Users className="w-5 h-5 text-primary" />
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="bg-surface-container-low p-6 rounded-[2rem] border border-outline-variant/10 text-right">
                                                    <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">نوع النقل</p>
                                                    <div className="flex items-center justify-end gap-2 text-lg font-black text-on-surface">
                                                        <span>{selectedProgram.transportType || "طيران سياحي"}</span>
                                                        {selectedProgram.transportType === "بري" ? <Bus className="w-5 h-5 text-primary" /> : <Plane className="w-5 h-5 text-primary" />}
                                                    </div>
                                                </div>
                                                <div className="bg-surface-container-low p-6 rounded-[2rem] border border-outline-variant/10 text-right">
                                                    <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">المدة</p>
                                                    <p className="text-lg font-black text-on-surface">{selectedProgram.days} أيام / {selectedProgram.nights} ليالي</p>
                                                </div>
                                            </>
                                        )}
                                   </div>

                                   {/* Inclusions Tags */}
                                   {selectedProgram.category === 'ليموزين' && selectedProgram.details?.carTypes && selectedProgram.details.carTypes.length > 0 && (
                                        <div className="pt-6 text-right">
                                             <p className="text-xs font-black text-outline uppercase tracking-widest mb-4 px-1">الفئات والسيارات المتاحة</p>
                                             <div className="flex flex-wrap flex-row-reverse gap-3">
                                                  {selectedProgram.details.carTypes.map((type: string, i: number) => (
                                                       <span key={i} className="bg-primary/5 px-5 py-2.5 rounded-xl border border-primary/10 shadow-sm text-sm font-black text-primary flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                            {type}
                                                       </span>
                                                  ))}
                                             </div>
                                        </div>
                                   )}

                                   {selectedProgram.inclusions && selectedProgram.inclusions.length > 0 && (
                                        <div className="pt-6">
                                             <p className="text-xs font-black text-outline uppercase tracking-widest mb-4 px-1">البرنامج يشمل</p>
                                             <div className="flex flex-wrap flex-row-reverse gap-3">
                                                  {selectedProgram.inclusions.map((inc, i: number) => (
                                                       <span key={i} className="bg-white px-5 py-2.5 rounded-xl border border-outline-variant/20 shadow-sm text-sm font-black text-on-surface-variant flex items-center gap-2">
                                                            <CheckCircle className="w-4 h-4 text-success" />
                                                            {inc}
                                                       </span>
                                                  ))}
                                             </div>
                                        </div>
                                   )}
                              </div>
                              <div className="lg:col-span-5 relative">
                                   <div className="absolute -top-10 -right-10 w-40 h-40 bg-secondary/10 rounded-full blur-[80px]" />
                                   <div className="rounded-[3.5rem] overflow-hidden shadow-2xl relative z-10 border-8 border-white group">
                                        <img src={selectedProgram.imageUrl || "https://images.unsplash.com/photo-1539768942893-daf53e448371"} className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                        <div className="absolute bottom-10 right-10 text-white text-right">
                                             <p className="text-sm font-black mb-1 opacity-60">تاريخ الرحلة القادم</p>
                                             <p className="text-2xl font-black">{selectedProgram.startDate}</p>
                                        </div>
                                   </div>
                              </div>
                         </section>


                         <section className="space-y-10 pb-12">
                              <div className="flex flex-row-reverse justify-between items-end border-b border-outline-variant/10 pb-6">
                                   <h3 className="text-3xl font-black text-on-surface font-headline">برنامج الرحلة</h3>
                                   <button className="text-primary font-black text-sm flex items-center gap-2 hover:underline">
                                        <span>نزل البرنامج PDF</span>
                                        <Download className="w-5 h-5" />
                                   </button>
                              </div>
                              
                              <div className="relative space-y-12">
                                   <div className="absolute right-[22px] top-4 bottom-4 w-0.5 border-r-2 border-dashed border-outline-variant/20 z-0" />
                                   
                                   {selectedProgram.itinerary ? (
                                        selectedProgram.itinerary.split('\n').filter(line => line.trim()).map((line, idx) => (
                                             <div key={idx} className="flex flex-row-reverse gap-8 relative z-10">
                                                  <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-black text-lg shadow-lg shadow-primary/20 shrink-0">
                                                       {idx + 1}
                                                  </div>
                                                  <div className="text-right flex-1 space-y-3 pt-1">
                                                       <p className="text-xl font-black text-on-surface leading-loose">{line}</p>
                                                  </div>
                                             </div>
                                        ))
                                   ) : (
                                        <div className="text-center py-20 bg-surface-container-low rounded-[3rem] border-2 border-dashed border-outline-variant/20">
                                             <Calendar className="w-12 h-12 text-outline-variant mx-auto mb-4" />
                                             <p className="text-on-surface-variant font-bold text-xl">لم يتم إضافة تفاصيل البرنامج الزمني لهذه الرحلة بعد.</p>
                                        </div>
                                   )}
                                   {/* Policies Section */}
                                   {(selectedProgram.bookingPolicies || selectedProgram.cancellationPolicies || selectedProgram.policy) && (
                                        <section className="space-y-10 pt-12 border-t border-outline-variant/10">
                                             <h3 className="text-3xl font-black text-on-surface text-right font-headline">الشروط والسياسات</h3>
                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                  {(selectedProgram.bookingPolicies || selectedProgram.policy) && (
                                                       <div className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-4 text-right">
                                                            <div className="flex flex-row-reverse items-center gap-3 text-primary font-black">
                                                                 <ShieldCheck className="w-6 h-6" />
                                                                 <p className="text-lg">سياسة الحجز</p>
                                                            </div>
                                                            <p className="text-on-surface-variant font-medium leading-relaxed whitespace-pre-line">{selectedProgram.bookingPolicies || selectedProgram.policy}</p>
                                                       </div>
                                                  )}
                                                  {selectedProgram.cancellationPolicies && (
                                                       <div className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-4 text-right">
                                                            <div className="flex flex-row-reverse items-center gap-3 text-secondary font-black">
                                                                 <AlertCircle className="w-6 h-6" />
                                                                 <p className="text-lg">سياسة الإلغاء</p>
                                                            </div>
                                                            <p className="text-on-surface-variant font-medium leading-relaxed whitespace-pre-line">{selectedProgram.cancellationPolicies}</p>
                                                       </div>
                                                  )}
                                             </div>
                                        </section>
                                   )}
                              </div>
                         </section>

                         {/* Rating Section */}
                         <div id="ratings" className="bg-surface-container-low rounded-[3rem] p-12 mb-20 text-right space-y-8">
                              <div className="flex flex-row-reverse justify-between items-center">
                                   <div className="space-y-2">
                                        <h3 className="text-3xl font-black text-on-surface font-headline">رأيك يهمنا</h3>
                                        <p className="text-lg text-on-surface-variant font-medium opacity-70">شاركنا تجربتك في الرحلة وساعد غيرك يقرر</p>
                                   </div>
                                   <div className="flex flex-col items-center gap-2 bg-white px-8 py-6 rounded-3xl shadow-sm border border-outline-variant/10">
                                        <p className="text-4xl font-black text-primary font-manrope">{selectedProgram.rating || 0}</p>
                                        <div className="flex gap-1">
                                             {[1, 2, 3, 4, 5].map((star) => (
                                                  <Star key={star} className={`w-4 h-4 ${star <= (selectedProgram.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-outline-variant/30'}`} />
                                             ))}
                                        </div>
                                        <p className="text-xs font-bold text-outline-variant">تقييم {selectedProgram.ratingCount || 0} مسافر</p>
                                   </div>
                              </div>

                              <div className="flex flex-row-reverse items-center justify-between gap-8 pt-8 border-t border-outline-variant/10">
                                   <div className="flex flex-row-reverse items-center gap-6">
                                        <p className="font-black text-xl text-on-surface">إضافة تقييمك:</p>
                                        <div className="flex flex-row-reverse gap-3">
                                             {[1, 2, 3, 4, 5].map((star) => (
                                                  <button 
                                                       key={star}
                                                       onClick={() => handleRateProgram(selectedProgram.id, star)}
                                                       disabled={submittingRating}
                                                       className="group"
                                                  >
                                                       <Star 
                                                           className={`w-10 h-10 transition-all ${star <= rating ? 'text-amber-400 fill-amber-400 scale-110' : 'text-outline-variant/20 hover:text-amber-200'} ${submittingRating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-110 active:scale-95'}`} 
                                                       />
                                                  </button>
                                             ))}
                                        </div>
                                   </div>
                                   {rating > 0 && (
                                       <motion.p 
                                           initial={{ opacity: 0, x: 20 }}
                                           animate={{ opacity: 1, x: 0 }}
                                           className="text-success font-black text-lg bg-success/10 px-6 py-2 rounded-2xl border border-success/20"
                                       >
                                           شكراً جزيلاً لتقييمك! ✨
                                       </motion.p>
                                   )}
                              </div>
                         </div>
                    </div>
                </main>

                <div className="fixed bottom-0 left-0 w-full h-24 bg-white/80 backdrop-blur-3xl border-t border-outline-variant/10 px-8 py-4 flex flex-row-reverse items-center justify-between z-50 shadow-[0_-10px_50px_rgba(0,0,0,0.05)]">
                     <div className="text-right">
                          <p className="text-xs font-black text-outline uppercase tracking-widest mb-1">الإجمالي للفرد</p>
                          <p className="text-3xl font-black text-primary font-manrope">{selectedProgram.price.toLocaleString()} <span className="text-sm">ج.م</span></p>
                     </div>
                      <button 
                        onClick={() => {
                            if (selectedProgram.category === 'ليموزين') {
                                setLimoRideData(prev => ({
                                    ...prev,
                                    carType: selectedProgram.details?.carTypes?.[0] || 'سيدان',
                                    passengersCount: 1,
                                    passengerNames: [""]
                                }));
                                setView('limousine-booking');
                            } else {
                                setBookingSelection(prev => ({
                                    ...prev,
                                    date: selectedProgram.startDate || "مفتوح / مرن"
                                }));
                                setView('booking-selection');
                            }
                        }}
                        className="bg-primary text-white px-12 py-4 rounded-2xl font-black text-xl flex items-center gap-3 shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                     >
                          <span>احجز مكانك دلوقتي</span>
                          <ChevronLeft className="w-6 h-6" />
                     </button>
                </div>

                <a href="#" className="fixed bottom-32 left-8 w-16 h-16 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform z-50 border-4 border-white">
                     <MessageSquare className="w-8 h-8 fill-current" />
                </a>
              </motion.div>
            )}

            {view === "limousine-catalog" && (
                <motion.div key="limo-catalog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-20">
                     <header className="py-8">
                        <h1 className="text-5xl font-black text-primary leading-tight mb-4 font-headline text-right">خدمات الليموزين</h1>
                        <p className="text-xl text-on-surface-variant font-medium opacity-80 font-headline text-right">سافر بأناقة وراحة مع أسطول "بوتو" المتميز.</p>
                    </header>

                    {/* Featured Limo Promo */}
                    {programs.filter(p => {
                        if (p.category !== "ليموزين" || p.status !== "active") return false;
                        if (limoFilter !== "all" && p.details?.serviceType !== limoFilter) return false;
                        return true;
                    }).slice(0, 1).map(promo => (
                        <div key={promo.id} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                            <div className="bg-primary p-10 rounded-[3rem] flex flex-col justify-between relative overflow-hidden group min-h-[300px] shadow-2xl shadow-primary/20">
                                <div className="absolute top-8 left-8 bg-white/20 backdrop-blur-md px-6 py-2 rounded-full text-xs font-black text-white border border-white/30 z-20 uppercase tracking-widest">عرض خاص</div>
                                <div className="relative z-10 text-right">
                                    <span className="text-white/80 text-sm font-black uppercase tracking-widest block mb-1">
                                        {promo.details?.serviceType === 'intercity' ? 'بين المحافظات' : 'خدمات المطار'}
                                    </span>
                                    <h3 className="text-white text-4xl font-black font-headline tracking-tight">{promo.nameAr}</h3>
                                    <div className="flex items-center justify-end gap-2 mt-4 text-white/90">
                                        <p className="text-lg font-bold">بواسطة {promo.supplier}</p>
                                        <Navigation className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between relative z-10">
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-white text-3xl font-black font-manrope">{promo.price} <span className="text-sm">ج.م</span></p>
                                    </div>
                                    <button onClick={() => { setSelectedProgram(promo); setView('item-detail'); }} className="bg-white text-primary px-10 py-5 rounded-2xl font-black text-lg active:scale-95 transition-all shadow-xl shadow-black/5 hover:bg-surface-container-low">عرض التفاصيل</button>
                                </div>
                                <div className="absolute -left-12 -bottom-12 opacity-10 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
                                    <Plane className="w-80 h-80 text-white" />
                                </div>
                            </div>

                            <div className="bg-surface-container-low p-10 rounded-[3rem] flex flex-col justify-center gap-6 border border-outline-variant/5">
                                 <div className="flex items-center justify-end gap-4">
                                    <div className="text-right">
                                        <p className="text-primary font-black text-2xl font-headline">رحلة مضمونة</p>
                                        <p className="text-on-surface-variant font-bold text-lg opacity-70">تأمين شامل على كل المشاوير</p>
                                    </div>
                                    <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                                        <ShieldCheck className="w-8 h-8" />
                                    </div>
                                 </div>
                                 <div className="flex items-center justify-end gap-4">
                                    <div className="text-right">
                                        <p className="text-primary font-black text-2xl font-headline">مواعيد دقيقة</p>
                                        <p className="text-on-surface-variant font-bold text-lg opacity-70">السواق هينتظرك في الميعاد بالظبط</p>
                                    </div>
                                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Clock className="w-8 h-8" />
                                    </div>
                                 </div>
                            </div>
                        </div>
                    ))}

                    {/* Categories Tabs */}
                    <div className="flex flex-row-reverse gap-4 overflow-x-auto no-scrollbar pb-4 sticky top-0 bg-surface/80 backdrop-blur-xl z-20 -mx-6 px-6 py-4 font-headline">
                        {[
                          { id: "all", name: "الكل" },
                          { id: "intercity", name: "بين المحافظات" },
                          { id: "airport", name: "المطارات والمنافذ" }
                        ].map((tab) => (
                            <button 
                                key={tab.id} 
                                onClick={() => setLimoFilter(tab.id as any)}
                                className={`shrink-0 px-8 py-4 rounded-2xl font-black text-sm transition-all shadow-sm ${limoFilter === tab.id ? 'bg-primary text-white shadow-primary/20' : 'bg-white border border-outline-variant/10 text-on-surface hover:bg-surface-container-low'}`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {programs.filter(p => {
                            if (p.category !== "ليموزين" || p.status !== "active") return false;
                            if (limoFilter !== "all" && p.details?.serviceType !== limoFilter) return false;
                            return true;
                        }).map(car => (
                            <div key={car.id} className="group bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-outline-variant/10 hover:shadow-2xl transition-all">
                                <div className="relative h-64 overflow-hidden">
                                     <img src={car.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={car.nameAr} />
                                     <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-primary font-black text-xs tracking-widest uppercase shadow-sm">{car.details?.year || "2024"}</div>
                                </div>
                                <div className="p-8 space-y-6 text-right">
                                    <div>
                                        <h4 className="text-2xl font-black text-on-surface mb-2 font-headline">{car.nameAr}</h4>
                                        <p className="text-secondary font-black text-sm">{car.supplier}</p>
                                    </div>
                                    
                                    <div className="flex flex-row-reverse gap-6">
                                        <div className="flex items-center gap-2 text-on-surface-variant font-bold text-sm">
                                             <span>تكييف</span> <AirVent className="w-4 h-4 text-primary" />
                                        </div>
                                        <div className="flex items-center gap-2 text-on-surface-variant font-bold text-sm">
                                             <span>{car.details?.seats} ركاب</span> <Users className="w-4 h-4 text-primary" />
                                        </div>
                                        <div className="flex items-center gap-2 text-on-surface-variant font-bold text-sm">
                                             <span>{car.details?.bags} شنط</span> <Luggage className="w-4 h-4 text-primary" />
                                        </div>
                                    </div>

                                    <div className="flex items-end flex-row-reverse justify-between pt-6 border-t border-outline-variant/5">
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">بتبدأ من</p>
                                            <p className="text-3xl font-black text-primary font-manrope">{car.price} <span className="text-xs font-bold opacity-40">EGP</span></p>
                                        </div>
                                        <button 
                                            onClick={() => { setSelectedProgram(car); setView('item-detail'); }}
                                            className="bg-primary text-white h-14 px-8 rounded-2xl font-black text-sm active:scale-95 transition-all shadow-lg shadow-primary/10"
                                        >
                                            عرض التفاصيل
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {view === "limousine-booking" && (
                <motion.div key="limo-booking" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                     <header className="flex items-center gap-4 flex-row-reverse">
                        <button onClick={() => setView('limousine-catalog')} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
                            <ArrowRight className="w-7 h-7 text-primary" />
                        </button>
                        <h1 className="text-2xl font-black text-primary font-headline">بيانات المشوار</h1>
                    </header>

                    <section className="relative h-64 rounded-[3rem] overflow-hidden shadow-2xl group">
                        <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCwLMcOI4CMS78lS6X2wBK435Yi9Ebn_yM9xNmK1gQo5syzYqsCBkPeZa4zKyMNI85pX4dv-ySseV1ygk7DX7wdKJw2cpp1dvxyFGvJyE5FEPtTZN4228wfRgnfaELw4db1IAvGwkzDmJxWJ1eQUkbP7rMVsYQ0cOVw-XJ6XemAjGZ4u0TpNPRGjjvV99EhMQio5XCz5iPc_KqEiyihXG4xvdyaeZgFuSrZXhD_pmnaKdJLC332H1NNiIU6xEPuucFUgIoewJicS4g" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent flex flex-col justify-end p-10 text-right">
                            <div className="flex items-center justify-end gap-2 text-white">
                                <span className="text-xl font-bold">خدمة مميزة معتمدة</span>
                                <BadgeCheck className="w-6 h-6 fill-white text-primary" />
                            </div>
                        </div>
                    </section>

                    <form className="space-y-10" onSubmit={(e) => { e.preventDefault(); setView('limousine-payment'); }}>
                        <div className="bg-surface-container-low p-10 rounded-[3.5rem] space-y-8 border border-outline-variant/10 shadow-sm relative">
                             <div className="absolute right-14 top-[5.5rem] bottom-14 w-0.5 border-r-2 border-dashed border-primary/20 z-0" />
                             
                             <div className="flex flex-row-reverse items-center gap-6 relative z-10">
                                <div className="w-16 h-16 rounded-3xl bg-secondary-container text-secondary flex items-center justify-center shadow-lg shadow-secondary/20 shrink-0">
                                    <Star className="w-8 h-8" />
                                </div>
                                <div className="flex-1 space-y-2 text-right">
                                    <label className="text-xs font-black text-outline uppercase tracking-widest block">موديل السنة المفضل</label>
                                    <input 
                                        className="w-full bg-white border-none rounded-2xl py-5 px-6 text-on-surface font-bold focus:ring-2 focus:ring-secondary transition-all shadow-sm text-right" 
                                        placeholder="مثلاً: ٢٠٢٤" 
                                        value={limoRideData.modelYear}
                                        onChange={e => setLimoRideData({...limoRideData, modelYear: e.target.value})}
                                    />
                                </div>
                             </div>

                             <div className="flex flex-row-reverse items-center gap-6 relative z-10">
                                <div className="w-16 h-16 rounded-3xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
                                    <MapPin className="w-8 h-8" />
                                </div>
                                <div className="flex-1 space-y-2 text-right">
                                    <label className="text-xs font-black text-outline uppercase tracking-widest block">العنوان التفصيلي للتحرك (اللي هتمشي منه بالظبط) *</label>
                                    <input 
                                        className="w-full bg-white border-none rounded-2xl py-5 px-6 text-on-surface font-bold focus:ring-2 focus:ring-secondary transition-all shadow-sm text-right" 
                                        placeholder="مثال: القاهرة، التجمع الخامس، شارع التسعين، عمارة ٢٤..." 
                                        value={limoRideData.pickup}
                                        onChange={e => setLimoRideData({...limoRideData, pickup: e.target.value})}
                                        required
                                    />
                                </div>
                             </div>

                             <div className="flex flex-row-reverse items-center gap-6 relative z-10">
                                <div className="w-16 h-16 rounded-3xl bg-secondary text-white flex items-center justify-center shadow-lg shadow-secondary/20 shrink-0">
                                    <Navigation className="w-8 h-8" />
                                </div>
                                <div className="flex-1 space-y-2 text-right">
                                    <label className="text-xs font-black text-outline uppercase tracking-widest block">العنوان التفصيلي للوصول (اللي هتروحله بالظبط) *</label>
                                    <input 
                                        className="w-full bg-white border-none rounded-2xl py-5 px-6 text-on-surface font-bold focus:ring-2 focus:ring-secondary transition-all shadow-sm text-right" 
                                        placeholder="مثال: الإسكندرية، سموحة، شارع فوزي معاذ، فندق هيلتون..." 
                                        value={limoRideData.destination}
                                        onChange={e => setLimoRideData({...limoRideData, destination: e.target.value})}
                                        required
                                    />
                                </div>
                             </div>
                             
                             <div className="bg-secondary/5 p-4 rounded-2xl border border-secondary/10 flex flex-col justify-center text-right text-xs text-secondary-container-variant font-bold mt-2 relative z-10">
                                 💡 رجاء إدخال العناوين بالكامل وبشكل مفصل (المحافظة، الحي، اسم الشارع، رقم العمارة أو الفندق) لضمان دقة وتسهيل خدمة التوصيل.
                             </div>
                        </div>

                         {/* Car Type Selector */}
                         <div className="bg-surface-container-low p-10 rounded-[3.5rem] space-y-6 border border-outline-variant/10 shadow-sm text-right">
                             <label className="text-xs font-black text-outline uppercase tracking-widest block mb-2">نوع وحجم السيارة المطلوبة *</label>
                             <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                 {(selectedProgram?.details?.carTypes && selectedProgram.details.carTypes.length > 0
                                     ? selectedProgram.details.carTypes
                                     : ["سيدان"]
                                 ).map((type: string) => {
                                     const isSelected = limoRideData.carType === type;
                                     return (
                                         <button
                                             type="button"
                                             key={type}
                                             onClick={() => {
                                                 setLimoRideData(prev => ({ 
                                                     ...prev, 
                                                     carType: type
                                                 }));
                                             }}
                                             className={`flex flex-col items-center justify-center p-6 rounded-3xl border-4 transition-all font-black text-lg gap-2 ${
                                                 isSelected 
                                                     ? "bg-primary/5 border-primary text-primary shadow-xl shadow-primary/5" 
                                                     : "bg-white border-transparent text-on-surface hover:bg-surface-container-high"
                                             }`}
                                         >
                                             <Car className="w-10 h-10" />
                                             <span>{type}</span>
                                             <span className="text-xs font-bold opacity-60">أقصى حمولة: {getCarTypeMaxCapacity(type)} ركاب</span>
                                         </button>
                                     );
                                 })}
                             </div>
                         </div>

                         {/* Passenger Count & Dynamic Name Inputs */}
                         <div className="bg-surface-container-low p-10 rounded-[3.5rem] space-y-8 border border-outline-variant/10 shadow-sm text-right font-headline">
                             <div className="flex flex-row-reverse items-center justify-between">
                                 <div className="space-y-1">
                                     <label className="text-xs font-black text-outline uppercase tracking-widest block">عدد الركاب للمشوار *</label>
                                     <p className="text-xs font-bold text-outline-variant">الحد الأقصى لهذه الفئة هو {getCarTypeMaxCapacity(limoRideData.carType || "سيدان")} ركاب</p>
                                 </div>
                                 <div className="flex items-center gap-6">
                                     <button 
                                         type="button"
                                         onClick={() => {
                                             const newCount = Math.max(1, (limoRideData.passengersCount || 1) - 1);
                                             const newNames = [...(limoRideData.passengerNames || [])].slice(0, newCount);
                                             setLimoRideData(prev => ({ 
                                                 ...prev, 
                                                 passengersCount: newCount,
                                                 passengerNames: newNames
                                             }));
                                         }} 
                                         className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm hover:scale-105 active:scale-90 transition-all border border-outline-variant/10 cursor-pointer"
                                     >
                                         <Minus className="w-6 h-6" />
                                     </button>
                                     <span className="text-4xl font-black text-on-surface w-6 text-center font-manrope">{limoRideData.passengersCount || 1}</span>
                                     <button 
                                         type="button"
                                         onClick={() => {
                                             const newCount = (limoRideData.passengersCount || 1) + 1;
                                             const newNames = [...(limoRideData.passengerNames || [])];
                                             while (newNames.length < newCount) {
                                                 newNames.push("");
                                             }
                                             setLimoRideData(prev => ({ 
                                                 ...prev, 
                                                 passengersCount: newCount,
                                                 passengerNames: newNames
                                             }));
                                         }} 
                                         className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all"
                                     >
                                         <Plus className="w-6 h-6" />
                                     </button>
                                 </div>
                             </div>

                             {/* Warning message if count exceeds maximum capacity */}
                             {(limoRideData.passengersCount || 1) > getCarTypeMaxCapacity(limoRideData.carType || "سيدان") && (
                                 <div className="bg-red-50 border border-red-200 p-6 rounded-3xl text-right text-sm text-red-600 font-black flex items-center gap-3 flex-row-reverse animate-pulse">
                                     <AlertCircle className="w-6 h-6 shrink-0" />
                                     <p>تنبيه: عدد الركاب ({limoRideData.passengersCount}) يتجاوز الحد الأقصى المسموح به لسيارة {limoRideData.carType} ({getCarTypeMaxCapacity(limoRideData.carType || "سيدان")} ركاب). يرجى تقليل العدد أو اختيار فئة سيارة أكبر لتتمكن من تأكيد طلبك.</p>
                                 </div>
                             )}

                             {/* Dynamic Passenger Inputs */}
                             <div className="space-y-6 pt-6 border-t border-outline-variant/10">
                                 <p className="text-xs font-black text-outline uppercase tracking-widest mb-4 font-headline">أسماء الركاب التفصيلية *</p>
                                 {Array.from({ length: limoRideData.passengersCount || 1 }).map((_, idx) => (
                                     <div key={idx} className="space-y-2 text-right">
                                         <label className="text-sm font-black text-on-surface flex items-center gap-2 flex-row-reverse">
                                             <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-black">{idx + 1}</div>
                                             الاسم بالكامل للراكب رقم {idx + 1} {idx === 0 ? "(العميل الأساسي)" : ""} *
                                         </label>
                                         <input
                                             type="text"
                                             required
                                             placeholder="الاسم الثلاثي أو الثنائي كما في بطاقة الهوية"
                                             className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right"
                                             value={limoRideData.passengerNames?.[idx] || ""}
                                             onChange={(e) => {
                                                 const newNames = [...(limoRideData.passengerNames || [])];
                                                 newNames[idx] = e.target.value;
                                                 setLimoRideData(prev => ({ ...prev, passengerNames: newNames }));
                                             }}
                                         />
                                     </div>
                                 ))}
                             </div>
                         </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-outline-variant/10 space-y-3 text-right">
                                <label className="text-xs font-bold text-outline-variant flex flex-row-reverse items-center gap-2">
                                    <Calendar className="w-4 h-4" /> يوم التحرك
                                </label>
                                <input 
                                    type="date" 
                                    className="w-full border-none p-0 text-xl font-black text-on-surface focus:ring-0 cursor-pointer text-right"
                                    value={limoRideData.date}
                                    onChange={e => setLimoRideData({...limoRideData, date: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-outline-variant/10 space-y-3 text-right">
                                <label className="text-xs font-bold text-outline-variant flex flex-row-reverse items-center gap-2">
                                    <Clock className="w-4 h-4" /> الساعة
                                </label>
                                <input 
                                    type="time" 
                                    className="w-full border-none p-0 text-xl font-black text-on-surface focus:ring-0 cursor-pointer text-right"
                                    value={limoRideData.time}
                                    onChange={e => setLimoRideData({...limoRideData, time: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <div className="bg-primary p-8 rounded-[3rem] text-white flex flex-row-reverse items-center justify-between shadow-2xl shadow-primary/20">
                            <div className="flex flex-row-reverse items-center gap-6">
                                <div className="w-24 h-20 relative bg-white/10 rounded-2xl p-2 flex items-center justify-center overflow-hidden">
                                     {selectedProgram?.imageUrl && <img src={selectedProgram.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-20" />}
                                     <Car className="w-12 h-12 text-white relative z-10" />
                                </div>
                                <div className="text-right">
                                    <h3 className="text-2xl font-black text-primary-fixed leading-tight">{selectedProgram?.nameAr || "تويوتا كورولا"}</h3>
                                    <p className="text-white/60 font-bold">{selectedProgram?.supplier}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-white/40 text-xs font-black uppercase tracking-widest mb-1">التكلفة التقريبية</p>
                                <p className="text-3xl font-black text-white font-manrope">{selectedProgram?.price || 1200} <span className="text-sm">ج.م</span></p>
                            </div>
                        </div>

                        <button 
                            type="submit"
                            disabled={(limoRideData.passengersCount || 1) > getCarTypeMaxCapacity(limoRideData.carType || "سيدان")}
                            className="w-full bg-gradient-to-r from-primary to-primary-container text-white py-6 rounded-[2rem] font-black text-2xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex flex-row-reverse items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
                        >
                            <span>
                                {(limoRideData.passengersCount || 1) > getCarTypeMaxCapacity(limoRideData.carType || "سيدان")
                                    ? "عفواً! عدد الركاب يتجاوز سعة حمولة السيارة"
                                    : "تأكيد البيانات"
                                }
                            </span>
                            <CheckCircle className="w-8 h-8" />
                        </button>
                    </form>
                </motion.div>
            )}

            {view === "limousine-payment" && (
                <motion.div key="limo-payment" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-12">
                     <header className="flex items-center gap-4 flex-row-reverse">
                        <button onClick={() => setView('limousine-booking')} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
                            <ArrowRight className="w-7 h-7 text-primary" />
                        </button>
                        <h1 className="text-2xl font-black text-primary font-headline">مراجعة ودفع</h1>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        <div className="lg:col-span-8 order-2 lg:order-1 space-y-12">
                            <section className="space-y-6">
                                <h2 className="text-xl font-black text-outline uppercase tracking-widest text-right">تفاصيل الرحلة</h2>
                                <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-outline-variant/10 relative overflow-hidden">
                                     <div className="absolute right-12 top-12 bottom-12 w-0.5 border-r border-dashed border-primary/20" />
                                     <div className="space-y-10 relative z-10">
                                        <div className="flex flex-row-reverse items-start gap-8">
                                            <div className="w-3 h-3 rounded-full bg-primary mt-2 ring-8 ring-primary/10" />
                                            <div className="text-right">
                                                <p className="text-xs font-black text-outline uppercase tracking-widest mb-1">من</p>
                                                <p className="text-2xl font-black text-on-surface">{limoRideData.pickup}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-row-reverse items-start gap-8">
                                            <div className="w-3 h-3 rounded-full bg-secondary mt-2 ring-8 ring-secondary/10" />
                                            <div className="text-right">
                                                <p className="text-xs font-black text-outline uppercase tracking-widest mb-1">إلى</p>
                                                <p className="text-2xl font-black text-on-surface">{limoRideData.destination}</p>
                                            </div>
                                        </div>
                                     </div>

                                     <div className="mt-12 pt-10 border-t border-outline-variant/10 flex flex-row-reverse items-center justify-between">
                                          <div className="flex flex-row-reverse items-center gap-4">
                                               <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                                    <Calendar className="w-6 h-6" />
                                               </div>
                                               <p className="text-xl font-black text-on-surface">{limoRideData.date} • {limoRideData.time}</p>
                                          </div>
                                          <div className="flex flex-row-reverse items-center gap-4">
                                               <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                                                    <Car className="w-6 h-6" />
                                               </div>
                                               <p className="text-xl font-black text-on-surface">{selectedProgram?.nameAr || "تويوتا كورولا"}</p>
                                          </div>
                                     </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <h2 className="text-xl font-black text-outline uppercase tracking-widest text-right">طريقة الدفع</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                     <div 
                                       onClick={() => setPaymentMethod('online')}
                                       className={`p-8 rounded-[2.5rem] border-2 flex flex-row-reverse items-center justify-between group cursor-pointer transition-all ${paymentMethod === 'online' ? 'bg-primary/5 border-primary shadow-xl shadow-primary/5' : 'bg-surface-container-low border-transparent hover:border-outline-variant/20'}`}
                                     >
                                          <div className="flex flex-row-reverse items-center gap-6">
                                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${paymentMethod === 'online' ? 'bg-white text-primary' : 'bg-white text-on-surface-variant'}`}>
                                                    <CreditCard className="w-8 h-8" />
                                               </div>
                                               <div className="text-right">
                                                    <p className={`text-xl font-black ${paymentMethod === 'online' ? 'text-primary' : 'text-on-surface'}`}>دفع إلكتروني / أونلاين</p>
                                                    <p className="text-sm font-bold text-outline-variant">فيزا - ماستر كارد - ميزة / أي كارت بنكي</p>
                                               </div>
                                          </div>
                                          <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center p-1 ${paymentMethod === 'online' ? 'border-primary' : 'border-outline-variant/30'}`}>
                                               {paymentMethod === 'online' && <div className="w-full h-full rounded-full bg-primary" />}
                                          </div>
                                     </div>
                                     <div 
                                       onClick={() => setPaymentMethod('valu')}
                                       className={`p-8 rounded-[2.5rem] border-2 flex flex-row-reverse items-center justify-between group cursor-pointer transition-all ${paymentMethod === 'valu' ? 'bg-[#00BCD4]/5 border-[#00BCD4] shadow-xl shadow-[#00BCD4]/5' : 'bg-surface-container-low border-transparent hover:border-outline-variant/20'}`}
                                     >
                                          <div className="flex flex-row-reverse items-center gap-6">
                                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm font-black italic tracking-tighter ${paymentMethod === 'valu' ? 'bg-white text-[#00BCD4]' : 'bg-white text-on-surface-variant'}`}>
                                                    <span className="text-lg">valU</span>
                                               </div>
                                               <div className="text-right">
                                                    <p className={`text-xl font-black ${paymentMethod === 'valu' ? 'text-[#00BCD4]' : 'text-on-surface'}`}>تقسيط valU</p>
                                                    <p className="text-sm font-bold text-outline-variant">قسط مشوارك بسهولة</p>
                                               </div>
                                          </div>
                                          <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center p-1 ${paymentMethod === 'valu' ? 'border-[#00BCD4]' : 'border-outline-variant/30'}`}>
                                               {paymentMethod === 'valu' && <div className="w-full h-full rounded-full bg-[#00BCD4]" />}
                                          </div>
                                     </div>
                                </div>
                            </section>
                        </div>

                        <div className="lg:col-span-4 order-1 lg:order-2">
                             <div className="sticky top-12 bg-white p-10 rounded-[3.5rem] shadow-2xl border border-outline-variant/10 space-y-10 text-right">
                                 <div>
                                    <p className="text-xs font-black text-outline uppercase tracking-widest mb-2">إجمالي الرحلة</p>
                                    <div className="flex flex-row-reverse items-baseline gap-2">
                                        <p className="text-6xl font-black text-primary font-manrope">{selectedProgram?.price || 950}</p>
                                        <p className="text-xl font-bold text-outline-variant">ج.م</p>
                                    </div>
                                    <div className="text-sm font-bold text-secondary mt-4 flex items-center justify-end gap-2">
                                         السعر شامل السواق والوقود <BadgeCheck className="w-5 h-5 fill-secondary text-white" />
                                    </div>
                                 </div>

                                 <div className="space-y-4">
                                      <div className="flex flex-row-reverse justify-between items-center text-lg font-bold">
                                           <span className="text-on-surface-variant">تكلفة المشوار</span>
                                           <span>{selectedProgram?.price || 950} ج.م</span>
                                      </div>
                                 </div>

                                 <button 
                                      onClick={handleConfirmLimoBooking} 
                                      disabled={isSubmitting}
                                      className="w-full bg-primary text-white py-6 rounded-3xl font-black text-2xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all font-headline disabled:opacity-50 disabled:cursor-not-allowed"
                                 >
                                      {isSubmitting ? "جاري الحجز..." : "أكد واحجز الآن"}
                                 </button>
                             </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {view === "agency-profile" && selectedAgency && (
                <motion.div key="agency" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
                     <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-xl flex flex-row-reverse justify-between items-center px-6 h-20 border-b border-outline-variant/10 lg:pr-24">
                        <div className="flex flex-row-reverse items-center gap-4">
                            <button onClick={() => setView('catalog')} className="p-2 hover:bg-surface-container-low rounded-full transition-all text-primary">
                                <ArrowRight className="w-7 h-7" />
                            </button>
                            <h1 className="text-xl font-black text-on-surface font-headline uppercase tracking-widest">{selectedAgency.nameEn}</h1>
                        </div>
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary-container">
                             <img src={selectedAgency.logo} className="w-full h-full object-cover" />
                        </div>
                    </header>

                    <div className="pt-12 -mx-6 md:-mx-12">
                        <section className="relative h-[400px] w-full overflow-hidden shadow-2xl">
                            <img src={selectedAgency.image} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-on-surface via-on-surface/20 to-transparent" />
                            <div className="absolute bottom-12 right-12 text-white text-right">
                                <div className="flex flex-row-reverse items-center gap-4 mb-4">
                                     <div className="w-24 h-24 rounded-3xl border-4 border-white overflow-hidden bg-white shadow-2xl">
                                          <img src={selectedAgency.logo} className="w-full h-full object-cover" />
                                     </div>
                                     <div className="bg-primary px-4 py-1.5 rounded-full text-xs font-black flex flex-row-reverse items-center gap-2">
                                          <BadgeCheck className="w-4 h-4" /> موثق في بوتو
                                     </div>
                                </div>
                                <h1 className="text-5xl font-black font-headline mb-2">{selectedAgency.nameAr}</h1>
                                <div className="flex flex-row-reverse items-center gap-2 text-primary-fixed font-bold text-lg">
                                    <MapPin className="w-5 h-5 text-secondary" /> {selectedAgency.location}
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                         <div className="lg:col-span-2 order-2 lg:order-1 space-y-12">
                              <section className="p-10 bg-white border border-outline-variant/10 rounded-[3rem] shadow-sm space-y-6 relative overflow-hidden text-right">
                                   <div className="absolute top-0 left-0 opacity-5">
                                        <History className="w-64 h-64" />
                                   </div>
                                   <h3 className="text-2xl font-black text-primary flex items-center justify-end gap-3">
                                        عن الشركة <div className="w-10 h-1 bg-secondary rounded-full" />
                                   </h3>
                                   <p className="text-xl text-on-surface-variant font-medium leading-relaxed relative z-10">{selectedAgency.description}</p>
                              </section>

                              <section className="space-y-8">
                                   <div className="flex flex-row-reverse items-end justify-between border-b-2 border-outline-variant/5 pb-6">
                                        <div className="flex flex-row-reverse gap-10">
                                             <button className="text-2xl font-black text-primary border-b-4 border-primary pb-6 relative">
                                                  برامجنا
                                                  <div className="absolute -top-1 -right-4 w-3 h-3 bg-secondary rounded-full" />
                                             </button>
                                             <button className="text-2xl font-black text-outline-variant hover:text-on-surface pb-6 transition-colors">آراء المسافرين</button>
                                        </div>
                                   </div>

                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {programs.filter(p => p.supplierId === selectedAgency.id).map(p => (
                                            <ProgramCard key={p.id} program={p} delay={0} onClick={() => { setSelectedProgram(p); setView('item-detail'); }} />
                                        ))}
                                   </div>
                              </section>
                         </div>

                         <div className="space-y-8 order-1 lg:order-2">
                              <section className="grid grid-cols-1 gap-4">
                                   <div className="bg-surface-container-low p-8 rounded-[2.5rem] text-center space-y-1">
                                        <p className="text-6xl font-black text-primary font-manrope">{selectedAgency.experience}</p>
                                        <p className="text-xs font-black text-outline uppercase tracking-widest">سنين خبرة</p>
                                   </div>
                                   <div className="bg-surface-container-low p-8 rounded-[2.5rem] text-center space-y-1">
                                        <div className="flex items-center justify-center gap-2">
                                            <p className="text-6xl font-black text-primary font-manrope">{selectedAgency.rating}</p>
                                            <Star className="w-10 h-10 text-secondary fill-secondary" />
                                        </div>
                                        <p className="text-xs font-black text-outline uppercase tracking-widest">تقييم العملاء</p>
                                   </div>
                              </section>

                              <section className="p-8 bg-on-surface rounded-[3rem] space-y-6">
                                   <h4 className="text-white text-xl font-bold text-center">تواصل مع الشركة</h4>
                                   <div className="grid grid-cols-1 gap-4">
                                        <button className="w-full h-16 bg-[#25D366] text-white rounded-2xl font-black text-lg flex flex-row-reverse items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-green-500/10">
                                              واتساب <Phone className="w-6 h-6 fill-current" />
                                        </button>
                                        <button className="w-full h-16 bg-white text-on-surface rounded-2xl font-black text-lg flex flex-row-reverse items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-white/5">
                                              اتصال مباشر <Phone className="w-6 h-6 rotate-12" />
                                        </button>
                                   </div>
                              </section>
                         </div>
                    </div>
                </motion.div>
            )}

            {view === "domestic-programs" && (
                <motion.div key="domestic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
                     <header className="fixed top-0 left-0 w-full z-50 bg-primary flex flex-row-reverse justify-between items-center px-6 h-20 shadow-xl lg:pr-24">
                         <div className="flex flex-row-reverse items-center gap-4">
                             <button onClick={() => setView('catalog')} className="p-2 hover:bg-white/10 rounded-full transition-all text-white">
                                 <ArrowRight className="w-7 h-7" />
                             </button>
                             <div className="flex flex-row-reverse items-center gap-3">
                                  <img src={APP_LOGO} alt="Logo" className="w-10 h-10 rounded-xl bg-white shadow-lg object-cover" />
                                  <h1 className="text-2xl font-black text-white font-headline text-right">نيل بلس تريبس</h1>
                             </div>
                         </div>
                         <div className="flex items-center gap-4">
                              <Search className="w-7 h-7 text-white cursor-pointer" />
                              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/50">
                                   <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDawz6rIrbQ7fPKt_JcogrqAJwwZEGG_5P49b09uNa3fFwAd9_zQLUds4w8eKRRgOHRFn58dp7WBrmA4AMKqu7qeRHFKqZl2uV9uxkp2d-g7CaENRcbnT5Zot0FeLjQi0RMuK_ZvRSlpykDa0q_3C9I6joo5wr_FEv5rH5jr0dDgQ4sjvE9N4v074c15lorcyL_waV-LcA5Nt4bwVvls68zMnrYilIjk40jDRwT-L8XqHYsl7CS8X1zj2vtulSF1Jz5e19y_xeLdoY" className="w-full h-full object-cover" />
                              </div>
                         </div>
                     </header>

                     <section className="pt-24 pb-4 text-right">
                         <h2 className="text-5xl font-black text-on-surface mb-2 leading-tight font-headline">لفّ في مصر يا بطل</h2>
                         <p className="text-2xl text-on-surface-variant font-bold opacity-80 font-headline">اكتشف أحلى حتت في بلدك بأسعار مفيش زيها.</p>
                     </section>

                     {/* Market Pulse Banner */}
                     <div className="flex flex-row-reverse items-center justify-between bg-gradient-to-l from-primary to-[#00ACC1] p-8 rounded-[2.5rem] shadow-2xl shadow-primary/20 text-white relative overflow-hidden group">
                          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -mr-12 -mt-12 group-hover:scale-110 transition-transform duration-700" />
                          <div className="flex flex-row-reverse items-center gap-6 z-10">
                               <div className="bg-white/20 p-4 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
                                    <Sparkles className="w-8 h-8 text-white fill-current" />
                               </div>
                               <div className="text-right">
                                    <p className="text-[10px] text-white/80 font-black uppercase tracking-[3px] mb-1">سوق السياحة دلوقتي</p>
                                    <h3 className="font-extrabold text-2xl leading-tight font-headline">متوسط سعر الرحلة في مصر</h3>
                               </div>
                          </div>
                          <div className="flex flex-col items-start z-10">
                               <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-black font-manrope">5,500</span>
                                    <span className="text-sm font-bold opacity-80 uppercase">EGP</span>
                               </div>
                               <p className="text-[10px] bg-white/20 px-3 py-1 rounded-full mt-2 font-black uppercase tracking-widest">تحديث اليوم</p>
                          </div>
                     </div>

                     <div className="flex flex-row-reverse gap-4 overflow-x-auto no-scrollbar pb-6 sticky top-20 bg-surface/80 backdrop-blur-xl z-20 -mx-6 px-6 py-4">
                         {["كل الرحلات", "شواطئ", "تاريخ وأثار", "مغامرة وجبل"].map((cat, i) => (
                              <button key={cat} className={`shrink-0 px-10 py-4 font-headline rounded-2xl font-black text-sm transition-all shadow-sm ${i === 0 ? 'bg-primary text-white shadow-primary/20' : 'bg-white border border-outline-variant/10 text-on-surface hover:bg-surface-container-low'}`}>
                                 {cat}
                              </button>
                         ))}
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                         {programs.filter(p => p.category === 'سياحة داخلية').map(p => (
                             <article key={p.id} className="group flex flex-col bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-outline-variant/5 transition-all hover:-translate-y-2 hover:shadow-2xl">
                                  <div className="relative h-64 overflow-hidden">
                                       <img src={p.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={p.nameAr} />
                                       <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-on-surface text-xs font-black flex items-center gap-2 shadow-sm">
                                            <Star className="w-4 h-4 text-secondary fill-secondary" />
                                            {p.rating || 4.9}
                                       </div>
                                       <div className="absolute bottom-6 right-6">
                                            <span className="bg-primary/95 backdrop-blur-md text-white px-5 py-2 rounded-xl text-xs font-black shadow-lg">مميزة</span>
                                       </div>
                                  </div>
                                  <div className="p-8 space-y-6">
                                       <div className="text-right">
                                            <h3 className="text-3xl font-black text-on-surface mb-2 font-headline">{p.nameAr}</h3>
                                            <div className="flex items-center justify-end gap-2 text-on-surface-variant font-bold text-sm opacity-60">
                                                 <span>{p.days} أيام / {p.nights} ليالي</span>
                                                 <Calendar className="w-4 h-4" />
                                            </div>
                                       </div>
                                       <div className="bg-primary-container/30 rounded-2xl p-6 flex flex-row-reverse justify-between items-center bg-surface-container-low border border-primary/5">
                                            <div className="text-right">
                                                 <p className="text-[10px] text-primary font-black uppercase tracking-widest mb-1">بتبدأ من</p>
                                                 <div className="flex flex-row-reverse items-baseline gap-1">
                                                      <span className="text-3xl font-black text-primary font-manrope">{p.price.toLocaleString()}</span>
                                                      <span className="text-xs font-bold text-primary opacity-50">EGP</span>
                                                 </div>
                                            </div>
                                            <p className="text-[11px] text-on-surface-variant/70 font-bold leading-tight text-right opacity-60">للفرد في<br/>غرفة زوجية</p>
                                       </div>
                                       <div className="flex flex-row-reverse items-center justify-between pt-2">
                                            <div className="flex flex-row-reverse items-center gap-2">
                                                 <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center border border-outline-variant/10 text-primary">
                                                      <Bus className="w-5 h-5" />
                                                 </div>
                                                 <span className="text-sm font-black text-on-surface-variant opacity-80">{p.supplier || "بوتو ترافيل"}</span>
                                            </div>
                                            <button 
                                                onClick={() => { setSelectedProgram(p); setView('item-detail'); }}
                                                className="bg-primary text-white px-8 py-3.5 rounded-2xl text-sm font-black active:scale-95 transition-all shadow-xl shadow-primary/20 hover:scale-[1.02]"
                                            >
                                                احجز دلوقتي
                                            </button>
                                       </div>
                                  </div>
                             </article>
                         ))}
                     </div>
                </motion.div>
            )}

            {view === "booking-selection" && selectedProgram && (
                <motion.div key="booking-sel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                     <header className="flex flex-row-reverse items-center justify-between pb-8">
                        <div className="flex flex-row-reverse items-center gap-4">
                             <button onClick={() => setView('item-detail')} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
                                  <ArrowRight className="w-7 h-7 text-primary" />
                             </button>
                             <h1 className="text-2xl font-black text-on-surface font-headline">حدد عدد المسافرين بالرحلة</h1>
                        </div>
                        <MoreVertical className="text-primary w-6 h-6" />
                    </header>

                    <div className="flex flex-col items-center gap-3">
                         <span className="bg-primary/10 text-primary px-6 py-2 rounded-full text-sm font-black tracking-widest uppercase mb-2">الخطوة ١ من ٤</span>
                         <div className="flex gap-2 w-full max-w-[300px] flex-row-reverse">
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                         </div>
                    </div>

                    <section className="bg-white rounded-[3rem] p-6 flex flex-col md:flex-row-reverse gap-8 shadow-sm border border-outline-variant/10 relative overflow-hidden group">
                         <div className="absolute -inset-4 bg-primary/2 duration-500 group-hover:bg-primary/5 transition-all blur-3xl pointer-events-none" />
                         <div className="w-full md:w-1/3 aspect-[4/3] rounded-[2rem] overflow-hidden shadow-lg relative z-10">
                              <img src={selectedProgram.imageUrl || (selectedProgram.category === 'عمرة' ? "https://images.unsplash.com/photo-1564767609342-620cb19b2357?auto=format&fit=crop&q=80&w=400" : "https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&q=80&w=400")} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                         </div>
                         <div className="flex-1 space-y-4 flex flex-col justify-center relative z-10 text-right">
                              <div className="flex items-center justify-end gap-2 text-primary">
                                   <span className="text-sm font-black uppercase tracking-[3px] font-headline">{selectedProgram.destination || "مصر"}</span>
                                   <MapPin className="w-5 h-5 fill-primary/20" />
                              </div>
                              <h2 className="text-4xl font-black text-on-surface leading-tight tracking-tight font-headline">{selectedProgram.nameAr}</h2>
                              <div className="flex items-center justify-end gap-3">
                                   <span className="text-on-surface-variant font-bold">/ للفرد</span>
                                   <p className="text-primary font-black text-2xl font-manrope">{selectedProgram.price.toLocaleString()} <span className="text-sm opacity-50">EGP</span></p>
                              </div>
                         </div>
                    </section>

                    <section className="hidden">
                         <div className="flex items-center flex-row-reverse justify-between">
                              <h3 className="text-2xl font-black text-on-surface text-right font-headline">التواريخ المتاحة</h3>
                              <Calendar className="text-primary/20 w-8 h-8" />
                         </div>
                         <div className="grid grid-cols-1 gap-4">
                              {["١٥ نوفمبر ٢٠٢٤", "٢٢ نوفمبر ٢٠٢٤", "٢٩ نوفمبر ٢٠٢٤"].map(date => (
                                  <label key={date} className={`relative flex flex-row-reverse items-center p-8 rounded-[2.5rem] transition-all cursor-pointer border-4 group ${bookingSelection.date === date ? 'bg-white border-primary shadow-2xl shadow-primary/10' : 'bg-surface-container-low border-transparent hover:border-outline-variant/20'}`}>
                                       <input type="radio" value={date} checked={bookingSelection.date === date} onChange={e => setBookingSelection({...bookingSelection, date: e.target.value})} className="hidden" />
                                       <div className="flex-1 text-right">
                                            <p className="text-2xl font-black text-on-surface mb-1 font-headline">{date}</p>
                                            <p className="text-lg font-bold text-on-surface-variant opacity-70">الجمعة - ٤ أيام / ٣ ليالي</p>
                                       </div>
                                       <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all ${bookingSelection.date === date ? 'border-primary bg-primary' : 'border-outline-variant/30 group-hover:border-outline-variant/50'}`}>
                                            <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                                       </div>
                                  </label>
                              ))}
                         </div>
                    </section>

                    <section className="space-y-6">
                         <h3 className="text-2xl font-black text-on-surface text-right font-headline">عدد المسافرين</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="p-8 bg-surface-container-high rounded-[2.5rem] flex flex-row-reverse items-center justify-between shadow-sm border border-outline-variant/5">
                                   <div className="space-y-1 text-right">
                                        <p className="text-xl font-black text-on-surface">كبار</p>
                                        <p className="text-sm font-bold text-on-surface-variant opacity-60 font-headline">١٢ سنة وأكثر</p>
                                   </div>
                                   <div className="flex items-center gap-6">
                                        <button onClick={() => setBookingSelection({...bookingSelection, adults: Math.max(1, bookingSelection.adults - 1)})} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm hover:scale-105 active:scale-90 transition-all border border-outline-variant/10 cursor-pointer">
                                             <Minus className="w-6 h-6" />
                                        </button>
                                        <span className="text-4xl font-black text-on-surface w-6 text-center font-manrope">{bookingSelection.adults}</span>
                                        <button onClick={() => setBookingSelection({...bookingSelection, adults: bookingSelection.adults + 1})} className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all">
                                             <Plus className="w-6 h-6" />
                                        </button>
                                   </div>
                              </div>
                              <div className="p-8 bg-surface-container-high rounded-[2.5rem] flex flex-row-reverse items-center justify-between shadow-sm border border-outline-variant/5">
                                   <div className="space-y-1 text-right">
                                        <p className="text-xl font-black text-on-surface">أطفال</p>
                                        <p className="text-sm font-bold text-on-surface-variant opacity-60 font-headline">من ٢ لـ ١١ سنة</p>
                                   </div>
                                   <div className="flex items-center gap-6">
                                        <button onClick={() => setBookingSelection({...bookingSelection, kids: Math.max(0, bookingSelection.kids - 1)})} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm hover:scale-105 active:scale-90 transition-all border border-outline-variant/10 cursor-pointer">
                                             <Minus className="w-6 h-6" />
                                        </button>
                                        <span className="text-4xl font-black text-on-surface w-6 text-center font-manrope">{bookingSelection.kids}</span>
                                        <button onClick={() => setBookingSelection({...bookingSelection, kids: bookingSelection.kids + 1})} className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 hover:scale-110 active:scale-95 transition-all">
                                             <Plus className="w-6 h-6" />
                                        </button>
                                   </div>
                              </div>
                         </div>
                    </section>

                    <footer className="fixed bottom-0 left-0 w-full p-8 z-50">
                         <div className="max-w-2xl mx-auto bg-white/80 backdrop-blur-3xl rounded-[3rem] border border-white/60 p-6 flex flex-row-reverse items-center justify-between shadow-[0_32px_100px_rgba(0,0,0,0.1)]">
                              <div className="text-right px-6">
                                   <p className="text-xs font-black text-outline uppercase tracking-widest mb-1">المجموع التقريبي</p>
                                   <p className="text-3xl font-black text-primary font-manrope">{totalBookingPrice.toLocaleString()} <span className="text-sm">ج.م</span></p>
                              </div>
                              <button 
                                onClick={() => setView('traveler-info')}
                                className="bg-secondary text-white px-10 py-5 rounded-[1.5rem] font-black text-xl shadow-xl shadow-secondary/20 active:scale-95 transition-all hover:scale-[1.02] flex items-center gap-3"
                              >
                                   <span>الخطوة التالية</span>
                                   <ChevronLeft className="w-6 h-6" />
                              </button>
                         </div>
                    </footer>
                </motion.div>
            )}

            {view === "traveler-info" && selectedProgram && (
                <motion.div key="traveler-info" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12 pb-32">
                     <header className="flex flex-row-reverse items-center justify-between pb-8">
                        <div className="flex flex-row-reverse items-center gap-4">
                             <button onClick={() => setView('booking-selection')} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
                                  <ArrowRight className="w-7 h-7 text-primary" />
                             </button>
                             <h1 className="text-2xl font-black text-on-surface font-headline">بيانات المسافرين</h1>
                        </div>
                    </header>

                    <div className="flex flex-col items-center gap-3">
                         <span className="bg-primary/10 text-primary px-6 py-2 rounded-full text-sm font-black tracking-widest uppercase mb-2">الخطوة ٢ من ٤</span>
                         <div className="flex gap-2 w-full max-w-[300px] flex-row-reverse">
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                         </div>
                    </div>

                    <div className="space-y-10">
                        {Array.from({ length: bookingSelection.adults }).map((_, i) => (
                             <section key={`adult-${i}`} className="space-y-6">
                                <div className="flex items-center gap-4 flex-row-reverse">
                                    <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-black">{i + 1}</div>
                                    <h3 className="text-xl font-black text-on-surface">المسافر {i + 1} (بالغ)</h3>
                                </div>
                                <div className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-6 border border-outline-variant/10">
                                     <div className="grid grid-cols-2 gap-4">
                                          <div className="space-y-2 text-right">
                                               <label className="text-xs font-black text-outline uppercase tracking-widest">النوع</label>
                                               <select 
                                                 value={travelerGenders[i] || "ذكر"}
                                                 onChange={(e) => {
                                                     const newGenders = [...travelerGenders];
                                                     newGenders[i] = e.target.value;
                                                     setTravelerGenders(newGenders);
                                                 }}
                                                 className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right"
                                               >
                                                    <option value="ذكر">ذكر</option>
                                                    <option value="أنثى">أنثى</option>
                                               </select>
                                          </div>
                                          <div className="space-y-2 text-right">
                                               <label className="text-xs font-black text-outline uppercase tracking-widest">الفئة</label>
                                               <div className="w-full bg-white/50 border-none rounded-2xl py-5 px-6 font-bold text-outline shadow-sm text-right">بالغ</div>
                                          </div>
                                     </div>
                                     <div className="space-y-2 text-right">
                                          <label className="text-xs font-black text-outline uppercase tracking-widest">الاسم بالكامل</label>
                                          <input 
                                            value={travelerNames[i] || ""}
                                            onChange={(e) => {
                                                const newNames = [...travelerNames];
                                                newNames[i] = e.target.value;
                                                setTravelerNames(newNames);
                                            }}
                                            className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                            placeholder="زي ما هو مكتوب في البطاقة" 
                                          />
                                     </div>

                                     {selectedProgram.category === "عمرة" && (
                                          <div className="grid grid-cols-2 gap-4">
                                               <div className="space-y-2 text-right">
                                                    <label className="text-xs font-black text-outline uppercase tracking-widest">تاريخ انتهاء الجواز</label>
                                                    <input 
                                                      type="date"
                                                      value={travelerPassportExpiries[i] || ""}
                                                      onChange={(e) => {
                                                          const newExpiries = [...travelerPassportExpiries];
                                                          newExpiries[i] = e.target.value;
                                                          setTravelerPassportExpiries(newExpiries);
                                                      }}
                                                      className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                                    />
                                               </div>
                                               <div className="space-y-2 text-right">
                                                    <label className="text-xs font-black text-outline uppercase tracking-widest">رقم جواز السفر</label>
                                                    <input 
                                                      value={travelerPassports[i] || ""}
                                                      onChange={(e) => {
                                                          const newPassports = [...travelerPassports];
                                                          newPassports[i] = e.target.value;
                                                          setTravelerPassports(newPassports);
                                                      }}
                                                      className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                                      placeholder="مثال: A12345678" 
                                                    />
                                               </div>
                                          </div>
                                     )}
                                </div>
                             </section>
                        ))}

                        {Array.from({ length: bookingSelection.kids }).map((_, i) => (
                             <section key={`kid-${i}`} className="space-y-6">
                                <div className="flex items-center gap-4 flex-row-reverse">
                                    <div className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center font-black">{bookingSelection.adults + i + 1}</div>
                                    <h3 className="text-xl font-black text-on-surface">المسافر {bookingSelection.adults + i + 1} (طفل)</h3>
                                </div>
                                <div className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-6 border border-outline-variant/10">
                                     <div className="grid grid-cols-2 gap-4">
                                          <div className="space-y-2 text-right">
                                               <label className="text-xs font-black text-outline uppercase tracking-widest">النوع</label>
                                               <select 
                                                 value={travelerGenders[bookingSelection.adults + i] || "ذكر"}
                                                 onChange={(e) => {
                                                     const newGenders = [...travelerGenders];
                                                     newGenders[bookingSelection.adults + i] = e.target.value;
                                                     setTravelerGenders(newGenders);
                                                 }}
                                                 className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right"
                                               >
                                                    <option value="ذكر">ذكر</option>
                                                    <option value="أنثى">أنثى</option>
                                               </select>
                                          </div>
                                          <div className="space-y-2 text-right">
                                               <label className="text-xs font-black text-outline uppercase tracking-widest">الفئة</label>
                                               <div className="w-full bg-white/50 border-none rounded-2xl py-5 px-6 font-bold text-outline shadow-sm text-right">طفل</div>
                                          </div>
                                     </div>
                                     <div className="space-y-2 text-right">
                                          <label className="text-xs font-black text-outline uppercase tracking-widest">الاسم بالكامل</label>
                                          <input 
                                            value={travelerNames[bookingSelection.adults + i] || ""}
                                            onChange={(e) => {
                                                const newNames = [...travelerNames];
                                                newNames[bookingSelection.adults + i] = e.target.value;
                                                setTravelerNames(newNames);
                                            }}
                                            className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                            placeholder="الاسم هنا..." 
                                          />
                                     </div>

                                     {selectedProgram.category === "عمرة" && (
                                          <div className="grid grid-cols-2 gap-4">
                                               <div className="space-y-2 text-right">
                                                    <label className="text-xs font-black text-outline uppercase tracking-widest">تاريخ انتهاء الجواز</label>
                                                    <input 
                                                      type="date"
                                                      value={travelerPassportExpiries[bookingSelection.adults + i] || ""}
                                                      onChange={(e) => {
                                                          const newExpiries = [...travelerPassportExpiries];
                                                          newExpiries[bookingSelection.adults + i] = e.target.value;
                                                          setTravelerPassportExpiries(newExpiries);
                                                      }}
                                                      className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                                    />
                                               </div>
                                               <div className="space-y-2 text-right">
                                                    <label className="text-xs font-black text-outline uppercase tracking-widest">رقم جواز السفر</label>
                                                    <input 
                                                      value={travelerPassports[bookingSelection.adults + i] || ""}
                                                      onChange={(e) => {
                                                          const newPassports = [...travelerPassports];
                                                          newPassports[bookingSelection.adults + i] = e.target.value;
                                                          setTravelerPassports(newPassports);
                                                      }}
                                                      className="w-full bg-white border-none rounded-2xl py-5 px-6 font-bold text-on-surface shadow-sm focus:ring-2 focus:ring-primary transition-all text-right" 
                                                      placeholder="مثال: A12345678" 
                                                    />
                                               </div>
                                          </div>
                                     )}
                                </div>
                             </section>
                        ))}
                    </div>

                    <footer className="fixed bottom-0 left-0 w-full p-8 z-50">
                         <div className="max-w-2xl mx-auto bg-white/80 backdrop-blur-3xl rounded-[3rem] border border-white/60 p-6 flex flex-row-reverse items-center justify-between shadow-[0_32px_100px_rgba(0,0,0,0.1)]">
                              <div className="text-right px-6">
                                   <p className="text-xs font-black text-outline uppercase tracking-widest mb-1">المجموع</p>
                                   <p className="text-3xl font-black text-primary font-manrope">{totalBookingPrice.toLocaleString()} <span className="text-sm">ج.م</span></p>
                              </div>
                              <button 
                                onClick={() => setView('payment-method')}
                                className="bg-secondary text-white px-10 py-5 rounded-[1.5rem] font-black text-xl shadow-xl shadow-secondary/20 active:scale-95 transition-all flex items-center gap-3"
                              >
                                   <span>الاستمرار للدفع</span>
                                   <ChevronLeft className="w-6 h-6" />
                              </button>
                         </div>
                    </footer>
                </motion.div>
            )}

            {view === "payment-method" && selectedProgram && (
                <motion.div key="payment" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-12 pb-32">
                     <header className="flex flex-row-reverse items-center justify-between pb-8">
                        <div className="flex flex-row-reverse items-center gap-4">
                             <button onClick={() => setView('traveler-info')} className="p-2 hover:bg-surface-container-low rounded-xl transition-all">
                                  <ArrowRight className="w-7 h-7 text-primary" />
                             </button>
                             <h1 className="text-2xl font-black text-on-surface font-headline">راجع وادفع</h1>
                        </div>
                    </header>

                    <div className="flex flex-col items-center gap-3">
                         <span className="bg-primary/10 text-primary px-6 py-2 rounded-full text-sm font-black tracking-widest uppercase mb-2">الخطوة ٣ من ٤</span>
                         <div className="flex gap-2 w-full max-w-[300px] flex-row-reverse">
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-primary" />
                              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
                         </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
                        <div className="lg:col-span-3 space-y-10">
                            <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-outline-variant/10 relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-24 h-24 bg-primary/5 rounded-br-[4rem] flex items-center justify-center p-4">
                                     <Sparkles className="text-primary w-10 h-10" />
                                </div>
                                <div className="flex flex-col md:flex-row-reverse gap-8 items-center text-right">
                                     <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-xl border-4 border-white">
                                          <img src={selectedProgram.imageUrl || "https://images.unsplash.com/photo-1539768942893-daf53e448371"} className="w-full h-full object-cover" />
                                     </div>
                                     <div className="space-y-2">
                                          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">رحلة مميزة</span>
                                          <h3 className="text-2xl font-black text-on-surface">{selectedProgram.nameAr}</h3>
                                          <p className="text-on-surface-variant font-bold">بواسطة: {selectedProgram.supplier}</p>
                                          <div className="flex flex-row-reverse items-center justify-end gap-6 text-sm text-outline-variant font-bold pt-4">
                                               <div className="flex items-center gap-2">
                                                     <span>{bookingSelection.date}</span> <Calendar className="w-4 h-4" />
                                               </div>
                                               <div className="flex items-center gap-2">
                                                     <span>{selectedProgram.rating || 4.9}</span> <Star className="w-4 h-4 fill-secondary text-secondary" />
                                               </div>
                                          </div>
                                     </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <h4 className="text-xl font-black text-on-surface text-right pr-4">طريقة الدفع</h4>
                                <div className="space-y-4">
                                     <div 
                                       onClick={() => setPaymentMethod('online')}
                                       className={`bg-white p-6 rounded-[2.5rem] border-4 flex flex-row-reverse items-center justify-between transition-all cursor-pointer ${paymentMethod === 'online' ? 'border-primary shadow-2xl shadow-primary/10' : 'border-transparent bg-surface-container-low opacity-60'}`}
                                     >
                                          <div className="flex flex-row-reverse items-center gap-6">
                                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${paymentMethod === 'online' ? 'bg-primary/5 text-primary' : 'bg-white text-outline-variant'}`}>
                                                    <CreditCard className="w-8 h-8" />
                                               </div>
                                               <div className="text-right">
                                                    <p className="text-xl font-black text-on-surface font-headline">دفع إلكتروني / أونلاين</p>
                                                    <p className="text-xs font-bold text-outline-variant">فيزا - ماستر كارد - ميزة / أي كارت بنكي</p>
                                               </div>
                                          </div>
                                          <div className={`w-7 h-7 rounded-full border-4 flex items-center justify-center ${paymentMethod === 'online' ? 'border-primary' : 'border-outline-variant/30'}`}>
                                               {paymentMethod === 'online' && <div className="w-3 h-3 bg-primary rounded-full" />}
                                          </div>
                                     </div>
 
                                     <div 
                                       onClick={() => setPaymentMethod('valu')}
                                       className={`bg-white p-6 rounded-[2.5rem] border-4 flex flex-row-reverse items-center justify-between transition-all cursor-pointer ${paymentMethod === 'valu' ? 'border-[#00BCD4] shadow-2xl shadow-[#00BCD4]/10' : 'border-transparent bg-surface-container-low opacity-60'}`}
                                     >
                                          <div className="flex flex-row-reverse items-center gap-6">
                                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black italic tracking-tighter ${paymentMethod === 'valu' ? 'bg-[#00BCD4]/10 text-[#00BCD4]' : 'bg-white text-outline-variant'}`}>
                                                    <span className="text-lg">valU</span>
                                               </div>
                                               <div className="text-right">
                                                    <p className="text-xl font-black text-on-surface">تقسيط valU</p>
                                                    <p className="text-xs font-bold text-outline-variant">قسط مشترياتك لحد ٦٠ شهر</p>
                                               </div>
                                          </div>
                                          <div className={`w-7 h-7 rounded-full border-4 flex items-center justify-center ${paymentMethod === 'valu' ? 'border-[#00BCD4]' : 'border-outline-variant/30'}`}>
                                               {paymentMethod === 'valu' && <div className="w-3 h-3 bg-[#00BCD4] rounded-full" />}
                                          </div>
                                     </div>

                                     <AnimatePresence>
                                          {paymentMethod === 'valu' && (
                                               <motion.div 
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="overflow-hidden"
                                               >
                                                    <div className="bg-[#00BCD4]/5 border-2 border-[#00BCD4]/20 p-8 rounded-[2.5rem] space-y-6 mt-4">
                                                         <div className="flex items-center justify-between flex-row-reverse">
                                                              <h5 className="font-black text-[#00BCD4]">خطة التقسيط المتاحة</h5>
                                                              <span className="text-xs font-bold bg-[#00BCD4] text-white px-3 py-1 rounded-full">عرض سريع</span>
                                                         </div>
                                                         <div className="grid grid-cols-4 gap-4">
                                                              {[3, 6, 9, 12].map((months) => (
                                                                   <div key={months} className="bg-white p-4 rounded-2xl text-center border border-[#00BCD4]/10 shadow-sm">
                                                                        <p className="text-[10px] font-black text-outline uppercase tracking-wider mb-1">{months} شهر</p>
                                                                        <p className="text-lg font-black text-on-surface">
                                                                             {Math.round(totalBookingPrice / months)}
                                                                        </p>
                                                                        <p className="text-[10px] font-bold text-outline-variant">ج.م / شهر</p>
                                                                   </div>
                                                              ))}
                                                         </div>
                                                         <div className="flex items-center gap-2 p-4 bg-white/50 rounded-xl border border-[#00BCD4]/5 text-[10px] font-bold text-on-surface-variant flex-row-reverse">
                                                              <Info className="w-4 h-4 text-[#00BCD4]" />
                                                              <p>تطبق الشروط والأحكام الخاصة بشركة valU. قد تختلف الأقسام حسب تقييمك الائتماني.</p>
                                                         </div>
                                                    </div>
                                               </motion.div>
                                          )}
                                     </AnimatePresence>
                                </div>
                            </section>
                        </div>

                        <div className="lg:col-span-2">
                             <div className="sticky top-28 bg-white p-10 rounded-[3.5rem] shadow-2xl border border-outline-variant/10 space-y-10 text-right">
                                  <div className="space-y-2">
                                       <p className="text-xs font-black text-outline uppercase tracking-widest">إجمالي المطلوب دفعه</p>
                                       <div className="flex flex-row-reverse items-baseline gap-2">
                                            <p className="text-6xl font-black text-on-surface font-manrope">{totalBookingPrice.toLocaleString()}</p>
                                            <p className="text-xl font-bold text-outline-variant">ج.م</p>
                                       </div>
                                       <p className="text-xs font-bold text-secondary mt-2">* السعر النهائي شامل كل شيء</p>
                                  </div>

                                  <div className="space-y-4 border-t border-outline-variant/10 pt-8">
                                       <div className="flex flex-row-reverse justify-between text-lg font-bold">
                                            <span className="text-on-surface-variant">سعر الفرد (×{bookingSelection.adults})</span>
                                            <span>{totalBookingPrice.toLocaleString()} ج.م</span>
                                       </div>
                                  </div>

                                  <button 
                                    onClick={handleConfirmBooking}
                                    disabled={isSubmitting}
                                    className="w-full bg-primary text-white py-6 rounded-[2rem] font-black text-2xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all font-headline flex items-center justify-center gap-3 disabled:opacity-50"
                                  >
                                       {isSubmitting ? (
                                           <>
                                               <Loader2 className="w-8 h-8 animate-spin" />
                                               <span>جاري تأكيد حجزك...</span>
                                           </>
                                       ) : (
                                           "أكد الحجز وادفع"
                                       )}
                                  </button>

                                  <p className="text-[10px] text-center text-outline-variant leading-relaxed">
                                       بالضغط على تأكيد الحجز، فإنك توافق على <br/>
                                       <span className="underline font-bold">الشروط والأحكام</span> و <span className="underline font-bold">سياسة الإلغاء</span>
                                  </p>
                             </div>
                        </div>
                    </div>
                </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-2xl border-t border-outline-variant/10 px-6 py-4 flex items-center justify-between lg:hidden z-50 rounded-t-[2.5rem] shadow-2xl">
        <MobileNavIcon icon={Compass} label="اكتشف" active={view === 'catalog'} onClick={() => setView('catalog')} />
        <MobileNavIcon icon={Heart} label="المفضلة" active={view === 'wishlist'} onClick={() => handleProtectedAction('wishlist' as any)} />
        <div className="relative -top-10">
            <button onClick={() => setView('catalog')} className="w-16 h-16 bg-primary rounded-full shadow-2xl shadow-primary/40 flex items-center justify-center text-white border-8 border-white hover:scale-110 active:scale-95 transition-all">
                <Waves className="w-8 h-8" />
            </button>
        </div>
        <MobileNavIcon icon={Ticket} label="حجوزاتي" active={view === 'bookings'} onClick={() => handleProtectedAction('bookings')} />
        <MobileNavIcon icon={User} label="حسابي" active={view.startsWith('profile')} onClick={() => handleProtectedAction('profile')} />
      </nav>
    </div>
  );
}

function StepItem({ title, description, icon: Icon }: any) {
    return (
        <div className="flex items-start gap-8 relative">
            <div className="z-10 w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                <Icon className="w-4 h-4 text-white" />
            </div>
            <div className="space-y-1">
                <p className="text-xl font-black text-on-surface leading-tight">{title}</p>
                <p className="text-lg text-on-surface-variant font-bold leading-relaxed">{description}</p>
            </div>
        </div>
    );
}

function ProfileSettingItem({ icon: Icon, label, value, onClick }: any) {
    return (
        <div onClick={onClick} className="p-8 flex items-center justify-between group cursor-pointer hover:bg-surface-container-low transition-all">
            <div className="flex items-center gap-6">
                <Icon className="w-7 h-7 text-on-surface-variant group-hover:text-primary transition-colors" />
                <p className="font-bold text-xl">{label}</p>
            </div>
            <div className="flex items-center gap-3">
                {value && <span className="text-sm text-on-surface-variant font-black">{value}</span>}
                <ChevronLeft className="w-6 h-6 text-outline-variant" />
            </div>
        </div>
    );
}

function DeskNavIcon({ icon: Icon, active, onClick }: any) {
    return (
        <button onClick={onClick} className={`p-4 rounded-2xl transition-all relative group ${active ? 'bg-primary/10 text-primary shadow-sm' : 'text-outline hover:bg-surface-container-low'}`}>
            {active && <motion.div layoutId="nav-glow" className="absolute inset-0 bg-primary/5 rounded-2xl blur-md" />}
            <Icon className={`w-7 h-7 relative z-10 ${active ? 'fill-primary/20' : ''}`} />
            {!active && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-3 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-all translate-x-4" />}
        </button>
    );
}

function DetailFact({ icon: Icon, label, value }: any) {
    return (
        <div className="bg-white border border-outline-variant/10 p-5 rounded-3xl space-y-1 shadow-sm">
            <div className="flex items-center gap-2 text-outline-variant">
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-on-surface font-black text-xs md:text-base">{value}</p>
        </div>
    );
}

function RequestTypeCard({ type, label, icon: Icon, active, onClick }: any) {
    return (
        <button 
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all group ${
                active 
                ? 'bg-primary border-secondary text-white shadow-lg shadow-primary/20 scale-105' 
                : 'bg-surface-container-low border-transparent text-on-surface-variant hover:border-outline-variant/30 hover:bg-white'
            }`}
        >
            <Icon className={`w-6 h-6 ${active ? 'text-white' : 'text-primary'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );
}

function DrawerItem({ icon: Icon, label, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className="w-full flex items-center gap-5 p-5 text-on-surface hover:bg-surface-container-high rounded-2xl transition-all group active:scale-[0.98]"
        >
            <Icon className="w-7 h-7 text-[#00BCD4] group-hover:scale-110 transition-transform" />
            <span className="text-lg font-bold">{label}</span>
        </button>
    );
}

function CompareIcon(props: any) {
    return (
        <svg {...props} fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 3h5v5" />
            <path d="M8 3H3v5" />
            <path d="M21 3 14.5 9.5" />
            <path d="M3 3 9.5 9.5" />
            <path d="m16 21 5-5" />
            <path d="M8 21H3v-5" />
            <path d="M21 21 14.5 14.5" />
            <path d="m3 21 6.5-6.5" />
        </svg>
    );
}

function BookingCard({ title, provider, date, status, id, image, type, onEvaluate }: any) {
    return (
        <div className="bg-white rounded-[2.5rem] overflow-hidden border border-outline-variant/5 shadow-sm hover:shadow-xl transition-all group relative">
            <div className="relative h-56">
                <img src={image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={title} />
                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-black text-primary flex items-center gap-2 shadow-sm">
                    <History className="w-3 h-3" /> {id}
                </div>
                <div className={`absolute bottom-6 right-6 px-4 py-1.5 rounded-full text-xs font-black text-white flex items-center gap-2 backdrop-blur-md ${status === 'مؤكد' ? 'bg-success/80' : status === 'تمت' ? 'bg-primary/80' : 'bg-warning/80'}`}>
                    <div className={`w-2 h-2 rounded-full bg-white ${status === 'مؤكد' ? 'animate-pulse' : ''}`} />
                    {status}
                </div>
            </div>
            <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className="space-y-2">
                        <h3 className="text-2xl font-black text-on-surface leading-tight">{title}</h3>
                        <div className="flex items-center gap-2 text-outline-variant font-bold text-sm">
                            <Smartphone className="w-4 h-4" />
                            {provider}
                        </div>
                    </div>
                    <div className="text-left">
                        <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-1">تاريخ السفر</p>
                        <p className="text-xl font-black text-primary tracking-tighter">{date}</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    {onEvaluate ? (
                        <button 
                            onClick={onEvaluate}
                            className="flex-1 h-16 bg-amber-400 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-lg shadow-amber-400/20 active:scale-95 transition-all"
                        >
                            <Star className="w-6 h-6 fill-current" />
                            قيم الرحلة دلوقتي
                        </button>
                    ) : (
                        <>
                            <button className="flex-1 h-14 bg-primary/10 text-primary rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all">
                                <Plus className="w-5 h-5" />
                                شوف التفاصيل
                            </button>
                            <button className="w-14 h-14 border border-outline-variant/10 rounded-2xl flex items-center justify-center text-primary hover:bg-surface-container-low transition-all">
                                <Smartphone className="w-6 h-6" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function ComparisonProgramCard({ title, category, image, color }: any) {
    return (
        <div className={`relative overflow-hidden rounded-[2.5rem] bg-white border border-outline-variant/10 shadow-lg ${color === 'primary' ? 'border-b-8 border-b-primary' : 'border-b-8 border-b-secondary'}`}>
            <div className="h-40 overflow-hidden">
                <img src={image} className="w-full h-full object-cover" alt={title} />
            </div>
            <div className="p-6 text-center">
                <h3 className="text-xl font-black text-on-surface mb-2">{title}</h3>
                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${color === 'primary' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'}`}>{category}</span>
            </div>
        </div>
    );
}

function ComparisonFactor({ label, value, active }: any) {
    return (
        <div className={`p-6 rounded-3xl transition-all ${active ? 'bg-primary/5' : 'bg-white border border-outline-variant/5'}`}>
            <p className="text-[10px] font-black text-outline uppercase tracking-widest mb-2">{label}</p>
            <p className="text-lg font-bold text-on-surface leading-snug">{value}</p>
        </div>
    );
}

function OfferCard({ program, onClick }: any) {
    return (
        <div 
            onClick={onClick}
            className="flex-none w-72 bg-white rounded-[2rem] overflow-hidden shadow-xl border border-outline-variant/10 group cursor-pointer active:scale-95 transition-all"
        >
            <div className="h-48 relative overflow-hidden">
                <img 
                    alt={program.nameAr} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    src={program.category === 'عمرة' ? "https://images.unsplash.com/photo-1564767609342-620cb19b2357?auto=format&fit=crop&q=80&w=600" : "https://images.unsplash.com/photo-1473177104440-abee2f377a3d?auto=format&fit=crop&q=80&w=600"} 
                />
            </div>
            <div className="p-8 space-y-8">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="font-black text-on-surface text-2xl leading-tight">{program.nameAr}</h3>
                    <span className="text-primary font-black text-2xl tracking-tighter">{program.price.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 mb-6">
                    <CheckCircle className="text-secondary w-5 h-5 fill-secondary/20" />
                    <span className="text-xs text-outline font-black uppercase tracking-widest">{program.supplier}</span>
                </div>
                <button className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg active:scale-95 transition-transform shadow-lg shadow-primary/20">احجز الآن</button>
            </div>
        </div>
    );
}

function ExploreCityCard({ title, category, image, className = "", onClick }: any) {
    return (
        <div onClick={onClick} className={`relative h-64 rounded-[2.5rem] overflow-hidden group cursor-pointer shadow-lg active:scale-95 transition-all ${className}`}>
            <img alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" src={image} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 right-6">
                <p className="text-secondary text-xs font-black uppercase tracking-[0.2em] mb-1">{category}</p>
                <h4 className="text-white font-black text-2xl tracking-tight">{title}</h4>
            </div>
        </div>
    );
}

function ProfileStat({ label, value }: any) {
    return (
        <div className="text-right">
            <p className="text-outline text-[10px] font-black uppercase tracking-widest">{label}</p>
            <p className="text-on-surface font-bold text-lg">{value}</p>
        </div>
    );
}

function ProfileLink({ icon: Icon, label }: any) {
    return (
        <button className="w-full flex items-center justify-between p-6 bg-white hover:bg-surface-container-low rounded-[2rem] border border-outline-variant/10 transition-all group shadow-sm">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-high rounded-2xl flex items-center justify-center text-on-surface group-hover:bg-primary group-hover:text-white transition-all">
                    <Icon className="w-6 h-6" />
                </div>
                <span className="font-black text-lg text-on-surface">{label}</span>
            </div>
            <ChevronLeft className="w-6 h-6 text-outline group-hover:text-primary transition-colors" />
        </button>
    );
}

function CategoryTab({ label, icon: Icon, active, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-sm transition-all whitespace-nowrap shadow-sm border ${active ? 'bg-primary text-white border-primary shadow-primary/20' : 'bg-white text-on-surface border-outline-variant/10 hover:bg-surface-container-low'}`}
        >
            <Icon className="w-5 h-5" />
            {label}
        </button>
    );
}

function ProgramCard({ program, delay, isFavorite, onToggleFavorite, onClick }: any) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="group relative bg-white rounded-[2.5rem] overflow-hidden border border-outline-variant/10 shadow-sm hover:shadow-2xl transition-all duration-700 cursor-pointer flex flex-col h-full"
        >
            {/* Background Decorative Layer */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            {/* Image Container */}
            <div className="relative aspect-[16/10] overflow-hidden" onClick={onClick}>
                <img 
                    src={program.imageUrl || (program.category === 'عمرة' ? "https://images.unsplash.com/photo-1564767609342-620cb19b2357?auto=format&fit=crop&q=80&w=600" : "https://images.unsplash.com/photo-1473177104440-abee2f377a3d?auto=format&fit=crop&q=80&w=600")} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-[0.16, 1, 0.3, 1]"
                    alt={program.nameAr}
                />
                
                {/* Image Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                
                {/* Top Actions */}
                <div className="absolute top-5 inset-x-5 flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                        <span className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl text-white font-black text-[10px] uppercase tracking-widest border border-white/20 shadow-xl">
                            {program.category}
                        </span>
                        {program.isPromoted && (
                            <span className="bg-secondary text-white px-3 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5 shadow-lg w-fit">
                                <Sparkles className="w-3 h-3" />
                                عرض خاص
                            </span>
                        )}
                    </div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isFavorite ? 'bg-secondary text-white scale-110 shadow-secondary/40' : 'bg-white/20 hover:bg-white/30 text-white hover:scale-110'} shadow-2xl backdrop-blur-md border border-white/20`}
                    >
                        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                </div>

                {/* Quick Info Badges Overlay */}
                <div className="absolute bottom-5 inset-x-5 flex justify-between items-center pointer-events-none">
                    <div className="flex gap-2">
                        {(program.days || program.nights) && (
                            <div className="pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl flex items-center gap-2 shadow-xl border border-white/20">
                                <Calendar className="w-3.5 h-3.5 text-primary" />
                                <span className="text-[10px] font-black text-on-surface tracking-tight">
                                    {program.days ? `${program.days} أيام` : ''} 
                                    {program.days && program.nights ? ' / ' : ''}
                                    {program.nights ? `${program.nights} ليالي` : ''}
                                </span>
                            </div>
                        )}
                    </div>
                    {program.transportType && (
                        <div className="pointer-events-auto bg-white/95 backdrop-blur-md w-11 h-11 rounded-xl flex items-center justify-center shadow-xl border border-white/20">
                            {["طيران", "air"].includes(program.transportType.toLowerCase()) ? (
                                <Plane className="w-5 h-5 text-primary" />
                            ) : (
                                <Bus className="w-5 h-5 text-primary" />
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="p-8 flex flex-col flex-1 relative" onClick={onClick}>
                <div className="flex-1 space-y-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-outline-variant font-black text-[10px] tracking-[0.2em] uppercase">
                            <MapPin className="w-3.5 h-3.5 text-primary opacity-60" />
                            <span className="opacity-80">{program.destination || "مصر"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/5">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span className="text-[11px] font-black text-amber-700">{program.rating || "0.0"}</span>
                        </div>
                    </div>

                    <h3 className="text-2xl font-black text-on-surface leading-[1.3] group-hover:text-primary transition-all duration-300 line-clamp-2 min-h-[2.6em] tracking-tight">
                        {program.nameAr}
                    </h3>

                    {/* Supplier Info */}
                    <div className="flex items-center gap-3 py-1">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center border border-outline-variant/10 shadow-sm overflow-hidden p-0.5">
                            <img src={program.supplierImage || "https://ui-avatars.com/api/?name=NT&background=006876&color=fff"} className="w-full h-full object-cover rounded-lg" alt="supplier" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-outline-variant uppercase tracking-widest leading-none mb-1">المورد</p>
                            <p className="text-xs font-black text-on-surface">{program.supplier || "بوتو تريبس للخدمات"}</p>
                        </div>
                    </div>
                </div>

                {/* Pricing & Exit Action */}
                <div className="mt-8 pt-7 border-t border-outline-variant/5 flex items-end justify-between">
                    <div>
                        <p className="text-[10px] font-black text-outline uppercase tracking-[0.2em] mb-2 opacity-50">فرد في الغرفة</p>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-black text-on-surface tracking-tighter group-hover:text-primary transition-colors">
                                {program.price.toLocaleString()}
                            </span>
                            <span className="text-sm font-black text-primary/80 uppercase">ج.م</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                         <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:translate-x-[-8px] group-hover:rotate-[-5deg] transition-all duration-500 shadow-xl border border-outline-variant/5">
                            <ArrowLeft className="w-7 h-7" />
                        </div>
                        <span className="text-[8px] font-black text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">عرض التفاصيل</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function AddressCard({ icon: Icon, label, address }: any) {
    return (
        <div className="bg-white rounded-[2rem] p-6 border border-outline-variant/10 flex items-start justify-between group hover:border-primary/50 transition-all shadow-sm">
            <div className="flex gap-4">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                    <h4 className="font-black text-on-surface">{label}</h4>
                    <p className="text-sm text-on-surface-variant font-medium leading-relaxed max-w-md">{address}</p>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <button className="p-2 text-outline hover:text-primary transition-colors">
                    <Star className="w-5 h-5" />
                </button>
                <button className="p-2 text-outline hover:text-error transition-colors">
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}

function MobileNavIcon({ icon: Icon, active, onClick, label }: any) {
    return (
        <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-primary' : 'text-outline hover:text-primary'}`}>
            <Icon className={`w-7 h-7 ${active ? 'fill-primary' : ''}`} />
            {label && <span className="text-[10px] font-bold">{label}</span>}
        </button>
    );
}

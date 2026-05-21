import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Waves, 
  Compass, 
  ArrowLeft, 
  Ship, 
  Handshake, 
  Globe,
  Star
} from "lucide-react";
import Login from "./Login";
import TravelerAuth from "./TravelerAuth";

interface PortalProps {
  onTravelerEnter: () => void;
}

export default function Portal({ onTravelerEnter }: PortalProps) {
  const [step, setStep] = useState<"landing" | "partner-login" | "traveler-auth">("landing");

  return (
    <div className="min-h-screen bg-primary overflow-hidden relative font-sans">
      <AnimatePresence mode="wait">
        {step === "landing" && (
          <motion.main 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative h-screen w-full flex flex-col items-center justify-between text-center overflow-hidden"
          >
            {/* Background Image with Tonal Overlay */}
            <div className="absolute inset-0 z-0">
              <img 
                alt="Nile River sunset" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWG0JrFYLFN9VzTxWdNpZeN622K76GCisq9vCWRPUbTWpLb19hO163pHnIWDRPwmtumloQp5mlldL2UsU8qY2qBzm3XpOI7czUxK-Zd70hLBwA_YsZ0SfF7UOEICQKjho4X7zSJd-HiiQxEWDSZ8UJ1771R7ZYzorxbJB7buZ8kqXTQk3YZw99o1w9wQpGj0EMEdGB8f9zrmVK1CDOCATUrBX_arMAFQ5AeFxHfmJUZTmTmyTxROWrno6xBL3XhbNPlaTRUpLDrK4" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-black/80" />
            </div>

            {/* Upper Branding Section */}
            <div className="relative z-10 pt-24 px-8 w-full flex flex-col items-center">
              <motion.div 
                initial={{ y: -20, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                transition={{ delay: 0.3 }}
                className="mb-6 flex flex-col items-center"
              >
                <Compass className="text-secondary-container w-16 h-16 mb-2 drop-shadow-lg" />
                <h1 className="text-7xl md:text-8xl font-black tracking-tighter text-white drop-shadow-2xl" style={{ textShadow: '2px 2px 20px rgba(0,0,0,0.5)' }}>BUTO</h1>
                <div className="h-1 w-24 bg-gradient-to-r from-transparent via-secondary-container to-transparent opacity-50 mt-2" />
              </motion.div>
            </div>

            {/* Center Welcoming Text */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              transition={{ delay: 0.5 }}
              className="relative z-10 px-6 max-w-lg"
            >
              <h2 className="text-white text-4xl md:text-6xl font-black leading-tight mb-4 drop-shadow-md">منور مصر!</h2>
              <p className="text-secondary-fixed-dim text-xl md:text-2xl font-bold tracking-wide drop-shadow-sm">جاهز لرحلة العمر؟</p>
            </motion.div>

            {/* Bottom Action Area */}
            <motion.div 
              initial={{ y: 50, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              transition={{ delay: 0.7 }}
              className="relative z-10 w-full px-8 pb-16 flex flex-col items-center gap-6"
            >
              <div className="w-full max-w-md p-1 rounded-[2.5rem] bg-white/10 backdrop-blur-md border border-white/20">
                <button 
                  onClick={() => setStep("traveler-auth")}
                  className="group w-full py-6 px-10 rounded-[2.2rem] bg-gradient-to-r from-primary to-primary-container text-white flex items-center justify-between transition-all hover:scale-[1.02] active:scale-95 shadow-2xl"
                >
                  <span className="text-2xl font-black">ابدأ رحلتك</span>
                  <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center transition-transform group-hover:-translate-x-2 shadow-lg text-on-secondary-container">
                    <ArrowLeft className="w-6 h-6" />
                  </div>
                </button>
              </div>

              <div className="w-full max-w-md p-1 rounded-[2.5rem] bg-white/5 backdrop-blur-sm border border-white/10">
                <button 
                  onClick={() => setStep("partner-login")}
                  className="group w-full py-5 px-10 rounded-[2.2rem] border-2 border-secondary-container/50 text-white flex items-center justify-between transition-all hover:bg-secondary-container/10 active:scale-95 shadow-lg"
                >
                  <span className="text-xl font-bold">دخول الشركات</span>
                  <div className="w-10 h-10 rounded-full border border-secondary-container/50 flex items-center justify-center transition-transform group-hover:-translate-x-2 text-secondary-container">
                    <Handshake className="w-5 h-5" />
                  </div>
                </button>
              </div>

              <div className="flex items-center gap-4 opacity-50">
                <div className="h-px w-8 bg-secondary-container/40" />
                <span className="text-secondary-fixed-dim text-[10px] font-black uppercase tracking-[0.3em]">Buto TRIPS</span>
                <div className="h-px w-8 bg-secondary-container/40" />
              </div>
            </motion.div>

            {/* Decorative Texture */}
            <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-soft-light bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
          </motion.main>
        )}

        {step === "partner-login" && (
          <motion.div 
            key="login"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute inset-0"
          >
            <Login />
            <button 
              onClick={() => setStep("landing")}
              className="absolute top-10 right-10 z-[100] w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
            >
              <ArrowLeft className="w-6 h-6 rotate-180" />
            </button>
          </motion.div>
        )}

        {step === "traveler-auth" && (
          <motion.div 
            key="traveler-auth"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-[100]"
          >
            <TravelerAuth 
                onSuccess={onTravelerEnter} 
                onBack={() => setStep("landing")} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PortalButton({ icon: Icon, title, description, color, onClick }: any) {
  const colorClasses: any = {
    primary: "border-primary/20 bg-primary/5 hover:border-primary hover:bg-primary/10 text-primary",
    secondary: "border-secondary/20 bg-secondary/5 hover:border-secondary hover:bg-secondary/10 text-secondary"
  };

  return (
    <button 
      onClick={onClick}
      className={`w-full group relative flex items-center p-8 border-2 rounded-[2.5rem] transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] active:scale-95 text-right ${colorClasses[color]}`}
    >
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-lg ${color === 'primary' ? 'bg-primary/20' : 'bg-secondary/20'}`}>
        <Icon className="w-8 h-8" />
      </div>
      <div className="mr-6 flex-1">
        <h3 className="text-2xl font-black text-white mb-1">{title}</h3>
        <p className="text-white/40 font-bold text-sm tracking-tight">{description}</p>
      </div>
      <ArrowLeft className="w-6 h-6 text-white/20 group-hover:text-white group-hover:-translate-x-2 transition-all duration-500" />
    </button>
  );
}

import { Link } from "wouter";
import { Button } from "@/components/ui-components";
import { Dumbbell, TrendingUp, Target, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { useGetUserProfile } from "@workspace/api-client-react";

export default function Dashboard() {
  const { data: profile, isLoading } = useGetUserProfile({
    query: { retry: false }
  });

  const hasProfile = !!profile;

  return (
    <div className="flex-1 relative">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Dark fitness gym background with neon lighting" 
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
      </div>

      <div className="relative z-10 p-6 md:p-12 lg:p-16 h-full flex flex-col justify-center max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            AI COACH READY
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-black leading-tight mb-6">
            TRANSFORM YOUR <br />
            <span className="text-gradient">BODY & MIND</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
            Your personalized AI fitness coach is here to push your limits. Get customized workout plans, real-time advice, and track your progress all in one place.
          </p>

          <div className="flex flex-wrap gap-4">
            {hasProfile ? (
              <Link href="/chat">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  <MessageSquareIcon className="w-5 h-5" /> Start Training Session
                </Button>
              </Link>
            ) : (
              <Link href="/profile">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  <Target className="w-5 h-5" /> Set Your Goals
                </Button>
              </Link>
            )}
            
            {hasProfile && (
              <Link href="/profile">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2">
                  <UserIcon className="w-5 h-5" /> Edit Profile
                </Button>
              </Link>
            )}
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20"
        >
          <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
              <Dumbbell className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Smart Workouts</h3>
            <p className="text-sm text-muted-foreground">AI generates routines that adapt to your fitness level and goals.</p>
          </div>
          
          <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Track Progress</h3>
            <p className="text-sm text-muted-foreground">Stay consistent with tailored advice and constant motivation.</p>
          </div>
          
          <div className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Daily Emails</h3>
            <p className="text-sm text-muted-foreground">Wake up to your daily fitness plan delivered straight to your inbox.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// Simple icons to avoid too many imports in this file
function MessageSquareIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg>
}
function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}

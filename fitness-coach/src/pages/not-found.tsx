import { Link } from "wouter";
import { Button } from "@/components/ui-components";
import { Dumbbell } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center text-center p-6">
        <div className="w-24 h-24 bg-card rounded-3xl flex items-center justify-center mb-8 border border-border/50 shadow-xl shadow-black/50 rotate-12">
          <Dumbbell className="w-12 h-12 text-primary -rotate-12" />
        </div>
        
        <h1 className="font-display font-black text-8xl md:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20 mb-4">
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Lost Your Way?</h2>
        <p className="text-muted-foreground max-w-md mb-8">
          Looks like this route doesn't exist in your workout plan. Let's get you back on track.
        </p>
        
        <Link href="/">
          <Button size="lg" className="px-8">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}

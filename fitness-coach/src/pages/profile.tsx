import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button, Input, Card } from "@/components/ui-components";
import { Target, Activity, Clock, CalendarDays, Loader2, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { 
  useGetUserProfile, 
  useUpsertUserProfile, 
  useSubscribeToEmails, 
  useUnsubscribeFromEmails,
  getGetUserProfileQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  age: z.coerce.number().min(10, "Must be at least 10").max(120, "Invalid age").nullable().optional(),
  fitnessGoal: z.enum(["weight_loss", "muscle_gain", "flexibility", "endurance", "general_fitness"]),
  fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]),
  workoutDaysPerWeek: z.coerce.number().min(1).max(7),
  preferredWorkoutDuration: z.coerce.number().min(10).max(180),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile({
    query: { retry: false }
  });
  
  const upsertMutation = useUpsertUserProfile();
  const subscribeMutation = useSubscribeToEmails();
  const unsubscribeMutation = useUnsubscribeFromEmails();

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      age: null,
      fitnessGoal: "general_fitness",
      fitnessLevel: "beginner",
      workoutDaysPerWeek: 3,
      preferredWorkoutDuration: 45,
    }
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        email: profile.email,
        age: profile.age ?? null,
        fitnessGoal: profile.fitnessGoal,
        fitnessLevel: profile.fitnessLevel,
        workoutDaysPerWeek: profile.workoutDaysPerWeek,
        preferredWorkoutDuration: profile.preferredWorkoutDuration,
      });
    }
  }, [profile, reset]);

  const onSubmit = (data: ProfileFormValues) => {
    upsertMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Profile updated successfully!" });
        queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
      },
      onError: (error) => {
        toast({ title: "Failed to save profile", description: error.message, variant: "destructive" });
      }
    });
  };

  const handleEmailToggle = () => {
    if (!profile) return;
    
    if (profile.emailSubscribed) {
      unsubscribeMutation.mutate({ data: { email: profile.email } }, {
        onSuccess: () => {
          toast({ title: "Unsubscribed from daily emails" });
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
        }
      });
    } else {
      subscribeMutation.mutate({ data: { email: profile.email } }, {
        onSuccess: () => {
          toast({ title: "Subscribed to daily emails!" });
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
        }
      });
    }
  };

  if (isProfileLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-display font-black mb-2">Your Fitness Profile</h1>
          <p className="text-muted-foreground">Set your goals so your AI Coach can personalize your plans.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <Card className="p-6 md:p-8 bg-card/50 glass-panel border-border/50">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="space-y-4">
                  <h3 className="text-xl font-display font-bold flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-primary" /> Personal Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-muted-foreground">Full Name</label>
                      <Input {...register("name")} placeholder="John Doe" />
                      {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 text-muted-foreground">Email</label>
                      <Input {...register("email")} type="email" placeholder="john@example.com" />
                      {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 text-muted-foreground">Age</label>
                      <Input {...register("age")} type="number" placeholder="25" />
                      {errors.age && <p className="text-sm text-destructive mt-1">{errors.age.message}</p>}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-border/50 my-6" />

                <div className="space-y-4">
                  <h3 className="text-xl font-display font-bold flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" /> Fitness Goals
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Primary Goal</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {[
                        { id: "weight_loss", label: "Weight Loss" },
                        { id: "muscle_gain", label: "Muscle Gain" },
                        { id: "flexibility", label: "Flexibility" },
                        { id: "endurance", label: "Endurance" },
                        { id: "general_fitness", label: "General Fitness" },
                      ].map((goal) => (
                        <label key={goal.id} className="relative flex cursor-pointer">
                          <input type="radio" value={goal.id} {...register("fitnessGoal")} className="peer sr-only" />
                          <div className="w-full text-center px-4 py-3 rounded-xl border-2 border-border bg-background/50 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-white text-muted-foreground transition-all duration-200 font-medium">
                            {goal.label}
                          </div>
                        </label>
                      ))}
                    </div>
                    {errors.fitnessGoal && <p className="text-sm text-destructive mt-1">{errors.fitnessGoal.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground mt-4">Current Level</label>
                    <div className="grid grid-cols-3 gap-3">
                      {["beginner", "intermediate", "advanced"].map((level) => (
                        <label key={level} className="relative flex cursor-pointer">
                          <input type="radio" value={level} {...register("fitnessLevel")} className="peer sr-only" />
                          <div className="w-full text-center px-4 py-3 rounded-xl border-2 border-border bg-background/50 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-white text-muted-foreground transition-all duration-200 font-medium capitalize">
                            {level}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-border/50 my-6" />

                <div className="space-y-4">
                  <h3 className="text-xl font-display font-bold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" /> Availability
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-muted-foreground flex items-center gap-2">
                        <CalendarDays className="w-4 h-4" /> Days per Week
                      </label>
                      <Input {...register("workoutDaysPerWeek")} type="number" min={1} max={7} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Session Duration (mins)
                      </label>
                      <Input {...register("preferredWorkoutDuration")} type="number" min={10} step={5} />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={upsertMutation.isPending || !isDirty} 
                    className="w-full md:w-auto min-w-[200px]"
                  >
                    {upsertMutation.isPending ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                    ) : (
                      "Save Profile"
                    )}
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>

          {/* Side Panel for Email Subscription */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-b from-card to-card/50 border-border relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full translate-x-10 -translate-y-10" />
              
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              
              <h3 className="text-xl font-display font-bold mb-2">Daily Plans</h3>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                Get a customized daily fitness plan delivered straight to your inbox based on your goals and availability.
              </p>
              
              {profile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-background/50">
                    <div>
                      <p className="font-medium text-white">Email Delivery</p>
                      <p className="text-xs text-muted-foreground">
                        {profile.emailSubscribed ? "Active" : "Paused"}
                      </p>
                    </div>
                    <button 
                      onClick={handleEmailToggle}
                      disabled={subscribeMutation.isPending || unsubscribeMutation.isPending}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${profile.emailSubscribed ? 'bg-primary' : 'bg-muted'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${profile.emailSubscribed ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 text-primary text-sm font-medium">
                  Save your profile first to enable daily emails.
                </div>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}

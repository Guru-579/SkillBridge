"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/supabaseClient"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { CalendarIcon, CreditCard, Repeat, Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { Mentor, LearningMode, useAppStore } from "@/lib/store"
import { toast } from "sonner"

interface BookingModalProps {
  mentor: Mentor
  isOpen: boolean
  onClose: () => void
}

export function BookingModal({ mentor, isOpen, onClose }: BookingModalProps) {
  const { currentUser } = useAppStore()
  const router = useRouter()
  const [date, setDate] = useState<Date>()
  const [time, setTime] = useState<string>("")
  const [selectedSkill, setSelectedSkill] = useState<string>(mentor.skills?.[0] || "")
  
  // Normalize fields
  const price = mentor.price_per_session ?? mentor.pricePerSession ?? 0
  const acceptsBarter = mentor.accepts_barter ?? mentor.acceptsBarter ?? false
  const acceptsFree = mentor.accepts_free ?? mentor.acceptsFree ?? false

  const [mode, setMode] = useState<LearningMode>(price > 0 ? "paid" : acceptsBarter ? "barter" : "free")
  const [isBooking, setIsBooking] = useState(false)

  const handleBooking = async () => {
    if (!currentUser) {
      toast.error("Please login to book a session")
      return
    }

    if (!date || !time) {
      toast.error("Please select a date and time")
      return
    }

    setIsBooking(true)
    try {
      const { error } = await supabase
        .from('session_requests')
        .insert([{
          learner_id: currentUser.id,
          learner_name: currentUser.name,
          mentor_id: mentor.id,
          mentor_name: mentor.name,
          skill: selectedSkill || "General Guidance",
          date: format(date, "yyyy-MM-dd"),
          time: time,
          mode: mode,
          amount: mode === 'paid' ? price : 0,
          status: 'pending'
        }])

      if (error) {
        console.error("Supabase Insertion Error:", error)
        throw error
      }

      // 2. Create notification for mentor
      await supabase
        .from('notifications')
        .insert([{
          user_id: mentor.id,
          type: 'session_request',
          message: `New session request from ${currentUser.name} for ${selectedSkill || 'General Guidance'}`,
          link: '/dashboard/mentor/requests'
        }])

      toast.success("Session request sent successfully!")
      onClose()
      router.push('/dashboard/learner/sessions')
    } catch (err: any) {
      console.error("Full handleBooking Error:", err)
      toast.error("Failed to send request: " + (err.message || err.details || "Unknown error"))
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] border-none shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent" />
        <DialogHeader className="pt-6">
          <DialogTitle className="text-2xl font-bold">Book a Session with {mentor.name}</DialogTitle>
          <DialogDescription>
            Choose your preferred learning mode and schedule your session.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Mode Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Select Learning Mode</Label>
            <RadioGroup 
              value={mode} 
              onValueChange={(v) => setMode(v as LearningMode)}
              className="grid grid-cols-3 gap-3"
            >
              <div>
                <RadioGroupItem value="paid" id="paid" className="peer sr-only" disabled={price <= 0} />
                <Label
                  htmlFor="paid"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer",
                    price <= 0 && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <CreditCard className="mb-2 h-6 w-6 text-primary" />
                  <span className="font-bold text-sm">Paid</span>
                  <span className="text-[10px] text-muted-foreground mt-1">₹{price}</span>
                </Label>
              </div>
              
              <div>
                <RadioGroupItem value="barter" id="barter" className="peer sr-only" disabled={!acceptsBarter} />
                <Label
                  htmlFor="barter"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary transition-all cursor-pointer",
                    !acceptsBarter && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <Repeat className="mb-2 h-6 w-6 text-success" />
                  <span className="font-bold text-sm">Barter</span>
                  <span className="text-[10px] text-muted-foreground mt-1">Skill Swap</span>
                </Label>
              </div>

              <div>
                <RadioGroupItem value="free" id="free" className="peer sr-only" disabled={!acceptsFree} />
                <Label
                  htmlFor="free"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary transition-all cursor-pointer",
                    !acceptsFree && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <Heart className="mb-2 h-6 w-6 text-destructive" />
                  <span className="font-bold text-sm">Free</span>
                  <span className="text-[10px] text-muted-foreground mt-1">Community</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Skill Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">What do you want to learn?</Label>
            <Select value={selectedSkill} onValueChange={setSelectedSkill}>
              <SelectTrigger className="h-12 rounded-xl border-2">
                <SelectValue placeholder="Select a skill" />
              </SelectTrigger>
              <SelectContent>
                {mentor.skills.map((skill) => (
                  <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Date Picker */}
            <div className="space-y-3">
              <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal h-12 rounded-xl border-2",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Time Picker */}
            <div className="space-y-3">
              <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Select Time</Label>
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger className="h-12 rounded-xl border-2">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="09:00">09:00 AM</SelectItem>
                  <SelectItem value="10:00">10:00 AM</SelectItem>
                  <SelectItem value="11:00">11:00 AM</SelectItem>
                  <SelectItem value="14:00">02:00 PM</SelectItem>
                  <SelectItem value="15:00">03:00 PM</SelectItem>
                  <SelectItem value="16:00">04:00 PM</SelectItem>
                  <SelectItem value="17:00">05:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="sm:justify-between sm:gap-4 mt-6">
          <Button variant="ghost" onClick={onClose} className="rounded-xl font-bold">Cancel</Button>
          <Button disabled={isBooking} onClick={handleBooking} className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
            {isBooking ? "Booking..." : "Confirm Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

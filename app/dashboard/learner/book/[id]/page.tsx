"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useAppStore } from "@/lib/store"
import { Star, Calendar, Clock, ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/supabaseClient"
import { toast } from "sonner"

export default function BookSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { mentors, currentUser } = useAppStore()
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [selectedSkill, setSelectedSkill] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const mentor = mentors.find(m => m.id === id)

  const availableTimes = [
    "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"
  ]

  // Generate next 7 days
  const availableDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + i + 1)
    return date.toISOString().split('T')[0]
  })

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime || !selectedSkill || !mentor || !currentUser) return

    setIsSubmitting(true)
    try {
      const { error } = await supabase
        .from('session_requests')
        .insert([{
          learner_id: currentUser.id,
          learner_name: currentUser.name,
          mentor_id: mentor.id,
          mentor_name: mentor.name,
          skill: selectedSkill,
          date: selectedDate,
          time: selectedTime,
          mode: mentor.price_per_session ? 'paid' : 'free',
          amount: mentor.price_per_session || 0,
          status: 'pending'
        }])

      if (error) {
        toast.error("Failed to book session: " + error.message)
        return
      }

      // Create notification for mentor
      await supabase
        .from('notifications')
        .insert([{
          user_id: mentor.id,
          type: 'session_request',
          message: `New session request from ${currentUser.name} for ${selectedSkill}`,
          link: '/dashboard/mentor/requests'
        }])

      toast.success("Session request sent!")
      setIsSuccess(true)
      setTimeout(() => {
        router.push('/dashboard/learner/sessions')
      }, 2000)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mentor) {
    return (
      <DashboardLayout role="learner">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Mentor not found</p>
          <Link href="/dashboard/learner/search">
            <Button className="mt-4">Back to Search</Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  if (isSuccess) {
    return (
      <DashboardLayout role="learner">
        <div className="max-w-md mx-auto text-center py-12">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Session Requested!</h2>
          <p className="text-muted-foreground mt-2">
            Your session request has been sent to {mentor.name}. You'll be notified when they respond.
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            Redirecting to your sessions...
          </p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="learner">
      <div className="space-y-8">
        <Link 
          href={`/dashboard/learner/mentor/${mentor.id}`} 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Mentor Summary */}
          <Card className="lg:col-span-1 h-fit">
            <CardHeader>
              <CardTitle className="text-lg">Booking With</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {mentor.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold text-foreground">{mentor.name}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    <span className="font-medium">{mentor.rating}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Booking Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Book a Session</CardTitle>
              <CardDescription>Select your preferred skill, date, and time</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Skill Selection */}
              <div className="space-y-3">
                <Label>Select Skill</Label>
                <div className="flex flex-wrap gap-2">
                  {mentor.skills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => setSelectedSkill(skill)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        selectedSkill === skill
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background border-border hover:border-primary/50'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Select Date
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {availableDates.map((date) => {
                    const d = new Date(date)
                    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
                    const dayNum = d.getDate()
                    const month = d.toLocaleDateString('en-US', { month: 'short' })

                    return (
                      <button
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        className={`p-3 rounded-xl border text-center transition-colors ${
                          selectedDate === date
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background border-border hover:border-primary/50'
                        }`}
                      >
                        <p className="text-xs opacity-80">{dayName}</p>
                        <p className="text-lg font-bold">{dayNum}</p>
                        <p className="text-xs opacity-80">{month}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Time Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Select Time
                </Label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {availableTimes.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`p-3 rounded-xl border text-center transition-colors ${
                        selectedTime === time
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background border-border hover:border-primary/50'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Summary */}
              {selectedSkill && selectedDate && selectedTime && (
                <div className="p-4 rounded-xl bg-accent/50 border border-border">
                  <p className="font-medium text-foreground">Session Summary</p>
                  <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <p>Skill: <span className="text-foreground">{selectedSkill}</span></p>
                    <p>Date: <span className="text-foreground">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span></p>
                    <p>Time: <span className="text-foreground">{selectedTime}</span></p>
                    <p>Status: <Badge variant="secondary">Pending Approval</Badge></p>
                  </div>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={!selectedSkill || !selectedDate || !selectedTime || isSubmitting}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? "Sending Request..." : "Confirm Session Request"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

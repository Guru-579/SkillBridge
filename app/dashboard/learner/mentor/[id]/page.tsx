"use client"

import { useState, useEffect, use } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/supabaseClient"
import { Star, Calendar, Clock, Award, ArrowLeft, CreditCard, Repeat, Heart } from "lucide-react"
import Link from "next/link"
import { Mentor, useAppStore } from "@/lib/store"
import { BookingModal } from "@/components/booking-modal"

export default function MentorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [mentor, setMentor] = useState<Mentor | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)

  useEffect(() => {
    async function fetchMentor() {
      const { data, error } = await supabase
        .from('mentors')
        .select('*')
        .eq('id', id)
        .single()

      if (data && !error) {
        setMentor(data)
      }
      setIsLoading(false)
    }
    fetchMentor()
  }, [id])

  if (isLoading) {
    return (
      <DashboardLayout role="learner">
        <div className="flex h-[50vh] items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!mentor) {
    return (
      <DashboardLayout role="learner">
        <div className="text-center py-12">
          <p className="text-muted-foreground text-xl font-medium">Mentor not found</p>
          <Link href="/dashboard/learner/search">
            <Button className="mt-6 border-2 font-bold px-8">Back to Search</Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="learner">
      <div className="space-y-8">
        <Link 
          href="/dashboard/learner/search" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Search
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <div className="text-center">
                <Avatar className="h-24 w-24 mx-auto">
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                    {mentor.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold text-foreground mt-4">{mentor.name}</h2>
                <div className="flex items-center justify-center gap-1 mt-2">
                  <Star className="h-5 w-5 text-warning fill-warning" />
                  <span className="text-lg font-semibold">{mentor.rating}</span>
                  <span className="text-muted-foreground">({mentor.sessionsCompleted} sessions)</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Award className="h-5 w-5" />
                  <span>{mentor.sessionsCompleted} sessions completed</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  <span>Usually responds within 2 hours</span>
                </div>
              </div>

              <div className="mt-6">
                <Button className="w-full" size="lg" onClick={() => setIsBookingModalOpen(true)}>
                  <Calendar className="h-5 w-5 mr-2" />
                  Request Session
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{mentor.bio}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skills Offered</CardTitle>
                <CardDescription>Areas this mentor can teach</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(mentor.skills || []).map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-base px-4 py-2 font-medium">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Session Options</CardTitle>
                <CardDescription>How you can learn with {mentor.name.split(' ')[0]}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className={`p-4 rounded-xl border-2 transition-all ${(mentor.price_per_session || mentor.pricePerSession) ? 'border-primary/20 bg-primary/5' : 'border-border bg-muted/5 opacity-50'}`}>
                    <CreditCard className={`h-6 w-6 mb-2 ${(mentor.price_per_session || mentor.pricePerSession) ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="font-bold">Paid Session</p>
                    <p className="text-sm text-muted-foreground">{(mentor.price_per_session || mentor.pricePerSession) ? `₹${mentor.price_per_session || mentor.pricePerSession}` : 'Not offered'}</p>
                  </div>
                  <div className={`p-4 rounded-xl border-2 transition-all ${(mentor.accepts_barter || mentor.acceptsBarter) ? 'border-success/20 bg-success/5' : 'border-border bg-muted/5 opacity-50'}`}>
                    <Repeat className={`h-6 w-6 mb-2 ${(mentor.accepts_barter || mentor.acceptsBarter) ? 'text-success' : 'text-muted-foreground'}`} />
                    <p className="font-bold">Barter</p>
                    <p className="text-sm text-muted-foreground">{(mentor.accepts_barter || mentor.acceptsBarter) ? 'Skill Swap' : 'Not offered'}</p>
                  </div>
                  <div className={`p-4 rounded-xl border-2 transition-all ${(mentor.accepts_free || mentor.acceptsFree) ? 'border-destructive/20 bg-destructive/5' : 'border-border bg-muted/5 opacity-50'}`}>
                    <Heart className={`h-6 w-6 mb-2 ${(mentor.accepts_free || mentor.acceptsFree) ? 'text-destructive' : 'text-muted-foreground'}`} />
                    <p className="font-bold">Free</p>
                    <p className="text-sm text-muted-foreground">{(mentor.accepts_free || mentor.acceptsFree) ? 'Available' : 'Not offered'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reviews</CardTitle>
                <CardDescription>What learners say about {mentor.name.split(' ')[0]}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Priya M.",
                      rating: 5,
                      comment: "Amazing mentor! Very patient and explains concepts clearly.",
                      date: "2 weeks ago"
                    },
                    {
                      name: "Aditya K.",
                      rating: 5,
                      comment: "Helped me understand complex topics in a simple way.",
                      date: "1 month ago"
                    },
                    {
                      name: "Kavya R.",
                      rating: 4,
                      comment: "Great session, learned a lot!",
                      date: "1 month ago"
                    }
                  ].map((review, i) => (
                    <div key={i} className="p-4 rounded-xl bg-muted/30 border border-border">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-foreground">{review.name}</p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: review.rating }).map((_, j) => (
                            <Star key={j} className="h-4 w-4 text-warning fill-warning" />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted-foreground mt-2">{review.comment}</p>
                      <p className="text-xs text-muted-foreground mt-2">{review.date}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BookingModal 
        mentor={mentor}
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />
    </DashboardLayout>
  )
}

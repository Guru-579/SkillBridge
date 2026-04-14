"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import Link from "next/link"
import { Search, Star, Calendar, CreditCard, Repeat, Heart } from "lucide-react"
import { BookingModal } from "@/components/booking-modal"
import { Mentor } from "@/lib/store"

export default function LearnerSearchPage() {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null)

  useEffect(() => {
    async function fetchMentors() {
      const { data, error } = await supabase.from('mentors').select('*')
      if (error) {
        console.error("Error fetching mentors:", error)
      } else if (data) {
        setMentors(data)
      }
      setIsLoading(false)
    }
    fetchMentors()
  }, [])

  const allSkills = [...new Set(mentors.flatMap(m => m.skills || []))]

  const filteredMentors = mentors.filter(mentor => {
    const query = searchQuery.toLowerCase()
    return (
      mentor.name.toLowerCase().includes(query) ||
      (mentor.skills || []).some((skill: string) => skill.toLowerCase().includes(query))
    )
  })

  return (
    <DashboardLayout role="learner">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Find Mentors</h1>
          <p className="text-muted-foreground mt-1">
            Search for skills and find the perfect mentor for your learning journey
          </p>
        </div>

        {/* Search Bar */}
        <Card className="border-none shadow-xl bg-gradient-to-r from-primary/5 to-accent/5">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search skills (Python, UI Design, Public Speaking...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg bg-background/50 border-2 border-primary/10 focus:border-primary/30 transition-all rounded-xl"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Popular:</span>
              {allSkills.slice(0, 6).map((skill) => (
                <button
                  key={skill}
                  onClick={() => setSearchQuery(skill)}
                  className="text-sm px-4 py-1.5 rounded-full bg-background border border-border hover:border-primary/30 hover:bg-primary/5 text-foreground transition-all font-medium"
                >
                  {skill}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <p className="font-bold text-muted-foreground uppercase tracking-widest text-xs">
              {filteredMentors.length} EXPERTS AVAILABLE
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMentors.map((mentor) => (
              <Card key={mentor.id} className="border-2 border-transparent hover:border-primary/20 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group overflow-hidden bg-card">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="relative">
                      <Avatar className="h-16 w-16 border-2 border-background shadow-md">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                          {mentor.name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-success flex items-center justify-center border-2 border-background">
                        <Star className="h-3 w-3 text-white fill-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{mentor.name}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="font-bold text-lg">{mentor.rating}</span>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(i => (
                            <Star key={i} className={`h-3 w-3 ${i <= Math.floor(mentor.rating) ? 'text-warning fill-warning' : 'text-muted'}`} />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-1 font-medium">
                          ({mentor.sessionsCompleted})
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mt-4 line-clamp-2 leading-relaxed h-10">
                    {mentor.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {(mentor.skills || []).map((skill: string) => (
                      <Badge key={skill} variant="secondary" className="px-3 py-0.5 rounded-md font-bold text-[10px] uppercase">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {/* Triple Mode Indicator */}
                  <div className="flex gap-3 mt-4 pt-4 border-t border-border/50">
                    {(mentor.price_per_session || mentor.pricePerSession) && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-primary">
                        <CreditCard className="h-3 w-3" />
                        PAID
                      </div>
                    )}
                    {(mentor.accepts_barter || mentor.acceptsBarter) && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-success">
                        <Repeat className="h-3 w-3" />
                        BARTER
                      </div>
                    )}
                    {(mentor.accepts_free || mentor.acceptsFree) && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-destructive">
                        <Heart className="h-3 w-3" />
                        FREE
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-xl font-bold border-2"
                      asChild
                    >
                      <Link href={`/dashboard/learner/mentor/${mentor.id}`}>Profile</Link>
                    </Button>
                    <Button 
                      className="flex-1 rounded-xl font-bold shadow-lg shadow-primary/20"
                      onClick={() => setSelectedMentor(mentor)}
                    >
                      Book Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredMentors.length === 0 && (
            <Card className="border-dashed border-2">
              <CardContent className="p-12 text-center">
                <Search className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="text-xl font-bold text-foreground">No matches found</h3>
                <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                  We couldn&apos;t find any mentors matching your search. Try broadening your keywords.
                </p>
                <Button 
                  variant="outline" 
                  className="mt-6 border-2 font-bold px-8"
                  onClick={() => setSearchQuery("")}
                >
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {selectedMentor && (
        <BookingModal 
          mentor={selectedMentor}
          isOpen={!!selectedMentor}
          onClose={() => setSelectedMentor(null)}
        />
      )}
    </DashboardLayout>
  )
}

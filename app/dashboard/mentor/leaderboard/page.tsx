"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award, Star, TrendingUp, Search } from "lucide-react"

export default function MentorLeaderboardPage() {
  const [mentors, setMentors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true)
      const { data, error } = await supabase
        .from('mentors')
        .select('*')
        .order('rating', { ascending: false })
      
      if (error) {
        console.error("Error fetching leaderboard:", error)
      } else if (data) {
        // Sort by a combination of rating and sessions completed for a fair ranking
        const sorted = data.sort((a, b) => {
          const scoreA = (a.rating || 0) * (a.sessionsCompleted || a.sessions_completed || 0)
          const scoreB = (b.rating || 0) * (b.sessionsCompleted || b.sessions_completed || 0)
          return scoreB - scoreA
        })
        setMentors(sorted)
      }
      setIsLoading(false)
    }
    fetchLeaderboard()
  }, [])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-8 w-8 text-warning animate-bounce" />
      case 2:
        return <Medal className="h-7 w-7 text-muted-foreground" />
      case 3:
        return <Award className="h-6 w-6 text-[#cd7f32]" />
      default:
        return <span className="h-6 w-6 flex items-center justify-center text-lg font-bold text-muted-foreground">#{rank}</span>
    }
  }

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'border-warning/50 bg-gradient-to-br from-warning/10 to-transparent shadow-xl shadow-warning/5 ring-2 ring-warning/20'
      case 2:
        return 'border-muted-foreground/30 bg-muted/40'
      case 3:
        return 'border-[#cd7f32]/40 bg-[#cd7f32]/5'
      default:
        return 'hover:border-primary/20 transition-all'
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout role="mentor">
        <div className="flex items-center justify-center h-[600px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground font-medium">Calculating rankings...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="mentor">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Badge variant="outline" className="mb-2 border-primary/30 text-primary font-bold">REAL-TIME RANKINGS</Badge>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Expert Leaderboard</h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Top performing mentors based on learner feedback and session volume
            </p>
          </div>
        </div>

        {/* Top 3 Podium */}
        <div className="grid md:grid-cols-3 gap-6 items-end">
          {mentors.slice(0, 3).map((mentor, index) => (
            <Card key={mentor.id} className={`${getRankStyle(index + 1)} ${index === 0 ? 'md:order-2 md:scale-105 z-10' : index === 1 ? 'md:order-1' : 'md:order-3'} rounded-3xl overflow-hidden border-2`}>
              <CardContent className="p-8 text-center relative">
                <div className="flex justify-center mb-6">
                  {getRankIcon(index + 1)}
                </div>
                <div className="relative inline-block mb-6">
                  <Avatar className="h-28 w-28 mx-auto ring-4 ring-background shadow-2xl">
                    <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-black">
                      {mentor.name?.split(' ').map((n:any) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {index === 0 && (
                     <div className="absolute -top-2 -right-2 h-10 w-10 bg-warning rounded-full flex items-center justify-center border-4 border-background shadow-lg">
                        <Star className="h-5 w-5 text-warning-foreground fill-warning-foreground" />
                     </div>
                  )}
                </div>
                <h3 className="text-2xl font-black text-foreground tracking-tight">{mentor.name}</h3>
                <div className="flex items-center justify-center gap-2 mt-3">
                  <div className="flex items-center gap-1 bg-warning/10 px-3 py-1 rounded-full">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    <span className="font-bold text-warning">{mentor.rating || '5.0'}</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                  {(mentor.skills || []).slice(0, 2).map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="text-[10px] font-bold uppercase tracking-wider">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-border/50">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-4xl font-black text-foreground">
                       {mentor.sessionsCompleted || mentor.sessions_completed || 0}
                    </span>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                       SESSIONS HELPED
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* List View */}
        <Card className="border-none shadow-2xl bg-card rounded-[2rem] overflow-hidden">
          <CardHeader className="p-8 border-b bg-muted/30">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">The Elite Hierarchy</CardTitle>
            <CardDescription className="text-base">Comprehensive performance metrics across the entire mentor network</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {mentors.map((mentor, index) => (
                <div
                  key={mentor.id}
                  className="flex flex-col sm:flex-row items-center gap-6 p-8 hover:bg-primary/5 transition-all group"
                >
                  <div className="w-12 flex justify-center shrink-0">
                    {getRankIcon(index + 1)}
                  </div>
                  <Avatar className="h-16 w-16 shadow-lg border-2 border-background group-hover:scale-110 transition-transform">
                    <AvatarFallback className="bg-primary/20 text-primary font-black text-lg">
                      {mentor.name?.split(' ').map((n:any) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-xl font-black text-foreground group-hover:text-primary transition-colors">{mentor.name}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2 justify-center sm:justify-start">
                      {(mentor.skills || []).map((skill: string) => (
                        <Badge key={skill} variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-primary/20">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-12 shrink-0">
                    <div className="text-center">
                      <div className="flex items-center gap-1.5 justify-center">
                        <Star className="h-5 w-5 text-warning fill-warning" />
                        <span className="text-xl font-black">{mentor.rating || '5.0'}</span>
                      </div>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">Average Rating</p>
                    </div>
                    <div className="text-center pr-4">
                      <p className="text-xl font-black">{mentor.sessionsCompleted || mentor.sessions_completed || 0}</p>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">Sessions</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}


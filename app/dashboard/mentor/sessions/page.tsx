"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { useAppStore } from "@/lib/store"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, Video, Phone, MessageCircle } from "lucide-react"
import Link from "next/link"

export default function MentorSessionsPage() {
  const { currentUser } = useAppStore()
  const [sessions, setSessions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchSessions() {
      if (!currentUser) return
      setIsLoading(true)
      const { data, error } = await supabase
        .from('session_requests')
        .select('*')
        .eq('mentor_id', currentUser.id)
        .eq('status', 'accepted')
        .order('date', { ascending: true })

      if (data && !error) {
        setSessions(data)
      }
      setIsLoading(false)
    }
    fetchSessions()
  }, [currentUser])

  const acceptedSessions = sessions

  return (
    <DashboardLayout role="mentor">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Sessions</h1>
          <p className="text-muted-foreground mt-1">
            Your confirmed learning sessions with students
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>Upcoming Sessions</CardTitle>
            </div>
            <CardDescription>
              {acceptedSessions.length} session{acceptedSessions.length !== 1 ? 's' : ''} scheduled
            </CardDescription>
          </CardHeader>
          <CardContent>
            {acceptedSessions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No upcoming sessions</p>
                <p className="text-sm">Accepted session requests will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {acceptedSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-xl border border-border bg-card"
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="h-14 w-14">
                        <AvatarFallback className="bg-success/10 text-success text-lg">
                          {session.learner_name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold text-foreground">{session.learner_name}</p>
                          <Badge variant="outline" className="text-success border-success">
                            Confirmed
                          </Badge>
                        </div>
                        <p className="text-muted-foreground">
                          {session.skill} Session
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {session.date}
                          </div>
                          <div>at {session.time}</div>
                          <Badge variant="outline" className="capitalize text-[10px]">{session.mode}</Badge>
                          {session.mode === 'paid' && <span className="font-bold text-success text-xs">₹{session.amount}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/mentor/chat?user=${session.learner_id}`}>
                        <Button variant="outline" size="sm">
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Chat
                        </Button>
                      </Link>
                      <Link href={`/call/voice/${session.id}`}>
                        <Button variant="outline" size="sm">
                          <Phone className="h-4 w-4 mr-2" />
                          Voice
                        </Button>
                      </Link>
                      <Link href={`/call/video/${session.id}`}>
                        <Button size="sm">
                          <Video className="h-4 w-4 mr-2" />
                          Video
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

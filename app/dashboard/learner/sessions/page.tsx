"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { useAppStore } from "@/lib/store"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, Video, Phone, MessageCircle, Clock, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"

export default function LearnerSessionsPage() {
  const { currentUser } = useAppStore()
  const [requests, setRequests] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchRequests() {
      if (!currentUser) return
      setIsLoading(true)
      const { data, error } = await supabase
        .from('session_requests')
        .select('*')
        .eq('learner_id', currentUser.id)
        .order('created_at', { ascending: false })

      if (data && !error) {
        setRequests(data)
      }
      setIsLoading(false)
    }
    fetchRequests()
  }, [currentUser])

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const acceptedSessions = requests.filter(r => r.status === 'accepted')
  const rejectedRequests = requests.filter(r => r.status === 'rejected')

  return (
    <DashboardLayout role="learner">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Learning Sessions</h1>
          <p className="text-muted-foreground mt-1">
            Track your scheduled and pending learning sessions
          </p>
        </div>

        {/* Upcoming Sessions */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              <CardTitle>Confirmed Sessions</CardTitle>
            </div>
            <CardDescription>
              {acceptedSessions.length} confirmed session{acceptedSessions.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {acceptedSessions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No confirmed sessions</p>
                <p className="text-sm">Your accepted sessions will appear here</p>
                <Link href="/dashboard/learner/search">
                  <Button className="mt-4">Find a Mentor</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {acceptedSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-xl border border-success/30 bg-success/5"
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="h-14 w-14">
                        <AvatarFallback className="bg-success/10 text-success text-lg">
                          {session.mentor_name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold text-foreground">{session.skill}</p>
                          <Badge className="bg-success text-success-foreground">Confirmed</Badge>
                        </div>
                        <p className="text-muted-foreground">
                          with {session.mentor_name}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {session.date}
                          </div>
                          <div>at {session.time}</div>
                          <Badge variant="outline" className="capitalize text-[10px]">{session.mode}</Badge>
                          {session.mode === 'paid' && <span className="font-bold text-success">₹{session.amount}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/learner/chat?user=${session.mentor_id}`}>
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

        {/* Pending Requests */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              <CardTitle>Pending Requests</CardTitle>
            </div>
            <CardDescription>
              {pendingRequests.length} request{pendingRequests.length !== 1 ? 's' : ''} awaiting response
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No pending requests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-warning/30 bg-warning/5"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-warning/10 text-warning">
                          {request.mentor_name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{request.skill} with {request.mentor_name}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span>{request.date} at {request.time}</span>
                          <span className="capitalize px-2 py-0.5 rounded-full bg-muted">{request.mode}</span>
                          {request.mode === 'paid' && <span className="text-foreground font-bold">₹{request.amount}</span>}
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-warning/10 text-warning border-warning/30">
                      Pending
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rejected Requests */}
        {rejectedRequests.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-destructive" />
                <CardTitle>Rejected Requests</CardTitle>
              </div>
              <CardDescription>
                Consider requesting a session with another mentor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {rejectedRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-destructive/30 bg-destructive/5"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-destructive/10 text-destructive">
                          {request.mentor_name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{request.skill} with {request.mentor_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {request.date} at {request.time}
                        </p>
                      </div>
                    </div>
                    <Link href="/dashboard/learner/search">
                      <Button variant="outline" size="sm">
                        Find Another Mentor
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}

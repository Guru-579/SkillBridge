"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { 
  Star, 
  Calendar, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  MessageCircle,
  Video,
  Bell,
  Mail
} from "lucide-react"
import Link from "next/link"
import { SkillPassport } from "@/components/skill-passport"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { toast } from "sonner"

export default function MentorDashboardPage() {
  const { currentUser } = useAppStore()
  const [requests, setRequests] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [mentorProfile, setMentorProfile] = useState<any>(null)

  const fetchDashboardData = async () => {
    if (!currentUser) return
    setIsLoading(true)
    
    // Fetch mentor profile for rating
    const { data: profile } = await supabase
      .from('mentors')
      .select('*')
      .eq('id', currentUser.id)
      .single()
      
    if (profile) setMentorProfile(profile)

    // Fetch requests
    const { data: reqs, error: reqError } = await supabase
      .from('session_requests')
      .select('*')
      .eq('mentor_id', currentUser.id)
      .order('created_at', { ascending: false })

    // Fetch notifications
    const { data: notifs, error: notifError } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (reqs && !reqError) {
      setRequests(reqs)
    }
    if (notifs && !notifError) {
      setNotifications(notifs)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()

    if (!currentUser) return

    const channel = supabase
      .channel('mentor_dashboard_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${currentUser.id}`,
        },
        () => {
          fetchDashboardData()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'session_requests',
          filter: `mentor_id=eq.${currentUser.id}`,
        },
        () => {
          fetchDashboardData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser])

  const handleStatusUpdate = async (id: string, status: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('session_requests')
      .update({ status })
      .eq('id', id)

    if (error) {
      toast.error(`Failed to ${status} session: ` + error.message)
    } else {
      toast.success(`Session ${status} successfully!`)
      fetchDashboardData()
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const acceptedSessions = requests.filter(r => r.status === 'accepted')

  return (
    <DashboardLayout role="mentor">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">
              Welcome back, {currentUser?.name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              Here's your mentorship overview for today.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-none shadow-lg bg-gradient-to-br from-warning/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Global Rating</p>
                  <p className="text-3xl font-black text-foreground mt-1">{mentorProfile?.rating || '5.0'}</p>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-warning/10 flex items-center justify-center">
                  <Star className="h-8 w-8 text-warning fill-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">New Requests</p>
                  <p className="text-3xl font-black text-foreground mt-1">{pendingRequests.length}</p>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Clock className="h-8 w-8 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-gradient-to-br from-success/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Confirmed</p>
                  <p className="text-3xl font-black text-foreground mt-1">{acceptedSessions.length}</p>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-success/10 flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-gradient-to-br from-accent/5 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Monthly Revenue</p>
                  <p className="text-3xl font-black text-foreground mt-1">₹{currentUser?.earnings || 0}</p>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Skill Passport - Taking 1 column */}
          <div className="lg:col-span-1">
            <SkillPassport 
              name={currentUser?.name || ""} 
              skills={currentUser?.skillStats || []} 
            />
          </div>

          <div className="lg:col-span-2 space-y-8">
            {/* Session Requests */}
            <Card className="border-none shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold">Pending Approvals</CardTitle>
                  <CardDescription>Review and respond to new requests</CardDescription>
                </div>
                {pendingRequests.length > 0 && <Badge variant="secondary" className="h-6 font-bold">{pendingRequests.length} NEW</Badge>}
              </CardHeader>
              <CardContent>
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">All caught up! No pending requests.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.slice(0, 3).map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between p-5 rounded-2xl border-2 border-border hover:border-primary/20 transition-all bg-card shadow-sm"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                              {request.learner_name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold text-foreground">{request.learner_name}</p>
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-muted-foreground">Wants:</span>
                              <Badge variant="outline" className="text-primary font-bold bg-primary/5">{request.skill}</Badge>
                              <Badge className={cn(
                                "text-[10px] font-black uppercase",
                                request.mode === 'paid' ? "bg-primary" : request.mode === 'barter' ? "bg-success" : "bg-destructive"
                              )}>
                                {request.mode}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 font-medium">
                              {request.date} at {request.time}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatusUpdate(request.id, 'rejected')}
                            className="text-destructive hover:bg-destructive/10 font-bold h-10 px-4 rounded-xl"
                          >
                            Decline
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(request.id, 'accepted')}
                            className="font-bold h-10 px-6 rounded-xl shadow-md"
                          >
                            Accept
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Notifications */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold">Recent Updates</CardTitle>
                    <CardDescription>Latest notifications and activity</CardDescription>
                  </div>
                  <Bell className="h-5 w-5 text-muted-foreground/30" />
                </div>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed">
                    <Bell className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No recent updates.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.slice(0, 4).map((notification) => (
                      <div
                        key={notification.id}
                        className="flex items-start gap-4 p-4 rounded-2xl border border-border/50 bg-accent/5 hover:bg-accent/10 transition-colors cursor-pointer"
                        onClick={() => notification.link && router.push(notification.link)}
                      >
                        <div className={`mt-1 h-9 w-9 rounded-xl flex items-center justify-center ${
                          notification.type === 'session_request' 
                            ? 'bg-primary/10 text-primary' 
                            : 'bg-accent/10 text-accent'
                        }`}>
                          {notification.type === 'session_request' ? <Clock className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-foreground leading-snug">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(notification.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Sessions */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold">Confirmed Roadmap</CardTitle>
                    <CardDescription>Your upcoming scheduled sessions</CardDescription>
                  </div>
                  <Link href="/dashboard/mentor/sessions">
                    <Button variant="ghost" size="sm" className="font-bold">Full Schedule</Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {acceptedSessions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed">
                    <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No sessions scheduled for today.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {acceptedSessions.slice(0, 3).map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-5 rounded-2xl border-2 border-border bg-gradient-to-r from-success/5 to-transparent"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-success text-success-foreground font-bold">
                              {session.learner_name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold text-foreground">{session.learner_name}</p>
                            <p className="text-sm font-medium text-muted-foreground">
                              {session.skill} • {session.mode.toUpperCase()}
                            </p>
                            <p className="text-xs font-bold text-success mt-1">
                              {session.date} at {session.time}
                            </p>
                          </div>
                        </div>
                        <Link href="/call">
                          <Button size="sm" variant="outline" className="rounded-lg font-bold border-2 hover:bg-success hover:text-white hover:border-success transition-all">
                            JOIN CALL
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import { 
  Star, 
  Calendar, 
  Search,
  Bell,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Bot
} from "lucide-react"
import Link from "next/link"

import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { toast } from "sonner"

export default function LearnerDashboardPage() {
  const { currentUser } = useAppStore()
  const [sessionRequests, setSessionRequests] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [mentors, setMentors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  async function fetchDashboardData() {
    if (!currentUser) return
    setIsLoading(true)

    // Fetch requests
    const { data: reqs } = await supabase
      .from('session_requests')
      .select('*')
      .eq('learner_id', currentUser.id)
      .order('created_at', { ascending: false })

    // Fetch mentors
    const { data: mnts } = await supabase
      .from('mentors')
      .select('*')
      .limit(6)

    // Fetch notifications
    const { data: notifs } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (reqs) setSessionRequests(reqs)
    if (mnts) setMentors(mnts)
    if (notifs) setNotifications(notifs)
    
    setIsLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()

    if (!currentUser) return

    // Real-time listener specifically for this page's data refreshes
    const channel = supabase
      .channel('learner_dashboard_updates')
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
          event: '*',
          schema: 'public',
          table: 'session_requests',
          filter: `learner_id=eq.${currentUser.id}`,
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

  const myRequests = sessionRequests
  const pendingRequests = myRequests.filter(r => r.status === 'pending')
  const acceptedSessions = myRequests.filter(r => r.status === 'accepted')
  const myNotifications = notifications.filter(n => !n.read)

  return (
    <DashboardLayout role="learner">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {currentUser?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Ready to learn something new today?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Available Mentors</p>
                  <p className="text-2xl font-bold text-foreground">{mentors.length}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Search className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Requests</p>
                  <p className="text-2xl font-bold text-foreground">{pendingRequests.length}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming Sessions</p>
                  <p className="text-2xl font-bold text-foreground">{acceptedSessions.length}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Notifications</p>
                  <p className="text-2xl font-bold text-foreground">{myNotifications.length}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <Bell className="h-6 w-6 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with these common tasks</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Link href="/dashboard/learner/search">
                <Button variant="outline" className="w-full justify-start">
                  <Search className="mr-2 h-4 w-4" />
                  Find a Mentor
                  <ArrowRight className="ml-auto h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard/learner/sessions">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="mr-2 h-4 w-4" />
                  View My Sessions
                  {acceptedSessions.length > 0 && (
                    <Badge className="ml-auto">{acceptedSessions.length}</Badge>
                  )}
                </Button>
              </Link>
              <Link href="/dashboard/learner/skillbot">
                <Button variant="outline" className="w-full justify-start">
                  <Bot className="mr-2 h-4 w-4" />
                  Ask SkillBot
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Notifications</CardTitle>
              <CardDescription>Updates on your learning journey</CardDescription>
            </CardHeader>
            <CardContent>
              {myNotifications.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No new notifications</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myNotifications.slice(0, 4).map((notification) => (
                    <div
                      key={notification.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-accent/50 border border-border/50 hover:bg-accent transition-colors cursor-pointer"
                      onClick={() => notification.link && router.push(notification.link)}
                    >
                      <div className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center ${
                        notification.type === 'session_accepted' 
                          ? 'bg-success/10 text-success' 
                          : notification.type === 'session_rejected'
                          ? 'bg-destructive/10 text-destructive'
                          : 'bg-primary/10 text-primary'
                      }`}>
                        {notification.type === 'session_accepted' && <CheckCircle className="h-4 w-4" />}
                        {notification.type === 'session_rejected' && <XCircle className="h-4 w-4" />}
                        {notification.type === 'new_message' && <Mail className="h-4 w-4" />}
                        {notification.type === 'session_request' && <Clock className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground font-medium leading-tight">{notification.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Featured Mentors */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Featured Mentors</CardTitle>
                <CardDescription>Top-rated mentors ready to help you learn</CardDescription>
              </div>
              <Link href="/dashboard/learner/search">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mentors.slice(0, 3).map((mentor) => (
                <Card key={mentor.id} className="bg-muted/30 border-border hover:border-primary/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {mentor.name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{mentor.name}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="h-3 w-3 text-warning fill-warning" />
                          <span className="text-sm font-medium">{mentor.rating}</span>
                          <span className="text-xs text-muted-foreground">({mentor.sessionsCompleted})</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {mentor.skills.slice(0, 2).map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <Link href={`/dashboard/learner/mentor/${mentor.id}`}>
                      <Button variant="outline" size="sm" className="w-full mt-3">
                        View Profile
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* My Sessions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Learning Sessions</CardTitle>
                <CardDescription>Your scheduled and pending sessions</CardDescription>
              </div>
              <Link href="/dashboard/learner/sessions">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {myRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No sessions yet</p>
                <Link href="/dashboard/learner/search">
                  <Button variant="outline" size="sm" className="mt-3">
                    Find a Mentor
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myRequests.slice(0, 3).map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className={`${
                          request.status === 'accepted' 
                            ? 'bg-success/10 text-success'
                            : request.status === 'rejected'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-warning/10 text-warning'
                        }`}>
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
                    <Badge 
                      variant={request.status === 'accepted' ? 'default' : request.status === 'rejected' ? 'destructive' : 'secondary'}
                      className={request.status === 'accepted' ? 'bg-success text-success-foreground' : ''}
                    >
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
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

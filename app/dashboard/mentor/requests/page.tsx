"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { supabase } from "@/supabaseClient"
import { useAppStore } from "@/lib/store"
import { CheckCircle, XCircle, Clock, Calendar } from "lucide-react"
import { toast } from "sonner"

export default function MentorRequestsPage() {
  const { currentUser } = useAppStore()
  const [requests, setRequests] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchRequests = async () => {
    if (!currentUser) return
    setIsLoading(true)
    const { data, error } = await supabase
      .from('session_requests')
      .select('*')
      .eq('mentor_id', currentUser.id)
      .order('created_at', { ascending: false })

    if (data && !error) {
      setRequests(data)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    fetchRequests()

    if (!currentUser) return

    const channel = supabase
      .channel('mentor_requests_sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'session_requests',
          filter: `mentor_id=eq.${currentUser.id}`,
        },
        () => {
          fetchRequests()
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
      // Create notification for learner
      const request = requests.find(r => r.id === id)
      if (request) {
        await supabase
          .from('notifications')
          .insert([{
            user_id: request.learner_id,
            type: status === 'accepted' ? 'session_accepted' : 'session_rejected',
            message: status === 'accepted' 
              ? `Your session request for ${request.skill} was accepted by ${request.mentor_name}!`
              : `Your session request for ${request.skill} was declined by ${request.mentor_name}.`,
            link: '/dashboard/learner/sessions'
          }])
      }

      toast.success(`Session ${status} successfully!`)
      fetchRequests()
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const processedRequests = requests.filter(r => r.status !== 'pending')

  return (
    <DashboardLayout role="mentor">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Session Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage incoming session requests from learners
          </p>
        </div>

        {/* Pending Requests */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <CardTitle>Pending Requests</CardTitle>
            </div>
            <CardDescription>
              {pendingRequests.length} request{pendingRequests.length !== 1 ? 's' : ''} waiting for your response
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No pending requests</p>
                <p className="text-sm">New session requests will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="h-14 w-14">
                        <AvatarFallback className="bg-primary/10 text-primary text-lg">
                          {request.learner_name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-lg font-semibold text-foreground">{request.learner_name}</p>
                        <p className="text-muted-foreground">
                          Wants to learn <span className="text-primary font-medium">{request.skill}</span>
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {request.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {request.time}
                          </div>
                          <Badge variant="outline" className="capitalize text-[10px]">{request.mode}</Badge>
                          {request.mode === 'paid' && <span className="font-bold text-success text-xs">₹{request.amount}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col lg:flex-row">
                      <Button
                        variant="outline"
                        onClick={() => handleStatusUpdate(request.id, 'rejected')}
                        className="flex-1 sm:w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        onClick={() => handleStatusUpdate(request.id, 'accepted')}
                        className="flex-1 sm:w-full"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Processed Requests */}
        {processedRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Previously processed requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {processedRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-muted">
                          {request.learner_name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{request.learner_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {request.skill} - {request.date} at {request.time}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={request.status === 'accepted' ? 'default' : 'destructive'}
                      className={request.status === 'accepted' ? 'bg-success text-success-foreground' : ''}
                    >
                      {request.status === 'accepted' ? 'Accepted' : 'Rejected'}
                    </Badge>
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

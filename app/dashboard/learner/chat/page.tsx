"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ChatInterface } from "@/components/chat-interface"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAppStore, type User } from "@/lib/store"
import { Search, MessageCircle, Star } from "lucide-react"
import { supabase } from "@/supabaseClient"

export default function LearnerChatPage() {
  const { currentUser } = useAppStore()
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [connectedMentors, setConnectedMentors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return

    const fetchConnectedMentors = async () => {
      setIsLoading(true)
      // 1. Get all accepted session requests for this learner
      const { data: sessions, error: sessionError } = await supabase
        .from('session_requests')
        .select('mentor_id, mentor_name')
        .eq('learner_id', currentUser.id)
        .eq('status', 'accepted')

      if (sessionError) {
        console.error("Error fetching sessions:", sessionError)
        setIsLoading(false)
        return
      }

      // 2. Extract unique mentor IDs
      const uniqueMentorIds = Array.from(new Set(sessions.map(s => s.mentor_id)))

      if (uniqueMentorIds.length === 0) {
        setIsLoading(false)
        return
      }

      // 3. Fetch detailed mentor info for these IDs
      const { data: mentors, error: mentorError } = await supabase
        .from('mentors')
        .select('*')
        .in('id', uniqueMentorIds)

      if (mentorError) {
        console.error("Error fetching mentors:", mentorError)
      } else if (mentors) {
        setConnectedMentors(mentors)
      }
      setIsLoading(false)
    }

    fetchConnectedMentors()
  }, [currentUser])

  const filteredMentors = connectedMentors.filter(m =>
    m.name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <DashboardLayout role="learner">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Messages</h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Coordinate with your expert mentors
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Contacts List */}
          <Card className="lg:col-span-1 border-none shadow-xl overflow-hidden">
            <CardHeader className="pb-3 border-b bg-muted/30">
              <CardTitle className="text-xl font-bold">My Mentors</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search mentors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-11 rounded-xl border-2"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : filteredMentors.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-10" />
                  <p className="font-medium">No active connections</p>
                  <p className="text-sm px-6 mt-1">Book and get a session accepted to start chatting!</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredMentors.map((mentor) => {
                    const isSelected = selectedUser?.id === mentor.id

                    return (
                      <button
                        key={mentor.id}
                        onClick={() => setSelectedUser(mentor)}
                        className={`w-full flex items-center gap-4 p-5 hover:bg-primary/5 transition-all text-left relative ${
                          isSelected ? 'bg-primary/10 border-r-4 border-r-primary' : ''
                        }`}
                      >
                        <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">
                            {mentor.name?.split(' ').map((n: string) => n[0]).join('') || 'M'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-bold text-foreground truncate">{mentor.name}</p>
                            <div className="flex items-center gap-1 bg-warning/10 px-2 py-0.5 rounded-full">
                              <Star className="h-3 w-3 text-warning fill-warning" />
                              <span className="text-[10px] font-bold text-warning">{mentor.rating || '5.0'}</span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {mentor.title || 'Expert Mentor'}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <ChatInterface chatPartner={selectedUser} key={selectedUser.id} />
            ) : (
              <Card className="h-[600px] flex items-center justify-center border-none shadow-xl bg-muted/10 border-2 border-dashed">
                <div className="text-center text-muted-foreground max-w-sm px-6">
                  <div className="h-24 w-24 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MessageCircle className="h-12 w-12 text-primary opacity-40" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Your Conversations</h3>
                  <p className="text-sm leading-relaxed">
                    Select a mentor from the list to view your message history and start chatting in real-time.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

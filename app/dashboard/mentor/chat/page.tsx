"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ChatInterface } from "@/components/chat-interface"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAppStore, type User } from "@/lib/store"
import { Search, MessageCircle, Users } from "lucide-react"
import { supabase } from "@/supabaseClient"

export default function MentorChatPage() {
  const { currentUser } = useAppStore()
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [connectedLearners, setConnectedLearners] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return

    const fetchConnectedLearners = async () => {
      setIsLoading(true)
      // 1. Get all accepted sessions for this mentor
      const { data: sessions, error: sessionError } = await supabase
        .from('session_requests')
        .select('learner_id, learner_name')
        .eq('mentor_id', currentUser.id)
        .eq('status', 'accepted')

      if (sessionError) {
        console.error("Error fetching sessions:", sessionError)
        setIsLoading(false)
        return
      }

      // 2. Extract unique learner IDs/Details
      const uniqueLearners = Array.from(new Set(sessions.map(s => s.learner_id)))
        .map(id => {
          const firstSession = sessions.find(s => s.learner_id === id)
          return {
            id,
            name: firstSession?.learner_name,
            role: 'learner'
          }
        })

      setConnectedLearners(uniqueLearners)
      setIsLoading(false)
    }

    fetchConnectedLearners()
  }, [currentUser])

  const filteredLearners = connectedLearners.filter(l =>
    l.name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <DashboardLayout role="mentor">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Messages</h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Support your learners on their journey
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Contacts List */}
          <Card className="lg:col-span-1 border-none shadow-xl overflow-hidden">
            <CardHeader className="pb-3 border-b bg-muted/30">
              <CardTitle className="text-xl font-bold">Conversations</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search learners..."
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
              ) : filteredLearners.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-10" />
                  <p className="font-medium">No active learners</p>
                  <p className="text-sm px-6 mt-1">Accept requests to start conversations!</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredLearners.map((learner) => {
                    const isSelected = selectedUser?.id === learner.id

                    return (
                      <button
                        key={learner.id}
                        onClick={() => setSelectedUser(learner)}
                        className={`w-full flex items-center gap-4 p-5 hover:bg-primary/5 transition-all text-left relative ${
                          isSelected ? 'bg-primary/10 border-r-4 border-r-primary' : ''
                        }`}
                      >
                        <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">
                            {learner.name?.split(' ').map((n: string) => n[0]).join('') || 'L'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-bold text-foreground truncate">{learner.name}</p>
                            <Badge variant="outline" className="text-[10px] bg-primary/5 border-primary/20">Learner</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {learner.email}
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
                  <h3 className="text-2xl font-bold text-foreground mb-2">Mentor Chat</h3>
                  <p className="text-sm leading-relaxed">
                    Select a learner from your confirmed sessions to start collaborating in real-time.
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

import { supabase } from "@/supabaseClient"
import { useState, useEffect, useRef } from "react"
import { useAppStore, type User } from "@/lib/store"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Send, Phone, Video, MoreVertical, Check, CheckCheck } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

interface ChatInterfaceProps {
  chatPartner: User
  sessionId?: string
}

export function ChatInterface({ chatPartner, sessionId }: ChatInterfaceProps) {
  const { currentUser } = useAppStore()
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [partnerTyping, setPartnerTyping] = useState(false)
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(sessionId)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch active session if not provided
  useEffect(() => {
    if (sessionId || !currentUser || !chatPartner) {
      if (sessionId) setActiveSessionId(sessionId)
      return
    }

    const fetchActiveSession = async () => {
      const { data } = await supabase
        .from('session_requests')
        .select('id')
        .or(`and(learner_id.eq.${currentUser.id},mentor_id.eq.${chatPartner.id}),and(learner_id.eq.${chatPartner.id},mentor_id.eq.${currentUser.id})`)
        .eq('status', 'accepted')
        .order('created_at', { ascending: false })
        .limit(1)

      if (data && data.length > 0) {
        setActiveSessionId(data[0].id)
      }
    }

    fetchActiveSession()
  }, [sessionId, currentUser, chatPartner])

  // Fetch initial messages and subscribe to real-time updates
  useEffect(() => {
    if (!currentUser || !chatPartner) return

    const fetchMessages = async () => {
      setIsLoading(true)
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${chatPartner.id}),and(sender_id.eq.${chatPartner.id},receiver_id.eq.${currentUser.id})`)
        .order('created_at', { ascending: true })

      if (data && !error) {
        setMessages(data)
      }
      setIsLoading(false)
    }

    fetchMessages()

    const channel = supabase
      .channel(`chat:${currentUser.id}-${chatPartner.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${chatPartner.id}`,
        },
        (payload) => {
          if (payload.new.receiver_id === currentUser.id) {
            setMessages(prev => {
              const exists = prev.some(m => m.id === payload.new.id)
              if (exists) return prev
              return [...prev, payload.new].sort((a, b) => 
                new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
              )
            })
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${currentUser.id}`,
        },
        (payload) => {
          if (payload.new.receiver_id === chatPartner.id) {
            setMessages(prev => {
              const exists = prev.some(m => m.id === payload.new.id)
              if (exists) return prev
              return [...prev, payload.new].sort((a, b) => 
                new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
              )
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser, chatPartner])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentUser || !chatPartner) return

    const messageContent = newMessage.trim()
    setNewMessage("")

    const { data, error } = await supabase
      .from('messages')
      .insert([{
        sender_id: currentUser.id,
        receiver_id: chatPartner.id,
        content: messageContent,
        session_id: sessionId || activeSessionId
      }])
      .select()
      .single()

    if (error) {
      console.error("Error sending message:", error)
    } else if (data) {
      // Create notification for receiver
      await supabase
        .from('notifications')
        .insert([{
          user_id: chatPartner.id,
          type: 'new_message',
          message: `New message from ${currentUser.name}: ${messageContent.length > 30 ? messageContent.substring(0, 30) + '...' : messageContent}`,
          link: `/dashboard/${currentUser.role === 'mentor' ? 'learner' : 'mentor'}/chat?user=${currentUser.id}`
        }])
    }
  }

  const handleTyping = (value: string) => {
    setNewMessage(value)
    // Typing indicators could be implemented with Supabase Broadcast if needed
  }

  return (
    <Card className="h-[600px] flex flex-col">
      {/* Chat Header */}
      <CardHeader className="border-b flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {chatPartner.name?.split(" ").map((n) => n[0]).join("") || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">{chatPartner.name}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {partnerTyping ? (
                  <span className="text-primary">typing...</span>
                ) : (
                  "Online"
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Link href={`/call/voice/${activeSessionId || "general"}`}>
              <Button variant="ghost" size="icon">
                <Phone className="h-5 w-5" />
              </Button>
            </Link>
            <Link href={`/call/video/${activeSessionId || "general"}`}>
              <Button variant="ghost" size="icon">
                <Video className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.sender_id === currentUser?.id
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                      isOwn
                        ? "bg-primary text-primary-foreground rounded-br-md shadow-md"
                        : "bg-muted text-foreground rounded-bl-md border border-border"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                    <div className={`flex items-center justify-end gap-1 mt-1 ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      <span className="text-[10px]">
                        {format(new Date(message.created_at), "p")}
                      </span>
                      {isOwn && (
                        message.seen ? (
                          <CheckCheck className="h-3 w-3" />
                        ) : (
                          <Check className="h-3 w-3" />
                        )
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </CardContent>

      {/* Input */}
      <div className="p-4 border-t flex-shrink-0 bg-card">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 rounded-xl h-11 border-2 focus-visible:ring-primary shadow-sm"
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={!newMessage.trim()}
            className="h-11 w-11 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
          >
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </Card>
  )
}

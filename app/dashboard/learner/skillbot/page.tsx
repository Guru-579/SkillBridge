"use client"

import { useState, useRef, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import { Bot, Send, Star, Calendar, Sparkles, User } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/supabaseClient"

interface ChatMessage {
  id: string
  role: 'user' | 'bot'
  content: string
  mentorCards?: any[]
  timestamp: Date
}

export default function SkillBotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'bot',
      content: "Hi! I'm SkillBot, your personal learning assistant. I can help you find mentors for any skill. What would you like to learn today?",
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const findMentorsForQuery = async (query: string) => {
    const lowerQuery = query.toLowerCase()
    
    // Fetch all mentors and filter in JS for a flexible semantic search in the prototype
    const { data: allMentors } = await supabase.from('mentors').select('*')
    
    if (!allMentors) return []

    return allMentors.filter(m => {
      const skills = (m.skills || []).map((s: string) => s.toLowerCase())
      // Check if any word in the query matches a skill
      return skills.some((skill: string) => 
        lowerQuery.includes(skill) || 
        skill.split(' ').some(word => lowerQuery.includes(word))
      )
    })
  }

  const generateBotResponse = async (userMessage: string): Promise<{ content: string; mentorCards?: any[] }> => {
    const lowerMessage = userMessage.toLowerCase()

    // Check for skill-related queries first
    const learnKeywords = ['learn', 'teach', 'mentor', 'help with', 'how to', 'want to', 'looking for', 'find']
    const isLearningQuery = learnKeywords.some(k => lowerMessage.includes(k))

    const matchedMentors = await findMentorsForQuery(lowerMessage)

    if (matchedMentors.length > 0) {
      return {
        content: `I found ${matchedMentors.length} expert${matchedMentors.length > 1 ? 's' : ''} who match your interest! These mentors have a proven track record in the skills you're looking for. Who would you like to connect with?`,
        mentorCards: matchedMentors
      }
    }

    // Check for booking questions
    if (lowerMessage.includes('book') || lowerMessage.includes('session') || lowerMessage.includes('schedule')) {
      return {
        content: "Booking a session is easy! \n\n1. Visit the 'Find Mentors' tab.\n2. Pick a mentor who fits your needs.\n3. Click 'Book Session' to see their availability.\n\nOnce they accept, you'll receive a notification and can start chatting or calling!"
      }
    }

    // Greetings & Fallbacks
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return {
        content: "Hi there! I'm your AI Learning Assistant. I can help you find mentors for any skill—from Python coding to Guitar. What's on your mind today?"
      }
    }

    if (isLearningQuery) {
      return {
        content: "I'd love to help you find a mentor! Could you be more specific about the skill? For example, are you interested in 'UI Design', 'Data Science', or maybe 'Public Speaking'?"
      }
    }

    return {
      content: "I'm here to guide your learning journey. You can ask me to find mentors for specific skills, or ask how the platform works. What should we explore first?"
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    // Simulate typing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000))

    const response = await generateBotResponse(userMessage.content)

    const botMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'bot',
      content: response.content,
      mentorCards: response.mentorCards,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, botMessage])
    setIsTyping(false)
  }

  const quickPrompts = [
    "I want to learn Python",
    "How do I book a session?",
    "What skills are available?",
    "Help me with UI design"
  ]

  return (
    <DashboardLayout role="learner">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Bot className="h-6 w-6 text-primary-foreground" />
            </div>
            SkillBot
          </h1>
          <p className="text-muted-foreground mt-1">
            Your AI-powered learning assistant
          </p>
        </div>

        <Card className="h-[calc(100vh-280px)] min-h-[500px] flex flex-col">
          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  <div className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {message.role === 'bot' && (
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          <Bot className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted text-foreground rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">{message.content}</p>
                    </div>
                    {message.role === 'user' && (
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-accent">
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>

                  {/* Mentor Cards */}
                  {message.mentorCards && message.mentorCards.length > 0 && (
                    <div className="mt-4 ml-11 grid gap-3 max-w-lg">
                      {message.mentorCards.map((mentor) => (
                        <Card key={mentor.id} className="bg-card border-border hover:border-primary/50 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <Avatar className="h-12 w-12">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {mentor.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <p className="font-semibold text-foreground">{mentor.name}</p>
                                  <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 text-warning fill-warning" />
                                    <span className="text-sm font-medium">{mentor.rating}</span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {mentor.skills.map((skill) => (
                                    <Badge key={skill} variant="secondary" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                                <div className="flex gap-2 mt-3">
                                  <Link href={`/dashboard/learner/mentor/${mentor.id}`} className="flex-1">
                                    <Button variant="outline" size="sm" className="w-full text-xs">
                                      View Profile
                                    </Button>
                                  </Link>
                                  <Link href={`/dashboard/learner/book/${mentor.id}`} className="flex-1">
                                    <Button size="sm" className="w-full text-xs">
                                      <Calendar className="h-3 w-3 mr-1" />
                                      Book
                                    </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </CardContent>

          {/* Quick Prompts */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Quick prompts:</p>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80 transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-border">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                placeholder="Ask SkillBot anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1"
                disabled={isTyping}
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping}>
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

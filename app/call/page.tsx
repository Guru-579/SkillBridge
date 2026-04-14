"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Camera, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  PhoneOff, 
  MessageSquare, 
  Users, 
  Monitor, 
  MoreVertical,
  Send,
  Sparkles,
  Clock,
  Layout
} from "lucide-react"
import Link from "next/link"

export default function VideoCallPage() {
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [chatMessage, setChatMessage] = useState("")
  const [timeLeft, setTimeLeft] = useState(3600) // 1 hour in seconds
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="h-screen w-full bg-slate-950 text-white flex flex-col overflow-hidden">
      {/* Top Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">Python: Advanced Algorithms</h1>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
              <Badge variant="outline" className="h-4 text-[10px] border-primary/50 text-primary uppercase font-bold">LIVE SESSION</Badge>
              with Arjun Sharma
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-xl border border-white/5">
            <Clock className="h-4 w-4 text-primary animate-pulse" />
            <span className="font-mono font-bold tracking-tighter text-lg">{formatTime(timeLeft)}</span>
          </div>
          <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Call Grid */}
        <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-4 h-full relative">
          {/* Mentor View (Self) */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 border-2 border-primary/20 shadow-2xl group transition-all">
            {!isVideoOff ? (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="h-32 w-32 border-4 border-primary shadow-2xl">
                    <AvatarFallback className="text-4xl font-bold bg-primary/10 text-primary">RM</AvatarFallback>
                  </Avatar>
                  <p className="font-bold text-xl">Rohan Mehta (Mentor)</p>
                </div>
              </div>
            ) : (
              <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                <VideoOff className="h-20 w-20 text-white/10" />
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold ring-1 ring-white/10">
              YOU (MENTOR)
            </div>
            {isMuted && (
              <div className="absolute top-4 right-4 bg-destructive px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter">
                MUTED
              </div>
            )}
          </div>

          {/* Learner View */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white/5 shadow-xl group transition-all">
            <div className="w-full h-full bg-gradient-to-tr from-slate-900 to-slate-800 flex items-center justify-center">
               <div className="flex flex-col items-center gap-4">
                  <Avatar className="h-32 w-32 border-4 border-slate-700">
                    <AvatarFallback className="text-4xl font-bold">AS</AvatarFallback>
                  </Avatar>
                  <p className="font-bold text-xl text-white/80">Arjun Sharma (Learner)</p>
                </div>
            </div>
            <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold ring-1 ring-white/10 uppercase tracking-wider">
              Arjun Sharma
            </div>
          </div>

          {/* Screen Share Mock Overlay */}
          <div className="absolute bottom-10 right-10 w-48 h-28 rounded-xl overflow-hidden border-2 border-white/10 shadow-2xl bg-slate-900 hidden md:flex items-center justify-center group cursor-pointer hover:scale-105 transition-all">
             <div className="flex flex-col items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                <Monitor className="h-8 w-8 text-primary" />
                <p className="text-[10px] font-bold">SHARE SCREEN</p>
             </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className={`transition-all duration-500 ease-in-out border-l border-white/10 bg-slate-900/80 backdrop-blur-xl flex flex-col ${isSidebarOpen ? 'w-80' : 'w-0 opacity-0 overflow-hidden'}`}>
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              In-Session Chat
            </h3>
            <span className="bg-primary/20 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">3 MESSAGES</span>
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto font-sans">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Arjun Sharma • 14:05</p>
              <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-none text-sm leading-relaxed">
                Hey Rohan, can we look at the Big O analysis for the merge sort again?
              </div>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-[10px] font-bold text-primary uppercase">You • 14:06</p>
              <div className="bg-primary p-3 rounded-2xl rounded-tr-none text-sm leading-relaxed text-primary-foreground">
                Definitely! I&apos;ll pull up the whiteboard in a second.
              </div>
            </div>
             <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Arjun Sharma • 14:06</p>
              <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-none text-sm leading-relaxed">
                Perfect, thanks!
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950/50">
            <div className="relative">
              <Input 
                placeholder="Send a message..." 
                className="bg-slate-800/50 border-white/10 h-10 pr-10 rounded-xl focus-visible:ring-primary"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <Button size="icon" variant="ghost" className="absolute right-1 top-1 h-8 w-8 hover:bg-primary/10">
                <Send className="h-4 w-4 text-primary" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="h-24 px-8 flex items-center justify-center gap-4 bg-slate-950/80 border-t border-white/10 backdrop-blur-2xl">
        <div className="flex-1 hidden md:flex items-center gap-6">
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-12 w-12 rounded-2xl">
              <Users className="h-6 w-6 text-white/70" />
           </Button>
           <Button 
            variant="ghost" 
            size="icon" 
            className="hover:bg-white/5 h-12 w-12 rounded-2xl"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
              <MessageSquare className="h-6 w-6 text-white/70" />
           </Button>
        </div>

        <div className="flex items-center gap-4">
          <Button 
            size="icon" 
            variant="outline" 
            className={`h-14 w-14 rounded-2xl border-2 transition-all duration-300 ${isMuted ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-slate-800 border-white/10 hover:border-white/20'}`}
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          <Button 
            size="icon" 
            variant="outline" 
            className={`h-14 w-14 rounded-2xl border-2 transition-all duration-300 ${isVideoOff ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-slate-800 border-white/10 hover:border-white/20'}`}
            onClick={() => setIsVideoOff(!isVideoOff)}
          >
            {isVideoOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
          </Button>

          <Link href="/dashboard/mentor">
            <Button size="lg" variant="destructive" className="h-14 px-8 rounded-2xl font-bold shadow-2xl shadow-destructive/20 ml-4">
              <PhoneOff className="h-6 w-6 mr-3" />
              END SESSION
            </Button>
          </Link>
        </div>

        <div className="flex-1 hidden md:flex items-center justify-end gap-6">
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-12 w-12 rounded-2xl">
              <Monitor className="h-6 w-6 text-white/70" />
           </Button>
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-12 w-12 rounded-2xl">
              <Layout className="h-6 w-6 text-white/70" />
           </Button>
        </div>
      </div>
    </div>
  )
}

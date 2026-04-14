"use client"

import { use, useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Script from "next/script"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { supabase } from "@/supabaseClient"
import { useAppStore } from "@/lib/store"
import { format } from "date-fns"
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  PhoneOff, 
  Monitor, 
  MessageSquare,
  Users,
  Settings,
  Maximize2,
  Send,
  Sparkles,
  Clock,
  Layout,
  MoreVertical
} from "lucide-react"

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function VideoCallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { currentUser } = useAppStore()
  
  const [session, setSession] = useState<any>(null)
  const [partner, setPartner] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [chatMessage, setChatMessage] = useState("")
  
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [isConnecting, setIsConnecting] = useState(true)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isJitsiReady, setIsJitsiReady] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const jitsiApiRef = useRef<any>(null)
  const jitsiContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!currentUser) return

    const fetchData = async () => {
      try {
        // Fetch session
        const { data: sessionData, error } = await supabase
          .from('session_requests')
          .select('*')
          .eq('id', id)
          .single()

        if (sessionData && !error) {
          setSession(sessionData)
          
          // Determine partner
          const isMentor = currentUser.id === sessionData.mentor_id
          const partnerId = isMentor ? sessionData.learner_id : sessionData.mentor_id
          const partnerName = isMentor ? sessionData.learner_name : sessionData.mentor_name
          
          setPartner({
            id: partnerId,
            name: partnerName,
            role: isMentor ? 'Learner' : 'Mentor'
          })

          // Fetch initial messages
          const { data: msgs } = await supabase
            .from('messages')
            .select('*')
            .eq('session_id', id)
            .order('created_at', { ascending: true })
          
          if (msgs) setMessages(msgs)
        } else {
          // Fallback for testing when DB is not ready
          setSession({ skill: "Test Session", id })
          setPartner({
            id: "partner-id",
            name: "Other Participant",
            role: "Partner"
          })
        }
      } catch (e) {
        console.error("Fetch error:", e)
        // Fallback
        setSession({ skill: "Quick Test", id })
        setPartner({ id: "p1", name: "Guest User", role: "Participant" })
      }

      setIsConnecting(false)
    }

    fetchData()

    // Subscribe to messages
    const channel = supabase
      .channel(`session_chat:${id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `session_id=eq.${id}`,
        },
        (payload) => {
          setMessages(prev => {
            if (prev.find(m => m.id === payload.new.id)) return prev
            return [...prev, payload.new]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose()
      }
    }
  }, [id, currentUser])

  // Initialize Jitsi
  const initJitsi = () => {
    if (!window.JitsiMeetExternalAPI || !jitsiContainerRef.current || jitsiApiRef.current || !currentUser) return;

    const domain = "meet.jit.si";
    const options = {
      roomName: `dti-session-${id}`,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: currentUser.name,
        email: currentUser.email || ""
      },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        prejoinPageEnabled: false,
        disableDeepLinking: true,
        enableWelcomePage: false,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [], // Hide default Jitsi toolbar to use our custom one
        SETTINGS_SECTIONS: [],
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        MAIN_TOOLBAR_BUTTONS: [],
      }
    };

    const api = new window.JitsiMeetExternalAPI(domain, options);
    
    // Event listeners
    api.addEventListeners({
      audioMuteStatusChanged: (e: any) => setIsMuted(e.muted),
      videoMuteStatusChanged: (e: any) => setIsVideoOff(e.muted),
      screenSharingStatusChanged: (e: any) => setIsScreenSharing(e.on),
      readyToClose: () => handleEndCall(),
    });

    jitsiApiRef.current = api;
    setIsJitsiReady(true);
  };

  useEffect(() => {
    if (!isConnecting && partner && !jitsiApiRef.current && typeof window !== 'undefined' && window.JitsiMeetExternalAPI) {
      initJitsi();
    }
  }, [isConnecting, partner]);

  useEffect(() => {
    if (!isConnecting) {
      const interval = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isConnecting])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMessage.trim() || !currentUser || !partner) return

    const content = chatMessage.trim()
    setChatMessage("")

    await supabase
      .from('messages')
      .insert([{
        sender_id: currentUser.id,
        receiver_id: partner.id,
        content: content,
        session_id: id
      }])
  }

  const toggleMic = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleAudio');
    }
  }

  const toggleVideo = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleVideo');
    }
  }

  const toggleScreenShare = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleShareScreen');
    }
  }

  const handleEndCall = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('hangup');
    }
    router.back()
  }

  if (isConnecting) {
    return (
      <div className="h-screen w-full bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 rounded-3xl bg-primary/20 flex items-center justify-center mx-auto mb-6 animate-pulse ring-4 ring-primary/10">
            <Sparkles className="h-12 w-12 text-primary" />
          </div>
          <p className="text-white text-xl font-bold tracking-tight">Initializing Session...</p>
          <p className="text-white/40 mt-2 text-sm">Securing real-time connection</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-full bg-slate-950 text-white flex flex-col overflow-hidden font-sans">
      <Script 
        src="https://meet.jit.si/external_api.js" 
        onLoad={initJitsi}
        strategy="afterInteractive"
      />

      {/* Top Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-slate-900/50 backdrop-blur-2xl z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-none text-white/90">
              {session?.skill || "Learning Session"}
            </h1>
            <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-2 font-bold uppercase tracking-wider">
              <Badge variant="outline" className="h-4 text-[8px] border-primary/30 text-primary px-1 font-black">LIVE</Badge>
              with {partner?.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-1.5 rounded-full border border-white/5 shadow-inner">
            <Clock className="h-3.5 w-3.5 text-primary animate-pulse" />
            <span className="font-mono font-bold tracking-tight text-sm tabular-nums">
              {formatDuration(callDuration)}
            </span>
          </div>
          <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/5 rounded-full">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Call Container */}
        <div className="flex-1 p-6 flex flex-col items-center justify-center h-full relative transition-all duration-500">
          
          {/* Custom Mask Overlay when Jitsi is loading or video is off */}
          {!isJitsiReady && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/80 backdrop-blur-md">
               <div className="flex flex-col items-center gap-4 animate-pulse">
                  <div className="h-1 w-48 bg-primary/20 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-1/3 animate-[loading_2s_infinite]" />
                  </div>
                  <p className="text-[10px] font-black tracking-widest text-primary uppercase">Syncing Stream...</p>
               </div>
            </div>
          )}

          {/* Jitsi Iframe Container */}
          <div 
            ref={jitsiContainerRef} 
            className="w-full h-full rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl bg-slate-900 ring-1 ring-white/5"
          />

          {/* Overlay Info (Floating Avatar when video off) */}
          {(isVideoOff || !isJitsiReady) && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center gap-6 z-20">
               <Avatar className="h-40 w-40 border-4 border-white/5 shadow-2xl ring-4 ring-primary/10">
                  <AvatarFallback className="text-5xl font-black bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                    {partner?.name?.split(' ').map((n:any) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center bg-black/40 backdrop-blur-xl px-6 py-2 rounded-2xl border border-white/10">
                   <p className="font-black text-xl tracking-tight text-white/90">{partner?.name}</p>
                   <p className="text-primary text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">STREAMS STANDBY</p>
                </div>
            </div>
          )}
        </div>

        {/* Chat Sidebar */}
        <div className={`transition-all duration-500 ease-in-out border-l border-white/5 bg-slate-900/60 backdrop-blur-3xl flex flex-col ${isSidebarOpen ? 'w-96' : 'w-0 opacity-0 overflow-hidden'}`}>
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-primary" />
               </div>
               <h3 className="font-black text-xs tracking-widest uppercase text-white/90">Session Chat</h3>
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-black text-[9px] px-2 py-0.5 rounded-full">{messages.length} MSG</Badge>
          </div>

          <div className="flex-1 p-6 space-y-6 overflow-y-auto scrollbar-hide">
            {messages.map((msg, i) => {
              const isOwn = msg.sender_id === currentUser?.id
              return (
                <div key={msg.id || i} className={`space-y-1.5 ${isOwn ? 'text-right' : ''}`}>
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 justify-end">
                    {!isOwn && partner?.name}
                    {isOwn && "YOU"}
                    <span className="opacity-30">•</span>
                    {format(new Date(msg.created_at || Date.now()), "HH:mm")}
                  </p>
                  <div className={`inline-block max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed font-medium shadow-sm ${
                    isOwn 
                      ? "bg-primary text-primary-foreground rounded-tr-none" 
                      : "bg-white/5 text-white/80 rounded-tl-none border border-white/5"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-6 bg-slate-950/30 border-t border-white/5">
            <form onSubmit={handleSendMessage} className="relative">
              <Input 
                placeholder="Message everyone..." 
                className="bg-white/5 border-white/10 h-12 pr-12 rounded-2xl focus-visible:ring-primary focus-visible:bg-white/10 transition-all text-xs"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <Button type="submit" size="icon" variant="ghost" className="absolute right-1.5 top-1.5 h-9 w-9 hover:bg-primary/20 text-primary">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="h-28 px-8 flex items-center justify-center gap-4 bg-slate-950/80 border-t border-white/5 backdrop-blur-3xl z-50">
        <div className="flex-1 hidden lg:flex items-center gap-6">
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-14 w-14 rounded-2xl transition-all group">
              <Users className="h-6 w-6 text-white/30 group-hover:text-white" />
           </Button>
           <Button 
            variant="ghost" 
            size="icon" 
            className={`h-14 w-14 rounded-2xl transition-all relative ${isSidebarOpen ? 'bg-primary/10' : 'hover:bg-white/5'}`}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
              <MessageSquare className={`h-6 w-6 ${isSidebarOpen ? 'text-primary' : 'text-white/30 hover:text-white'}`} />
              {isSidebarOpen && <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />}
           </Button>
        </div>

        <div className="flex items-center gap-6">
          <Button 
            size="icon" 
            variant="outline" 
            className={`h-16 w-16 rounded-[1.5rem] border-2 transition-all duration-500 shadow-xl ${isMuted ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-slate-800/50 border-white/10 hover:border-white/20 text-white'}`}
            onClick={toggleMic}
          >
            {isMuted ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
          </Button>

          <Button 
            size="icon" 
            variant="outline" 
            className={`h-16 w-16 rounded-[1.5rem] border-2 transition-all duration-500 shadow-xl ${isVideoOff ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-slate-800/50 border-white/10 hover:border-white/20 text-white'}`}
            onClick={toggleVideo}
          >
            {isVideoOff ? <VideoOff className="h-7 w-7" /> : <Video className="h-7 w-7" />}
          </Button>

          <Button 
            size="lg" 
            variant="destructive" 
            onClick={handleEndCall}
            className="h-16 px-10 rounded-[1.5rem] font-black text-xs tracking-widest uppercase shadow-2xl shadow-destructive/20 ml-4 group hover:scale-105 transition-all"
          >
            <PhoneOff className="h-5 w-5 mr-3 group-hover:rotate-12 transition-transform" />
            End Call
          </Button>
        </div>

        <div className="flex-1 hidden lg:flex items-center justify-end gap-6">
           <Button 
            variant="ghost" 
            size="icon" 
            className={`h-14 w-14 rounded-2xl transition-all ${isScreenSharing ? 'bg-primary/10 text-primary' : 'hover:bg-white/5 text-white/30'}`}
            onClick={toggleScreenShare}
          >
              <Monitor className="h-6 w-6" />
           </Button>
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-14 w-14 rounded-2xl transition-all">
              <Layout className="h-6 w-6 text-white/30 hover:text-white" />
           </Button>
           <Button variant="ghost" size="icon" className="hover:bg-white/5 h-14 w-14 rounded-2xl transition-all">
              <Settings className="h-6 w-6 text-white/30 hover:text-white" />
           </Button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  )
}


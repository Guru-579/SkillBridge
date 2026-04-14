"use client"

import { use, useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Script from "next/script"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { supabase } from "@/supabaseClient"
import { useAppStore } from "@/lib/store"
import { 
  Mic, 
  MicOff, 
  PhoneOff, 
  Volume2, 
  VolumeX, 
  Phone,
  Sparkles
} from "lucide-react"

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function VoiceCallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { currentUser } = useAppStore()
  
  const [session, setSession] = useState<any>(null)
  const [partner, setPartner] = useState<any>(null)
  
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(true)
  const [callDuration, setCallDuration] = useState(0)
  const [isConnecting, setIsConnecting] = useState(true)
  const [callStatus, setCallStatus] = useState<'ringing' | 'connected'>('ringing')
  
  const jitsiApiRef = useRef<any>(null)
  const jitsiContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!currentUser) return

    const fetchData = async () => {
      try {
        const { data: sessionData, error } = await supabase
          .from('session_requests')
          .select('*')
          .eq('id', id)
          .single()

        if (sessionData && !error) {
          setSession(sessionData)
          
          const isMentor = currentUser.id === sessionData.mentor_id
          const partnerName = isMentor ? sessionData.learner_name : sessionData.mentor_name
          
          setPartner({
            name: partnerName,
          })
        } else {
          setSession({ skill: "Voice Test", id })
          setPartner({ name: "Testing Partner" })
        }
      } catch (e) {
        setSession({ skill: "Quick Voice Call", id })
        setPartner({ name: "Voice Guest" })
      }
    }

    fetchData()

    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose()
      }
    }
  }, [id, currentUser])

  const initJitsi = () => {
    if (!window.JitsiMeetExternalAPI || !jitsiContainerRef.current || jitsiApiRef.current || !currentUser) return;

    const domain = "meet.jit.si";
    const options = {
      roomName: `dti-session-voice-${id}`,
      width: '1px',
      height: '1px',
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: currentUser.name,
      },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: true,
        prejoinPageEnabled: false,
        disableDeepLinking: true,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [],
      }
    };

    const api = new window.JitsiMeetExternalAPI(domain, options);
    
    api.addEventListeners({
      audioMuteStatusChanged: (e: any) => setIsMuted(e.muted),
      videoMuteStatusChanged: (e: any) => {
        if (!e.muted) api.executeCommand('toggleVideo') // Force video off
      },
      participantJoined: () => {
        setIsConnecting(false)
        setCallStatus('connected')
      },
      readyToClose: () => handleEndCall(),
    });

    jitsiApiRef.current = api;
  };

  useEffect(() => {
    if (callStatus === 'connected') {
      const interval = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [callStatus])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const toggleMic = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleAudio');
    }
  }

  const handleEndCall = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('hangup');
    }
    router.back()
  }

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center overflow-hidden font-sans">
      <Script 
        src="https://meet.jit.si/external_api.js" 
        onLoad={initJitsi}
        strategy="afterInteractive"
      />

      {/* Hidden Jitsi Container */}
      <div ref={jitsiContainerRef} className="absolute opacity-0 pointer-events-none" />

      {/* Dynamic Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-slate-950 to-slate-950" />
      
      {/* Pulse Rings */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div className="absolute w-[600px] h-[600px] rounded-full border border-primary/30 animate-ping" style={{ animationDuration: '3s' }} />
        <div className="absolute w-[450px] h-[450px] rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '4s' }} />
        <div className="absolute w-[300px] h-[300px] rounded-full border border-primary/10 animate-ping" style={{ animationDuration: '5s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Avatar */}
        <div className="relative mb-8">
          <div className={`p-1 rounded-full bg-gradient-to-br from-primary to-primary-foreground shadow-2xl ${isConnecting ? 'animate-pulse' : ''}`}>
            <Avatar className="h-44 w-44 border-8 border-slate-950">
              <AvatarFallback className="bg-slate-900 text-primary text-5xl font-black">
                {partner?.name?.split(' ').map((n:any) => n[0]).join('') || '?'}
              </AvatarFallback>
            </Avatar>
          </div>
          {callStatus === 'connected' && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-success text-success-foreground px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-2 border-slate-950 shadow-xl">
              Live
            </div>
          )}
        </div>

        {/* Name & Status */}
        <div className="space-y-3">
          <h2 className="text-4xl font-black text-white tracking-tight">{partner?.name || "Connecting..."}</h2>
          <div className="flex items-center justify-center gap-3">
            <p className="text-primary font-bold text-xs uppercase tracking-[0.3em] opacity-80">
              {session?.skill || "Voice Session"}
            </p>
          </div>
          <p className="text-white/40 mt-6 font-mono text-lg font-bold tabular-nums">
            {isConnecting ? (
              <span className="flex items-center justify-center gap-3 animate-pulse">
                <Phone className="h-5 w-5 rotate-12" />
                Connecting...
              </span>
            ) : (
              formatDuration(callDuration)
            )}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-20 left-0 right-0 flex items-center justify-center gap-8 px-6">
        <Button
          variant="ghost"
          size="icon"
          className={`h-16 w-16 rounded-2xl border-2 transition-all duration-300 ${
            !isSpeakerOn ? 'bg-white/5 border-white/5' : 'bg-primary/20 border-primary/30 text-primary'
          }`}
          onClick={() => setIsSpeakerOn(!isSpeakerOn)}
        >
          {isSpeakerOn ? (
            <Volume2 className="h-7 w-7" />
          ) : (
            <VolumeX className="h-7 w-7 text-white/40" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className={`h-20 w-20 rounded-[2rem] border-2 transition-all duration-300 ${
            isMuted ? 'bg-destructive/20 border-destructive/30 text-destructive' : 'bg-white/5 border-white/10 text-white'
          }`}
          onClick={toggleMic}
        >
          {isMuted ? (
            <MicOff className="h-8 w-8" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-20 w-20 rounded-[2rem] bg-destructive hover:bg-destructive/90 shadow-2xl shadow-destructive/20 transition-all hover:scale-110 active:scale-95 group"
          onClick={handleEndCall}
        >
          <PhoneOff className="h-8 w-8 text-white group-hover:rotate-12 transition-transform" />
        </Button>
      </div>

      {/* Decorative Header */}
      <div className="absolute top-12 left-12 flex items-center gap-3 opacity-40">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="font-black text-xs tracking-widest uppercase text-white">Skill Bridge</span>
      </div>
      
      <div className="absolute top-12 right-12 flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/5 backdrop-blur">
        <span className={`w-2 h-2 rounded-full ${callStatus === 'connected' ? 'bg-success animate-pulse' : 'bg-warning animate-bounce'}`} />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60">
          {callStatus === 'connected' ? 'Secure Line' : 'Calling'}
        </span>
      </div>
    </div>
  )
}


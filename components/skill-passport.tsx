"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, GraduationCap, Trophy, CheckCircle } from "lucide-react"
import { SkillStat } from "@/lib/store"

interface SkillPassportProps {
  name: string
  skills: SkillStat[]
}

export function SkillPassport({ name, skills }: SkillPassportProps) {
  const totalSessions = skills.reduce((acc, s) => acc + s.sessionsCompleted, 0)
  const avgRating = (skills.reduce((acc, s) => acc + s.rating, 0) / skills.length).toFixed(1)

  return (
    <Card className="overflow-hidden border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 shadow-xl bg-gradient-to-br from-card to-secondary/10">
      <CardHeader className="bg-primary/5 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold tracking-tight text-foreground">Skill Passport</CardTitle>
              <CardDescription className="text-muted-foreground font-medium">{name}&apos;s Verifiable Credentials</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="px-3 py-1 bg-background/50 backdrop-blur-sm border-primary/30 text-primary font-bold">
            VERIFIED PEER
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Overall Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-success/5 border border-success/10 flex flex-col items-center">
            <p className="text-xs font-bold text-success/70 uppercase tracking-wider">Sessions</p>
            <p className="text-3xl font-extrabold text-success mt-1">{totalSessions}</p>
          </div>
          <div className="p-4 rounded-2xl bg-warning/5 border border-warning/10 flex flex-col items-center">
            <p className="text-xs font-bold text-warning/70 uppercase tracking-wider">Avg Rating</p>
            <div className="flex items-center gap-1 mt-1">
              <p className="text-3xl font-extrabold text-warning">{avgRating}</p>
              <Star className="h-5 w-5 text-warning fill-warning" />
            </div>
          </div>
        </div>

        {/* Individual Skills */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary" />
            Endorsed Competencies
          </h4>
          <div className="space-y-3">
            {skills.map((skill) => (
              <div key={skill.skill} className="p-4 rounded-xl bg-background/40 border border-border/50 group hover:bg-white hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-foreground">{skill.skill}</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span className="text-sm font-bold">{skill.rating}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Badge variant="secondary" className="text-[10px] font-bold py-0 h-5">LVL {skill.sessionsCompleted > 20 ? 'EXPERT' : 'ADVANCED'}</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-success" />
                      {skill.sessionsCompleted} sessions
                    </span>
                  </div>
                  <div className="h-1.5 w-24 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary" 
                      style={{ width: `${Math.min(100, (skill.sessionsCompleted / 30) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-[0.2em]">
            Verified by SkillBridge Protocol • 2026
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

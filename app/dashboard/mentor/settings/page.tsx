"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useAppStore } from "@/lib/store"
import { supabase } from "@/supabaseClient"
import { toast } from "sonner"
import { User, Settings as SettingsIcon, Save, CreditCard, Repeat, Heart, Award } from "lucide-react"

export default function MentorSettingsPage() {
  const { currentUser, login } = useAppStore()
  
  const [name, setName] = useState(currentUser?.name || "")
  const [bio, setBio] = useState(currentUser?.bio || "")
  const [skills, setSkills] = useState(currentUser?.skills?.join(", ") || "")
  
  // Pricing state
  const [pricePerSession, setPricePerSession] = useState<number>(0)
  const [acceptsBarter, setAcceptsBarter] = useState(false)
  const [acceptsFree, setAcceptsFree] = useState(false)
  
  const [isFetching, setIsFetching] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    async function fetchPricing() {
      if (!currentUser) return
      setIsFetching(true)
      const { data, error } = await supabase
        .from('mentors')
        .select('price_per_session, accepts_barter, accepts_free')
        .eq('id', currentUser.id)
        .single()

      if (data && !error) {
        setPricePerSession(data.price_per_session || 0)
        setAcceptsBarter(data.accepts_barter || false)
        setAcceptsFree(data.accepts_free || false)
      }
      setIsFetching(false)
    }
    fetchPricing()
  }, [currentUser])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return

    setIsLoading(true)
    try {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean)
      
      const { error } = await supabase
        .from('mentors')
        .update({ 
          name, 
          bio, 
          skills: skillsArray,
          price_per_session: pricePerSession,
          accepts_barter: acceptsBarter,
          accepts_free: acceptsFree
        })
        .eq('id', currentUser.id)

      if (error) throw error

      login({
        ...currentUser,
        name,
        bio,
        skills: skillsArray
      })

      toast.success("Profile and pricing updated successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error("Failed to update profile: " + err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (!currentUser) return null

  return (
    <DashboardLayout role="mentor">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mentor Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your professional profile and session preferences</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6 pb-12">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <CardTitle>Profile Information</CardTitle>
              </div>
              <CardDescription>Update how you appear to prospective learners.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input value={currentUser.email} disabled className="bg-muted/50" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="skills" 
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Python, React, UI Design"
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">List the main skills you are comfortable mentoring in.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Professional Bio</Label>
                <Textarea 
                  id="bio" 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your experience and teaching style..."
                  className="min-h-[120px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Preferences */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <CardTitle>Session Pricing & Availability</CardTitle>
              </div>
              <CardDescription>Configure how you want to be compensated for your time.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Paid Sessions</p>
                      <p className="text-xs text-muted-foreground">Set your standard rate per session (₹)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">₹</span>
                    <Input 
                      type="number"
                      value={pricePerSession}
                      onChange={(e) => setPricePerSession(Number(e.target.value))}
                      className="w-24 font-bold text-center"
                      min={0}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20 text-success">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                      <Repeat className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Accept Barter</p>
                      <p className="text-xs text-muted-foreground">Swap skills instead of paying cash</p>
                    </div>
                  </div>
                  <Switch 
                    checked={acceptsBarter}
                    onCheckedChange={setAcceptsBarter}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/20 text-destructive">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">Accept Sessions for Free</p>
                      <p className="text-xs text-muted-foreground">Offer sessions to learners at zero cost</p>
                    </div>
                  </div>
                  <Switch 
                    checked={acceptsFree}
                    onCheckedChange={setAcceptsFree}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4 pt-4 border-t border-border">
            <Button variant="outline" type="button" onClick={() => window.location.reload()}>Cancel</Button>
            <Button type="submit" disabled={isLoading || isFetching} className="px-8 shadow-lg shadow-primary/20">
              {isLoading ? "Saving..." : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Mentor Profile
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}

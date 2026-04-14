"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppStore } from "@/lib/store"
import { supabase } from "@/supabaseClient"
import { Sparkles, ArrowLeft, GraduationCap } from "lucide-react"

export default function LearnerLoginPage() {
  const router = useRouter()
  const login = useAppStore((state) => state.login)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)
  const [name, setName] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isRegistering) {
        const { data, error } = await supabase
          .from('learners')
          .insert([{ name, email }])
          .select()
          .single()

        if (error) {
          console.error(error)
          alert("Registration failed. Please check your details.")
          setIsLoading(false)
          return
        }

        login({
          id: data.id,
          name: data.name,
          email: data.email,
          role: 'learner',
          avatar: data.avatar_url || '/avatars/arjun.jpg',
          bio: data.bio || 'Eager to learn new skills!'
        })
      } else {
        const { data, error } = await supabase
          .from('learners')
          .select('*')
          .eq('email', email)
          .maybeSingle()

        if (error) {
          console.error("Login Error:", error.message || error)
          alert("An error occurred during login. Please try again.")
          setIsLoading(false)
          return
        }

        if (!data) {
          alert("Login failed. Profile not found. Please register first.")
          setIsLoading(false)
          return
        }

        login({
          id: data.id,
          name: data.name,
          email: data.email,
          role: 'learner',
          avatar: data.avatar_url || '/avatars/arjun.jpg',
          bio: data.bio || 'Eager to learn new skills!'
        })
      }

      router.push('/dashboard/learner')
    } catch (err) {
      console.error(err)
      alert("An unexpected error occurred.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Skill Bridge</span>
            </Link>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Login Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md border-border">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">
              {isRegistering ? "Register as Learner" : "Learner Login"}
            </CardTitle>
            <CardDescription>
              {isRegistering 
                ? "Create your learner account to start learning" 
                : "Sign in to your learner account"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegistering && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Please wait..." : (isRegistering ? "Create Account" : "Login")}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-sm text-primary hover:underline"
              >
                {isRegistering 
                  ? "Already have an account? Login" 
                  : "Don't have an account? Register as Learner"
                }
              </button>
            </div>

            <div className="mt-4 text-center">
              <Link 
                href="/login/mentor" 
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Login as Mentor instead
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

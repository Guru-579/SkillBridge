"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Search, 
  Users, 
  Calendar, 
  MessageCircle,
  ArrowRight,
  GraduationCap,
  Sparkles,
  BookOpen,
  Video,
  Code,
  Lightbulb,
  Zap
} from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30">
      {/* Background ambient glow */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/70 backdrop-blur-xl border-b border-white/10 dark:border-white/5 transition-all duration-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">Skill Bridge</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login/mentor" className="hidden sm:block">
                <Button variant="ghost" className="text-base font-medium hover:text-primary hover:bg-primary/5 transition-colors">Login as Mentor</Button>
              </Link>
              <Link href="/login/learner">
                <Button className="text-base font-medium bg-primary hover:bg-primary/90 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 px-6">
                  Login as Learner
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[90vh]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 opacity-50 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-[0_0_15px_rgba(var(--primary),0.1)]">
              <Zap className="w-4 h-4" />
              <span>Next-Gen Peer-to-Peer Learning</span>
            </div>
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black leading-[1.1] tracking-tighter mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <span className="block text-foreground">Connect. Learn.</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400 pb-2">Teach Together.</span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10 font-medium animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
              Share your skills, learn from peers, and grow together. A powerful mentorship ecosystem within your campus community.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 w-full sm:w-auto animate-in fade-in slide-in-from-bottom-10 duration-700 delay-200">
              <Link href="/login/mentor" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full h-14 text-lg border-2 hover:bg-primary/5 hover:border-primary/50 transition-all rounded-full px-8">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Become a Mentor
                </Button>
              </Link>
              <Link href="/login/learner" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-14 text-lg bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all rounded-full px-8">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Start Learning
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="mt-28 grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-1000 delay-300">
            {[
              { label: "Active Mentors", value: "500+", icon: Users },
              { label: "Skills Available", value: "150+", icon: Lightbulb },
              { label: "Sessions Completed", value: "10K+", icon: Calendar },
              { label: "Student Satisfaction", value: "98%", icon: Sparkles }
            ].map((stat, i) => (
              <Card key={i} className="bg-background/40 backdrop-blur-lg border-white/10 dark:border-white/5 hover:bg-background/60 transition-all duration-300 group shadow-sm hover:shadow-md">
                <CardContent className="p-8 text-center flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-4xl font-black text-foreground mb-1 tracking-tight">{stat.value}</p>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase Segment */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-secondary/20 dark:bg-secondary/5 skew-y-3 -z-10 origin-bottom-left"></div>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight mb-6">
              Empowering your growth journey
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A comprehensive toolkit engineered to make peer-to-peer knowledge sharing absolutely seamless.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Search,
                title: "Smart Discovery",
                description: "AI-powered search to precisely match you with the exact skill mentor you need right now."
              },
              {
                icon: Code,
                title: "Hands-on Practice",
                description: "Collaborative coding and whiteboard sessions integrated directly into your browser."
              },
              {
                icon: Video,
                title: "Crystal Clear Calls",
                description: "High-definition video and audio infrastructure via WebRTC for uninterrupted learning."
              },
              {
                icon: MessageCircle,
                title: "Real-time Chat",
                description: "Instant messaging and file sharing to keep the conversation going before and after sessions."
              }
            ].map((feature, i) => (
              <Card key={i} className="bg-card border-border/50 hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 group overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500"></div>
                <CardContent className="p-8">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 shadow-sm group-hover:bg-primary group-hover:text-white transition-all duration-500">
                    <feature.icon className="w-7 h-7 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground text-base leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="md:w-1/2 space-y-8">
              <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight leading-tight">
                Master any skill in <span className="text-primary">three simple steps.</span>
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                We've stripped away the friction so you can focus entirely on what matters most: expanding your capabilities.
              </p>
              
              <div className="space-y-6 pt-4">
                {[
                  {
                    step: "01",
                    title: "Build Your Profile",
                    description: "Set up your learning goals or showcase your expertise with our rich profile builder."
                  },
                  {
                    step: "02",
                    title: "Find & Book",
                    description: "Filter through verified peers, check reviews, and lock in a session time that works."
                  },
                  {
                    step: "03",
                    title: "Connect & Grow",
                    description: "Join the integrated workspace room, dive deep into the topic, and level up."
                  }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center text-primary font-black text-xl group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{item.title}</h3>
                      <p className="text-muted-foreground text-lg">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:w-1/2 w-full mt-12 md:mt-0 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-blue-400/20 rounded-3xl blur-2xl transform rotate-3"></div>
              <Card className="relative bg-background/80 backdrop-blur-xl border-border/50 shadow-2xl overflow-hidden rounded-3xl">
                <CardContent className="p-0">
                  <div className="h-12 border-b border-border bg-muted/30 flex items-center px-4 gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <div className="p-8 aspect-square sm:aspect-video flex items-center justify-center bg-secondary/10">
                    <div className="space-y-6 w-full max-w-sm">
                      <div className="h-12 w-full bg-background rounded-xl border flex items-center px-4 shadow-sm">
                         <Search className="w-5 h-5 text-muted-foreground mr-3" />
                         <div className="h-4 w-32 bg-muted rounded-full"></div>
                      </div>
                      <div className="flex gap-4">
                        <div className="h-32 w-1/2 bg-background rounded-2xl border shadow-sm p-4 flex flex-col justify-between">
                          <div className="w-10 h-10 rounded-full bg-primary/20"></div>
                          <div className="space-y-2">
                            <div className="h-3 w-full bg-muted rounded-full"></div>
                            <div className="h-3 w-2/3 bg-muted rounded-full"></div>
                          </div>
                        </div>
                        <div className="h-32 w-1/2 bg-background rounded-2xl border shadow-sm p-4 flex flex-col justify-between border-primary/40 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-bl-full"></div>
                          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                            <Sparkles className="w-5 h-5 text-white" />
                          </div>
                          <div className="space-y-2 relative z-10">
                            <div className="h-3 w-full bg-primary/40 rounded-full"></div>
                            <div className="h-3 w-3/4 bg-primary/20 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                      <div className="h-12 w-full bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <span className="text-white font-medium text-sm">Book Session</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials / Success Stories */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 -z-10"></div>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight mb-6">
              Hear from our students
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real college students who have transformed their skills through peer mentorship.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "I was struggling with Data Structures, but my mentor broke it down so simply. I just aced my midterm thanks to our whiteboard sessions!",
                author: "Ananya M.",
                role: "Computer Science Sophomore",
                avatar: "AM"
              },
              {
                quote: "Teaching web development here hasn't just helped others—it has massively improved my own fundamentals. The platform is incredibly intuitive.",
                author: "Rahul S.",
                role: "Senior Developer Mentor",
                avatar: "RS"
              },
              {
                quote: "The ability to just drop in, find an expert in Figma, and get onto a high-quality video call instantly is game-changing for my design projects.",
                author: "Priya K.",
                role: "UX Design Freshman",
                avatar: "PK"
              }
            ].map((testimonial, i) => (
              <Card key={i} className="bg-background/60 backdrop-blur-xl border-white/10 dark:border-white/5 hover:-translate-y-2 transition-transform duration-500 shadow-xl shadow-primary/5">
                <CardContent className="p-8 relative">
                  <div className="absolute -top-6 left-8 text-6xl text-primary/20 font-serif">"</div>
                  <p className="text-muted-foreground text-lg leading-relaxed mb-8 relative z-10">
                    {testimonial.quote}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">{testimonial.author}</h4>
                      <p className="text-sm text-primary font-medium">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Global CTA */}
      <section className="py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden bg-primary text-primary-foreground p-10 sm:p-20 text-center shadow-2xl shadow-primary/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent"></div>
            <div className="relative z-10">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 tracking-tight text-white">
                Transform your college experience today.
              </h2>
              <p className="text-xl sm:text-2xl text-primary-foreground/90 max-w-3xl mx-auto mb-10 font-medium">
                Join thousands of students exchanging high-value skills right now.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                <Link href="/login/learner" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto h-16 px-10 text-lg bg-white text-primary hover:bg-gray-50 shadow-xl rounded-full font-bold transition-transform hover:-translate-y-1">
                    Get Started Free
                    <ArrowRight className="w-6 h-6 ml-2" />
                  </Button>
                </Link>
                <Link href="/login/mentor" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto h-16 px-10 text-lg border-2 border-white/30 text-white hover:bg-white/10 hover:border-white transition-all rounded-full font-bold">
                    Become a Mentor
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border/50 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-foreground">Skill Bridge</span>
            </div>
            <p className="text-base text-muted-foreground font-medium text-center md:text-left">
              &copy; {new Date().getFullYear()} Skill Bridge Platform. For college students, by college students.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors font-medium">Terms</Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors font-medium">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

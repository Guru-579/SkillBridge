"use client"

import { ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAppStore } from "@/lib/store"
import { supabase } from "@/supabaseClient"
import { toast } from "sonner"
import {
  Sparkles,
  LayoutDashboard,
  MessageCircle,
  Calendar,
  Bell,
  Settings,
  LogOut,
  Search,
  Users,
  Award,
  Bot,
  CheckCircle,
  Clock,
  XCircle,
  Mail
} from "lucide-react"

interface DashboardLayoutProps {
  children: ReactNode
  role: 'mentor' | 'learner'
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { currentUser, logout } = useAppStore()
  const [notifications, setNotifications] = useState<any[]>([])

  const unreadNotifications = notifications.filter(n => !n.read).length

  const fetchNotifications = async () => {
    if (!currentUser) return
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (data && !error) {
      setNotifications(data)
    }
  }

  const markAsRead = async () => {
    if (!currentUser || unreadNotifications === 0) return
    
    // Optimistic update
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', currentUser.id)
      .eq('read', false)
  }

  useEffect(() => {
    if (!currentUser) {
      router.push(`/login/${role}`)
      return
    }

    fetchNotifications()

    // Real-time listener
    const channel = supabase
      .channel(`user_notifications:${currentUser.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${currentUser.id}`,
        },
        (payload) => {
          setNotifications(prev => {
            if (prev.find(n => n.id === payload.new.id)) return prev
            return [payload.new, ...prev]
          })
          
          // Show toast
          const icon = payload.new.type === 'session_accepted' ? <CheckCircle className="h-4 w-4 text-success" /> :
                       payload.new.type === 'session_rejected' ? <XCircle className="h-4 w-4 text-destructive" /> :
                       payload.new.type === 'new_message' ? <Mail className="h-4 w-4 text-primary" /> :
                       <Clock className="h-4 w-4 text-warning" />

          toast(payload.new.type.replace('_', ' ').toUpperCase(), {
            description: payload.new.message,
            icon: icon,
            action: payload.new.link ? {
              label: "View",
              onClick: () => router.push(payload.new.link)
            } : undefined
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser, router, role])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const mentorNavItems = [
    { href: '/dashboard/mentor', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/mentor/requests', icon: Calendar, label: 'Session Requests' },
    { href: '/dashboard/mentor/sessions', icon: Users, label: 'My Sessions' },
    { href: '/dashboard/mentor/chat', icon: MessageCircle, label: 'Messages' },
    { href: '/dashboard/mentor/leaderboard', icon: Award, label: 'Leaderboard' },
  ]

  const learnerNavItems = [
    { href: '/dashboard/learner', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/learner/search', icon: Search, label: 'Find Mentors' },
    { href: '/dashboard/learner/sessions', icon: Calendar, label: 'My Sessions' },
    { href: '/dashboard/learner/chat', icon: MessageCircle, label: 'Messages' },
    { href: '/dashboard/learner/skillbot', icon: Bot, label: 'SkillBot' },
  ]

  const navItems = role === 'mentor' ? mentorNavItems : learnerNavItems

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar hidden lg:block">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-sidebar-foreground">Skill Bridge</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* User Menu */}
          <div className="border-t border-sidebar-border p-4">
            <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/50 p-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{role}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/95 backdrop-blur px-4 sm:px-6">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>

          <div className="flex-1" />

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <DropdownMenu onOpenChange={(open) => open && markAsRead()}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 border-none shadow-2xl">
                <div className="p-4 font-bold border-b text-foreground bg-accent/5 flex items-center justify-between">
                  <span>Recent Notifications</span>
                  {unreadNotifications > 0 && <span className="text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full">New</span>}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-8 text-sm text-muted-foreground text-center">
                    <Bell className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    No notifications yet
                  </div>
                ) : (
                  <div className="max-h-96 overflow-y-auto">
                    {notifications
                      .slice(0, 10)
                      .map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b last:border-0 hover:bg-accent/5 cursor-pointer transition-colors ${
                            !notification.read ? 'bg-primary/5' : ''
                          }`}
                          onClick={() => notification.link && router.push(notification.link)}
                        >
                          <div className="flex gap-3">
                            <div className="mt-1">
                              {notification.type === 'session_accepted' && <CheckCircle className="h-4 w-4 text-success" />}
                              {notification.type === 'session_rejected' && <XCircle className="h-4 w-4 text-destructive" />}
                              {notification.type === 'new_message' && <Mail className="h-4 w-4 text-primary" />}
                              {notification.type === 'session_request' && <Clock className="h-4 w-4 text-warning" />}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm leading-tight text-foreground font-medium">{notification.message}</p>
                              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" />
                                {new Date(notification.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="w-full text-center text-xs text-primary font-bold py-3 cursor-pointer justify-center hover:bg-primary/5">
                  View All Notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {currentUser.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                </div>
                <DropdownMenuSeparator />
                <Link href={`/dashboard/${role}/settings`}>
                  <DropdownMenuItem className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Mobile Navigation */}
        <nav className="lg:hidden border-b border-border bg-background overflow-x-auto">
          <div className="flex px-4 py-2 gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/50'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

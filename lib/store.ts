"use client"

import { create } from 'zustand'

export type LearningMode = 'paid' | 'barter' | 'free'

export interface SkillStat {
  skill: string
  sessionsCompleted: number
  rating: number
}

export interface User {
  id: string
  name: string
  email: string
  role: 'mentor' | 'learner'
  avatar: string
  skills?: string[]
  rating?: number
  bio?: string
  skillStats?: SkillStat[]
  earnings?: number
}

export interface SessionRequest {
  id: string
  learnerId: string
  learnerName: string
  learnerAvatar: string
  mentorId: string
  mentorName: string
  skill: string
  date: string
  time: string
  mode: LearningMode
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  amount?: number // For paid sessions
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: string
  seen: boolean
}

export interface Notification {
  id: string
  userId: string
  type: 'session_accepted' | 'session_rejected' | 'new_request' | 'new_message'
  message: string
  read: boolean
  createdAt: string
}

export interface Mentor {
  id: string
  name: string
  email: string
  avatar: string
  skills: string[]
  rating: number
  bio: string
  sessionsCompleted: number
  price_per_session?: number
  accepts_barter: boolean
  accepts_free: boolean
  pricePerSession?: number
  acceptsBarter?: boolean
  acceptsFree?: boolean
  earnings?: number
}

// Mock data
export const mockMentors: Mentor[] = [
  {
    id: 'm1',
    name: 'Rohan Mehta',
    email: 'rohan@university.edu',
    avatar: '/avatars/rohan.jpg',
    skills: ['Python', 'Machine Learning', 'Data Science'],
    rating: 4.9,
    bio: 'CS Senior specializing in AI/ML. Love helping others learn programming!',
    sessionsCompleted: 45,
    pricePerSession: 500,
    acceptsBarter: true,
    acceptsFree: true,
    earnings: 12500
  },
  {
    id: 'm2',
    name: 'Priya Nair',
    email: 'priya@university.edu',
    avatar: '/avatars/priya.jpg',
    skills: ['UI Design', 'Figma', 'User Research'],
    rating: 4.8,
    bio: 'Design student passionate about creating beautiful user experiences.',
    sessionsCompleted: 38,
    pricePerSession: 800,
    acceptsBarter: true,
    acceptsFree: false,
    earnings: 24000
  },
  {
    id: 'm3',
    name: 'Vikram Singh',
    email: 'vikram@university.edu',
    avatar: '/avatars/vikram.jpg',
    skills: ['Public Speaking', 'Debate', 'Communication'],
    rating: 4.7,
    bio: 'Debate team captain. Can help you become a confident speaker!',
    sessionsCompleted: 32,
    pricePerSession: 400,
    acceptsBarter: true,
    acceptsFree: true,
    earnings: 8600
  },
  {
    id: 'm4',
    name: 'Ananya Iyer',
    email: 'ananya@university.edu',
    avatar: '/avatars/ananya.jpg',
    skills: ['JavaScript', 'React', 'Web Development'],
    rating: 4.9,
    bio: 'Full-stack developer with internship experience at top tech companies.',
    sessionsCompleted: 52,
    pricePerSession: 600,
    acceptsBarter: false,
    acceptsFree: false,
    earnings: 31200
  },
  {
    id: 'm5',
    name: 'Karan Desai',
    email: 'karan@university.edu',
    avatar: '/avatars/karan.jpg',
    skills: ['Photography', 'Video Editing', 'Adobe Suite'],
    rating: 4.6,
    bio: 'Film student and freelance photographer. Let me teach you visual storytelling!',
    sessionsCompleted: 28,
    pricePerSession: 700,
    acceptsBarter: true,
    acceptsFree: false,
    earnings: 15400
  },
  {
    id: 'm6',
    name: 'Neha Kapoor',
    email: 'neha@university.edu',
    avatar: '/avatars/neha.jpg',
    skills: ['Guitar', 'Music Theory', 'Songwriting'],
    rating: 4.8,
    bio: 'Music major with 10+ years of guitar experience.',
    sessionsCompleted: 41,
    pricePerSession: 500,
    acceptsBarter: true,
    acceptsFree: true,
    earnings: 14500
  }
]

interface AppState {
  currentUser: User | null
  sessionRequests: SessionRequest[]
  messages: Message[]
  notifications: Notification[]
  mentors: Mentor[]
  isTyping: { [chatId: string]: boolean }
  
  // Auth actions
  login: (user: User) => void
  logout: () => void
  
  // Session actions
  createSessionRequest: (request: Omit<SessionRequest, 'id' | 'createdAt'>) => void
  acceptSession: (requestId: string) => void
  rejectSession: (requestId: string) => void
  
  // Message actions
  sendMessage: (message: Omit<Message, 'id' | 'timestamp' | 'seen'>) => void
  markMessageAsSeen: (messageId: string) => void
  setTyping: (chatId: string, isTyping: boolean) => void
  
  // Notification actions
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void
  markNotificationAsRead: (notificationId: string) => void
  clearNotifications: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  sessionRequests: [],
  messages: [],
  notifications: [],
  mentors: [],
  isTyping: {},

  login: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null, notifications: [] }),

  createSessionRequest: (request) => {
    const newRequest: SessionRequest = {
      ...request,
      id: `sr${Date.now()}`,
      createdAt: new Date().toISOString()
    }
    set((state) => ({
      sessionRequests: [...state.sessionRequests, newRequest]
    }))
    // Add notification for mentor
    get().addNotification({
      userId: request.mentorId,
      type: 'new_request',
      message: `New session request from ${request.learnerName} for ${request.skill}`,
      read: false
    })
  },

  acceptSession: (requestId) => {
    set((state) => {
      const request = state.sessionRequests.find(r => r.id === requestId)
      if (request) {
        get().addNotification({
          userId: request.learnerId,
          type: 'session_accepted',
          message: `Your ${request.skill} session request was accepted by ${request.mentorName}!`,
          read: false
        })
      }
      return {
        sessionRequests: state.sessionRequests.map(r =>
          r.id === requestId ? { ...r, status: 'accepted' as const } : r
        )
      }
    })
  },

  rejectSession: (requestId) => {
    set((state) => {
      const request = state.sessionRequests.find(r => r.id === requestId)
      if (request) {
        get().addNotification({
          userId: request.learnerId,
          type: 'session_rejected',
          message: `Your learning request was rejected by the mentor. Please choose another mentor.`,
          read: false
        })
      }
      return {
        sessionRequests: state.sessionRequests.map(r =>
          r.id === requestId ? { ...r, status: 'rejected' as const } : r
        )
      }
    })
  },

  sendMessage: (message) => {
    const newMessage: Message = {
      ...message,
      id: `msg${Date.now()}`,
      timestamp: new Date().toISOString(),
      seen: false
    }
    set((state) => ({
      messages: [...state.messages, newMessage]
    }))
  },

  markMessageAsSeen: (messageId) => {
    set((state) => ({
      messages: state.messages.map(m =>
        m.id === messageId ? { ...m, seen: true } : m
      )
    }))
  },

  setTyping: (chatId, isTyping) => {
    set((state) => ({
      isTyping: { ...state.isTyping, [chatId]: isTyping }
    }))
  },

  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: `n${Date.now()}`,
      createdAt: new Date().toISOString()
    }
    set((state) => ({
      notifications: [newNotification, ...state.notifications]
    }))
  },

  markNotificationAsRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    }))
  },

  clearNotifications: () => {
    set((state) => ({
      notifications: state.notifications.map(n => ({ ...n, read: true }))
    }))
  }
}))

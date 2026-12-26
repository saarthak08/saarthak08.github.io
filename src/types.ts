export type RouteId =
  'home' | 'experience' | 'projects' | 'posts' | 'publications' | 'guestbook' | 'admin' | 'account'

export type ThemeMode = 'dark' | 'light'

export interface Project {
  name: string
  title: string
  category: string
  description: string
  tech: string[]
  language: string
  stars: number
  github: string
  demo?: string
  playStore?: string
  featured: boolean
}

export interface Post {
  id?: string
  slug: string
  title: string
  platform: string
  date: string
  readTime: string
  tags: string[]
  url?: string
  excerpt: string
  body?: string
  highlights?: string[]
  snippet?: string
  published?: boolean
  source?: string
}

export interface PostStats {
  views: number
  likes: number
}

export interface PostComment {
  id: string
  slug: string
  uid: string
  authorName: string
  text: string
  parentId?: string | null
  createdAt?: unknown
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  createdAt?: unknown
}

export interface PrivateNote {
  id: string
  title: string
  content?: string
  createdAt?: unknown
  updatedAt?: unknown
}

export interface PostFormData {
  slug: string
  title: string
  platform: string
  date: string
  readTime: string
  tags: string | string[]
  url: string
  excerpt: string
  body: string
  highlights: string | string[]
  snippet: string
  published: boolean
}

export interface NoteFormData {
  title: string
  content: string
}

export interface GuestbookEntry {
  id: string
  uid: string
  authorName: string
  message: string
  createdAt?: unknown
}

export interface AnalyticsSummary {
  totalViews: number
  totalLikes: number
  totalComments: number
  totalGuestbook: number
  topPosts: Array<{ slug: string; views: number; likes: number }>
  recentComments: PostComment[]
}

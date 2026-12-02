export interface ParseResult {
  author: string
  desc: string
  type: 'VIDEO' | 'IMAGES'
  downloadUrl: string
  imagesList: string[] | null
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface HistoryRecord {
  id: number
  awemeId: string
  title: string
  mediaType: 1 | 2
  originUrl: string
  downloadUrls: string
  createTime: string
}

export interface Announcement {
  id: number
  imageUrl: string
  content: string
  createTime: string
}

export interface UserInfo {
  id: number
  username: string
  email: string
  createTime: string
}
import request from './request'
import type { ParseResult, ApiResponse, HistoryRecord, Announcement, UserInfo } from '@/types'

export interface LoginResponse {
  token: string
  username: string
}

export async function login(username: string, password: string): Promise<ApiResponse<LoginResponse>> {
  const response = await request.post<ApiResponse<LoginResponse>>(
    '/api/v1/auth/login',
    { username, password }
  )
  return response.data
}

export async function register(
  username: string,
  email: string,
  password: string
): Promise<ApiResponse<null>> {
  const response = await request.post<ApiResponse<null>>(
    '/api/v1/auth/register',
    { username, email, password }
  )
  return response.data
}

export async function getUserInfo(): Promise<ApiResponse<UserInfo>> {
  const response = await request.get<ApiResponse<UserInfo>>(
    '/api/v1/auth/info'
  )
  return response.data
}

export async function parseDouyinUrl(url: string): Promise<ApiResponse<ParseResult>> {
  const response = await request.post<ApiResponse<ParseResult>>(
    '/api/v1/scraper/douyin/tasks',
    { url }
  )
  return response.data
}

export async function getHistoryList(): Promise<ApiResponse<HistoryRecord[]>> {
  const response = await request.get<ApiResponse<HistoryRecord[]>>(
    '/api/v1/scraper/douyin/history'
  )
  return response.data
}

export async function getAnnouncement(): Promise<ApiResponse<Announcement>> {
  const response = await request.get<ApiResponse<Announcement>>(
    '/api/v1/announcement'
  )
  return response.data
}
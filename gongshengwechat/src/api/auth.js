import { appConfig } from '@/config/index.js'
import { request, setToken } from './request'

/**
 * 登录，获取 JWT token
 * @param {{ username: string, password: string }} payload
 */
export function login(payload) {
  return request.post(appConfig.loginPath, payload)
}

/**
 * 使用内置测试账号登录，并把 token 写入本地存储
 * @returns {Promise<string>} token
 */
export async function loginWithDefaultAccount() {
  const data = await login(appConfig.loginPayload)
  const token =
    typeof data === 'string' ? data : data?.token || data?.accessToken || data?.access_token

  if (!token) {
    throw new Error('登录成功但未获取到 token')
  }

  setToken(token)
  return token
}

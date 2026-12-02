import { request } from './request'

/**
 * 获取当前登录用户信息
 * @returns {Promise<{
 *   id: number,
 *   username: string,
 *   email: string,
 *   createTime: string
 * }>}
 */
export function getMyInfo() {
  return request.get('/auth/info')
}

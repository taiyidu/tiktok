import { request } from './request'

/**
 * 获取解析历史
 * @returns {Promise<Array<{
 *   id: number,
 *   awemeId: string,
 *   title: string,
 *   originUrl: string,
 *   downloadUrls: string,
 *   mediaType: number,
 *   createTime: string
 * }>>}
 */
export function getParseHistory() {
  return request.get('/scraper/douyin/history')
}

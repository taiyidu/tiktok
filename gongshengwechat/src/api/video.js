import { request, resolveUrl } from './request'

/**
 * 提交解析任务
 * @param {string} shareText 用户粘贴的分享文案或链接
 * @returns {Promise<{
 *   type: string,
 *   author: string,
 *   desc: string,
 *   downloadUrl: string,
 *   imagesList: string[]|null
 * }>}
 */
export function parseMedia(shareText) {
  return request.post('/scraper/douyin/tasks', { url: shareText })
}

/**
 * 视频下载地址（返回 mp4 文件流）
 * @param {string} videoUrl 解析得到的视频地址
 */
export function getVideoDownloadUrl(videoUrl) {
  return resolveUrl(`/download/video?url=${encodeURIComponent(videoUrl)}`)
}

/**
 * 图片下载地址（返回 zip 压缩包）
 * @param {string[]} imageUrls 解析得到的图片地址列表
 */
export function getImagesDownloadUrl(imageUrls) {
  return resolveUrl(`/download/images?urls=${encodeURIComponent(imageUrls.join(','))}`)
}

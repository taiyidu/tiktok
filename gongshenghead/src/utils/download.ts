const PROXY_VIDEO_API = '/api/v1/download/video'
const PROXY_IMAGES_API = '/api/v1/download/images'

let isDownloading = false

export async function downloadVideo(videoUrl: string): Promise<void> {
  if (isDownloading) return
  if (!videoUrl || videoUrl.trim() === '') return

  isDownloading = true

  try {
    const token = localStorage.getItem('douyin_scraper_token')
    const encodedUrl = encodeURIComponent(videoUrl.trim())
    const downloadUrl = `${PROXY_VIDEO_API}?url=${encodedUrl}`

    const headers: Record<string, string> = {}
    if (token) {
      headers['Authorization'] = token
    }

    const response = await fetch(downloadUrl, {
      headers,
      mode: 'cors',
      credentials: 'include'
    })

    if (!response.ok) {
      throw new Error('下载失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'video.mp4'
    document.body.appendChild(link)
    link.click()

    setTimeout(() => {
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }, 300)

  } catch (error) {
    console.error('[下载] 视频下载失败:', error)
  } finally {
    setTimeout(() => {
      isDownloading = false
    }, 1500)
  }
}

export async function downloadImages(images: string[]): Promise<void> {
  if (!images || images.length === 0) return

  isDownloading = true

  try {
    const token = localStorage.getItem('douyin_scraper_token')
    const encodedUrls = images
      .filter(img => img && img.trim())
      .map(img => encodeURIComponent(img.trim()))
      .join(',')

    const downloadUrl = `${PROXY_IMAGES_API}?urls=${encodedUrls}`

    const headers: Record<string, string> = {}
    if (token) {
      headers['Authorization'] = token
    }

    const response = await fetch(downloadUrl, {
      headers,
      mode: 'cors',
      credentials: 'include'
    })

    if (!response.ok) {
      throw new Error('下载失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'images.zip'
    document.body.appendChild(link)
    link.click()

    setTimeout(() => {
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }, 300)

  } catch (error) {
    console.error('[下载] 图片下载失败:', error)
  } finally {
    setTimeout(() => {
      isDownloading = false
    }, 1500)
  }
}
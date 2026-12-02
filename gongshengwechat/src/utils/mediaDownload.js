import { getToken } from '@/api/request'
import { getImagesDownloadUrl, getVideoDownloadUrl } from '@/api/video'

/**
 * 下载文件到本地临时路径
 * @param {string} url 下载地址
 * @returns {Promise<string>} 临时文件路径
 */
function downloadFile(url) {
  return new Promise((resolve, reject) => {
    const token = getToken()
    uni.downloadFile({
      url,
      timeout: 180000,
      header: token ? { Authorization: token } : {},
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.tempFilePath)
          return
        }
        const message =
          res.statusCode === 401
            ? '登录状态已失效，请重新进入小程序'
            : `下载失败（${res.statusCode}）`
        const error = new Error(message)
        error.code = res.statusCode
        reject(error)
      },
      fail: (err) => {
        const message =
          err?.errMsg && /domain list/i.test(err.errMsg)
            ? '下载域名未加入白名单'
            : '下载失败，请检查网络后重试'
        const error = new Error(message)
        error.code = -1
        reject(error)
      }
    })
  })
}

/**
 * 确认相册写入权限，未授权时引导用户开启
 */
function ensureAlbumPermission() {
  return new Promise((resolve, reject) => {
    // #ifdef MP-WEIXIN
    uni.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum']) {
          resolve()
          return
        }
        uni.authorize({
          scope: 'scope.writePhotosAlbum',
          success: () => resolve(),
          fail: () => {
            uni.showModal({
              title: '需要相册权限',
              content: '请在设置中打开「添加到相册」后重试',
              confirmText: '去设置',
              success: (modal) => {
                if (modal.confirm) {
                  uni.openSetting()
                }
              }
            })
            reject(new Error('未获得相册权限'))
          }
        })
      },
      fail: () => resolve()
    })
    // #endif
    // #ifndef MP-WEIXIN
    reject(new Error('请在微信小程序中保存'))
    // #endif
  })
}

/**
 * 保存视频到相册
 * @param {string} videoUrl 解析得到的视频地址
 */
export async function downloadVideoToAlbum(videoUrl) {
  if (!videoUrl) {
    throw new Error('没有可下载的视频')
  }
  await ensureAlbumPermission()
  const filePath = await downloadFile(getVideoDownloadUrl(videoUrl))
  await new Promise((resolve, reject) => {
    uni.saveVideoToPhotosAlbum({
      filePath,
      success: resolve,
      fail: () => reject(new Error('保存失败，请重试'))
    })
  })
}

/**
 * 下载图片压缩包，解压后逐张保存到相册
 * @param {string[]} imageUrls 解析得到的图片地址列表
 */
export async function downloadImagesToAlbum(imageUrls) {
  if (!Array.isArray(imageUrls) || !imageUrls.length) {
    throw new Error('没有可下载的图片')
  }
  await ensureAlbumPermission()
  const zipPath = await downloadFile(getImagesDownloadUrl(imageUrls))

  // #ifdef MP-WEIXIN
  const fs = uni.getFileSystemManager()
  const targetPath = `${wx.env.USER_DATA_PATH}/images_${Date.now()}`

  await new Promise((resolve, reject) => {
    fs.unzip({
      zipFilePath: zipPath,
      targetPath,
      success: resolve,
      fail: () => reject(new Error('图片解压失败，请重试'))
    })
  })

  const files = await new Promise((resolve, reject) => {
    fs.readdir({
      dirPath: targetPath,
      success: (res) => resolve(res.files || []),
      fail: () => reject(new Error('读取图片失败，请重试'))
    })
  })

  const imageFiles = files.filter((name) => !name.startsWith('.'))
  if (!imageFiles.length) {
    throw new Error('压缩包里没有图片')
  }

  for (const name of imageFiles) {
    await new Promise((resolve, reject) => {
      uni.saveImageToPhotosAlbum({
        filePath: `${targetPath}/${name}`,
        success: resolve,
        fail: () => reject(new Error('保存失败，请重试'))
      })
    })
  }

  fs.rmdir({ dirPath: targetPath, recursive: true, fail: () => {} })
  // #endif
}

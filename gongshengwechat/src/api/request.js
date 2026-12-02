import { appConfig } from '@/config/index.js'
import { showResponseNotice } from '@/utils/responseNotice'

const SUCCESS_CODES = [0, 200]

export function resolveUrl(url) {
  if (/^https?:\/\//.test(url)) {
    return url
  }
  const baseUrl = appConfig.baseUrl.replace(/\/$/, '')
  return `${baseUrl}${url.startsWith('/') ? url : `/${url}`}`
}

/**
 * 获取本地存储的 token
 */
export function getToken() {
  return uni.getStorageSync(appConfig.tokenStorageKey) || ''
}

/**
 * 保存 token 到本地
 */
export function setToken(token) {
  if (token) {
    uni.setStorageSync(appConfig.tokenStorageKey, token)
  }
}

function buildHeader(header = {}) {
  const token = getToken()
  const authorization = token
    ? `${appConfig.tokenScheme ? `${appConfig.tokenScheme} ` : ''}${token}`
    : ''

  return {
    'Content-Type': 'application/json',
    ...(authorization ? { Authorization: authorization } : {}),
    ...header
  }
}

/**
 * 统一请求封装
 * 约定后端响应结构：{ code: number, message: string, data: any }
 * @param {object} options 请求配置
 * @returns {Promise<any>} 成功时直接返回 data
 */
export function request(options = {}) {
  const { url, method = 'GET', data, header, timeout = appConfig.timeout } = options

  return new Promise((resolve, reject) => {
    uni.request({
      url: resolveUrl(url),
      method,
      data,
      timeout,
      header: buildHeader(header),
      success: (res) => {
        const { statusCode, data: body } = res

        // HTTP 层面异常
        if (statusCode < 200 || statusCode >= 300) {
          const message = body?.message || `网络请求异常（${statusCode}）`
          showResponseNotice({ code: statusCode, message, success: false })
          const error = new Error(message)
          error.code = statusCode
          reject(error)
          return
        }

        // 业务响应结构 { code, message, data }
        if (body && typeof body === 'object' && 'code' in body) {
          const success = SUCCESS_CODES.includes(Number(body.code))
          showResponseNotice({ code: body.code, message: body.message, success })

          if (success) {
            resolve(body.data)
          } else {
            const error = new Error(body.message || '服务处理失败')
            error.code = body.code
            reject(error)
          }
          return
        }

        showResponseNotice({ code: statusCode, message: '请求成功', success: true })
        resolve(body)
      },
      fail: (error) => {
        const message = error?.errMsg || '网络连接失败'
        showResponseNotice({ code: -1, message, success: false })
        const requestError = new Error(message)
        requestError.code = -1
        reject(requestError)
      }
    })
  })
}

request.get = (url, data, options = {}) => request({ ...options, url, data, method: 'GET' })

request.post = (url, data, options = {}) => request({ ...options, url, data, method: 'POST' })

request.put = (url, data, options = {}) => request({ ...options, url, data, method: 'PUT' })

request.delete = (url, data, options = {}) => request({ ...options, url, data, method: 'DELETE' })

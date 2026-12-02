import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, removeToken } from '@/utils/auth'

const instance = axios.create({
  baseURL: '',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

instance.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

instance.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      if (status === 401) {
        ElMessage.error('登录已过期，请重新登录')
        removeToken()
        window.location.href = '/login'
      } else if (status === 403) {
        ElMessage.error('访问被拒绝')
      } else if (status === 500) {
        ElMessage.error('服务器内部错误，请稍后重试')
      } else if (status === 404) {
        ElMessage.error('请求的资源不存在')
      } else {
        ElMessage.error('网络错误，请检查后端服务是否启动')
      }
    } else {
      ElMessage.error('请求失败，请重试')
    }
    return Promise.reject(error)
  }
)

export default instance
import { reactive } from 'vue'

/**
 * 全局响应提示状态
 * 任意接口返回后由 request 层写入，页面通过顶部弹窗组件展示
 */
export const responseNoticeState = reactive({
  visible: false,
  code: '',
  message: '',
  success: false
})

let hideTimer = null

/**
 * 展示响应码与响应信息
 * @param {{ code: number|string, message?: string, success?: boolean }} payload
 */
export function showResponseNotice({ code, message, success = false }) {
  responseNoticeState.code = code ?? ''
  responseNoticeState.message = message || (success ? '请求成功' : '请求失败')
  responseNoticeState.success = !!success
  responseNoticeState.visible = true

  if (hideTimer) {
    clearTimeout(hideTimer)
  }
  hideTimer = setTimeout(() => {
    responseNoticeState.visible = false
  }, 3000)
}

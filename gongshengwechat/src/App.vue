<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { loginWithDefaultAccount } from '@/api/auth'

onLaunch(() => {
  // 小程序启动时使用内置账号登录，获取 JWT token 并存入本地
  loginWithDefaultAccount().catch(() => {
    // 登录失败信息已由请求层统一提示
  })
})
</script>

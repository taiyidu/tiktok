/**
 * 全局应用配置
 */
export const appConfig = {
  // 后端接口基础地址，所有请求都会拼接在该地址之后
  baseUrl: 'https://taiyidu.space/api/v1',
  timeout: 15000,
  // token 在前端本地存储中的 key
  tokenStorageKey: 'accessToken',
  // 请求头中 token 的拼接前缀，后端要求裸 token，故留空
  tokenScheme: '',
  // 登录接口（JWT）
  loginPath: '/auth/login',
  // 登录载荷，暂时写死测试账号
  loginPayload: {
    username: 'weichattest1',
    password: '200710'
  }
}

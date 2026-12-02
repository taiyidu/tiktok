export function isMobile(): boolean {
  const userAgent = navigator.userAgent.toLowerCase()
  const mobileKeywords = [
    'iphone', 'ipad', 'ipod', 'android', 'mobile',
    'blackberry', 'windows phone', 'opera mini',
    'webos', 'symbian', 'palm', 'iemobile'
  ]
  return mobileKeywords.some(keyword => userAgent.includes(keyword))
}

export function isDesktop(): boolean {
  return !isMobile()
}
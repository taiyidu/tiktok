<template>
  <view class="page">
    <!-- 背景图层 -->
    <image class="pageBackground" :src="backgroundImage" mode="aspectFill" />
    <!-- 压暗蒙层：凸显前景功能，透明度可在 .pageDim 中调整 -->
    <view class="pageDim" />

    <!-- 接口响应提示弹窗 -->
    <ResponseNotice :top="noticeTop" :width="noticeWidth" />

    <view class="content" :style="{ paddingTop: `${topBarPaddingTop}px` }">
      <view class="topBar" :style="{ paddingRight: `${menuButtonRight + 8}px` }">
        <view class="glassIconButton" hover-class="glassIconButtonActive" @click="handleOpenProfile">
          <u-icon name="account" color="rgba(255, 255, 255, 0.92)" size="34rpx" />
        </view>
        <view class="glassIconButton" hover-class="glassIconButtonActive" @click="handleOpenRecords">
          <u-icon name="clock" color="rgba(255, 255, 255, 0.92)" size="34rpx" />
        </view>
      </view>

      <view class="hero">
        <text class="heroTitle">太一度视频</text>
        <text class="heroSubtitle"></text>
      </view>

      <view class="parseCard">
        <view class="cardHeader">
          <text class="cardLabel">视频链接</text>
          <text class="cardMeta">自动识别</text>
        </view>

        <view class="urlField" :class="{ urlFieldFocused: inputFocused }">
          <u-icon name="attach" color="#8b97ad" size="32rpx" />
          <view class="urlInputWrap">
            <u-input
              v-model="videoUrl"
              border="none"
              clearable
              placeholder="粘贴分享文案或链接"
              placeholder-style="color: #9aa4b8; font-size: 28rpx;"
              color="#101828"
              font-size="28rpx"
              :custom-style="inputStyle"
              confirm-type="go"
              @focus="inputFocused = true"
              @blur="inputFocused = false"
              @confirm="handleParse"
            />
          </view>
          <view class="pasteButton" hover-class="pasteButtonActive" @click="handlePaste">
            <text class="pasteButtonText">粘贴</text>
          </view>
        </view>

        <u-button class="parseButton" :custom-style="parseButtonStyle" @click="handleParse">
          <view class="parseButtonInner">
            <view v-if="parsing" class="parseButtonLoader">
              <u-loading-icon mode="circle" color="#ffffff" size="18" />
            </view>
            <text class="parseButtonText">{{ parsing ? '解析中' : '解析' }}</text>
          </view>
        </u-button>

        <view class="cardFooter">
          
          <text class="cardFooterText"></text>
        </view>
      </view>

      <view v-if="parseResult" class="resultSection">
        <view class="resultHead">
          <view class="resultAuthor">
            <u-icon name="account-fill" color="#ffffff" size="22rpx" />
            <text class="resultAuthorText">{{ parseResult.author || '未知作者' }}</text>
          </view>
          <text class="resultType">{{ resultTypeText }}</text>
        </view>

        <text v-if="parseResult.desc" class="resultDesc">{{ parseResult.desc }}</text>

        <!-- 视频 -->
        <view v-if="isVideo" class="mediaVideoWrap">
          <video
            class="mediaVideo"
            :src="mediaUrl"
            controls
            object-fit="contain"
            :show-fullscreen-btn="true"
          />
        </view>

        <!-- 图片 -->
        <view v-else-if="imageList.length" class="imageGrid">
          <image
            v-for="(img, index) in imageList"
            :key="index"
            class="imageItem"
            :class="{ imageItemSingle: imageList.length === 1 }"
            :src="img"
            mode="aspectFill"
            @click="handlePreviewImage(index)"
          />
        </view>

        <!-- 下载按钮 -->
        <view class="downloadButton" hover-class="downloadButtonActive" @click="handleDownload">
          <u-icon name="download" color="#2f6bff" size="26rpx" />
          <text class="downloadButtonText">{{ downloading ? '保存中...' : isVideo ? '保存视频' : '保存图片' }}</text>
        </view>
      </view>

      <view class="pageFooter">
        <text class="footerText">仅供个人学习与交流使用</text>
      </view>
    </view>

    <!-- 解析历史弹窗 -->
    <HistoryPopup v-model:show="historyVisible" />
    <!-- 我的信息弹窗 -->
    <ProfilePopup v-model:show="profileVisible" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { parseMedia } from '@/api/video'
import { downloadImagesToAlbum, downloadVideoToAlbum } from '@/utils/mediaDownload'
import ResponseNotice from '@/components/responseNotice/responseNotice.vue'
import HistoryPopup from '@/components/historyPopup/historyPopup.vue'
import ProfilePopup from '@/components/profilePopup/profilePopup.vue'

// 首页背景图地址
const backgroundImage = ref('https://taiyidu.oss-cn-beijing.aliyuncs.com/rem.jpg')
// 在你的 script setup 里加上
console.log('当前背景图地址是：', backgroundImage.value)

const statusBarHeight = ref(20)
const menuButtonRight = ref(0)
// 顶部内容起始位置，与右上角胶囊按钮顶端对齐
const topBarPaddingTop = ref(28)
// 响应提示弹窗的顶部位置与宽度，左上角展示并避开右侧按钮
const noticeTop = ref(60)
const noticeWidth = ref(160)
const videoUrl = ref('')
const inputFocused = ref(false)
const parsing = ref(false)
const parseResult = ref(null)
const historyVisible = ref(false)
const profileVisible = ref(false)
const downloading = ref(false)

// 去除接口返回地址里包裹的反引号
function cleanUrl(value) {
  return (value || '').replace(/`/g, '').trim()
}

const isVideo = computed(() => (parseResult.value?.type || '').toUpperCase() === 'VIDEO')
const mediaUrl = computed(() => cleanUrl(parseResult.value?.downloadUrl))
const imageList = computed(() => {
  const list = parseResult.value?.imagesList
  if (!Array.isArray(list)) return []
  return list.map((item) => cleanUrl(typeof item === 'string' ? item : item?.url)).filter(Boolean)
})
const resultTypeText = computed(() => (isVideo.value ? '视频' : `${imageList.value.length} 张图片`))

const inputStyle = {
  padding: '0',
  backgroundColor: 'transparent'
}

const parseButtonStyle = {
  height: '100rpx',
  padding: '0',
  border: 'none',
  borderRadius: '26rpx',
  background: 'linear-gradient(135deg, #4f9dff 0%, #2f6bff 55%, #2a5cf5 100%)',
  boxShadow: '0 18rpx 40rpx rgba(47, 107, 255, 0.38), inset 0 1rpx 0 rgba(255, 255, 255, 0.4)'
}

onLoad(() => {
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 20
  topBarPaddingTop.value = statusBarHeight.value + 8

  // #ifdef MP-WEIXIN
  // 自定义导航栏需避开右上角胶囊按钮
  const menuButton = uni.getMenuButtonBoundingClientRect()
  if (menuButton && menuButton.top) {
    menuButtonRight.value = systemInfo.windowWidth - menuButton.left
    // 与胶囊按钮顶端对齐
    topBarPaddingTop.value = menuButton.top
  }
  // #endif

  // 响应弹窗放左上角，宽度截止到右侧按钮左边，避免遮挡
  const rpx2px = systemInfo.windowWidth / 750
  const iconButtonSize = 72 * rpx2px
  const buttonGap = 20 * rpx2px
  const leftPadding = 32 * rpx2px
  const rightBlockWidth = menuButtonRight.value + 8 + iconButtonSize * 2 + buttonGap
  noticeTop.value = topBarPaddingTop.value
  noticeWidth.value = Math.max(120, systemInfo.windowWidth - rightBlockWidth - leftPadding - 16)
})

function showToast(title, icon = 'none') {
  uni.showToast({
    title,
    icon,
    duration: 2000
  })
}

function handlePaste() {
  uni.getClipboardData({
    success: (res) => {
      const clipboardText = (res.data || '').trim()
      if (!clipboardText) {
        showToast('剪贴板暂无内容')
        return
      }
      videoUrl.value = clipboardText
    },
    fail: () => {
      showToast('读取剪贴板失败')
    }
  })
}

async function handleParse() {
  const url = videoUrl.value.trim()

  if (!url) {
    showToast('请先粘贴分享文案或链接')
    return
  }
  // 分享文案里也包含链接，这里只校验是否含有 http 链接
  if (!/https?:\/\//i.test(url)) {
    showToast('请输入正确的分享文案或链接')
    return
  }
  if (parsing.value) {
    return
  }

  parsing.value = true
  parseResult.value = null
  try {
    const result = await parseMedia(url)
    parseResult.value = result || null
    showToast('解析成功', 'success')
  } catch (error) {
    showToast(error.message || '解析失败，请稍后重试')
  } finally {
    parsing.value = false
  }
}

function handlePreviewImage(index) {
  uni.previewImage({
    urls: imageList.value,
    current: imageList.value[index]
  })
}

// 下载视频 / 图片到相册
async function handleDownload() {
  if (downloading.value) {
    return
  }
  if (isVideo.value && !mediaUrl.value) {
    showToast('暂无可下载的视频')
    return
  }
  if (!isVideo.value && !imageList.value.length) {
    showToast('暂无可下载的图片')
    return
  }

  downloading.value = true
  uni.showLoading({ title: '正在保存...', mask: true })
  try {
    if (isVideo.value) {
      await downloadVideoToAlbum(mediaUrl.value)
    } else {
      await downloadImagesToAlbum(imageList.value)
    }
    uni.hideLoading()
    showToast('已保存到相册', 'success')
  } catch (error) {
    uni.hideLoading()
    showToast(error.message || '保存失败，请稍后重试')
  } finally {
    downloading.value = false
  }
}

function handleOpenRecords() {
  historyVisible.value = true
}

function handleOpenProfile() {
  profileVisible.value = true
}
</script>

<style lang="scss" scoped>
.page {
  --glass-fill: linear-gradient(145deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 48%, rgba(255, 255, 255, 0.16) 100%);
  --glass-border: rgba(255, 255, 255, 0.32);
  --glass-shadow: 0 30rpx 80rpx rgba(2, 8, 22, 0.45);
  --accent-color: #3d8bff;

  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background-color: #060c18;
}

.pageBackground {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* 不能用负 z-index：小程序里会被 page 根节点背景色盖住 */
  z-index: 0;
}

.pageDim {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  background-color: rgba(3, 7, 16, 0.5);
}

.content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
}

.topBar {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  height: 72rpx;
  padding: 0 32rpx;
}

.glassIconButton {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border: 1rpx solid var(--glass-border);
  border-radius: 50%;
  background: var(--glass-fill);
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.5), 0 12rpx 32rpx rgba(2, 8, 22, 0.3);
  backdrop-filter: blur(30rpx) saturate(160%);
  -webkit-backdrop-filter: blur(30rpx) saturate(160%);
}

.glassIconButton + .glassIconButton {
  margin-left: 20rpx;
}

.glassIconButtonActive {
  transform: scale(0.94);
  opacity: 0.82;
}

.hero {
  display: flex;
  flex-direction: column;
  padding: 0 40rpx;
  margin-top: 96rpx;
  animation: fadeUp 0.8s cubic-bezier(0.22, 0.68, 0.3, 1) both;
}

.heroTitle {
  display: block;
  margin-top: 0;
  font-size: 92rpx;
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: 4rpx;
  color: #ffffff;
  text-shadow: 0 8rpx 40rpx rgba(3, 12, 32, 0.5);
}

.heroSubtitle {
  display: block;
  margin-top: 20rpx;
  font-size: 32rpx;
  letter-spacing: 6rpx;
  color: rgba(233, 242, 255, 0.72);
}

.parseCard {
  position: relative;
  margin: 160rpx 32rpx 0;
  padding: 40rpx;
  overflow: hidden;
  border: 1rpx solid var(--glass-border);
  border-radius: 44rpx;
  background: var(--glass-fill);
  box-shadow: var(--glass-shadow), inset 0 1rpx 0 rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(44rpx) saturate(170%);
  -webkit-backdrop-filter: blur(44rpx) saturate(170%);
  animation: fadeUp 0.8s cubic-bezier(0.22, 0.68, 0.3, 1) 0.12s both;
}

.cardHeader {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.cardLabel {
  font-size: 26rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
  color: rgba(255, 255, 255, 0.92);
}

.cardMeta {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.55);
}

.urlField {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  height: 108rpx;
  margin-bottom: 32rpx;
  padding: 0 14rpx 0 28rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.68);
  border-radius: 26rpx;
  background: rgba(255, 255, 255, 0.93);
  box-shadow: inset 0 2rpx 8rpx rgba(8, 20, 40, 0.06), 0 10rpx 30rpx rgba(2, 8, 22, 0.18);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.urlFieldFocused {
  border-color: rgba(61, 139, 255, 0.85);
  box-shadow: 0 0 0 6rpx rgba(61, 139, 255, 0.18), inset 0 2rpx 8rpx rgba(8, 20, 40, 0.06);
}

.urlInputWrap {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
}

.pasteButton {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 68rpx;
  padding: 0 26rpx;
  border: 1rpx solid rgba(61, 139, 255, 0.32);
  border-radius: 18rpx;
  background: linear-gradient(135deg, rgba(61, 139, 255, 0.16) 0%, rgba(61, 139, 255, 0.08) 100%);
}

.pasteButtonActive {
  transform: scale(0.96);
  opacity: 0.82;
}

.pasteButtonText {
  font-size: 24rpx;
  font-weight: 600;
  color: #2f6bff;
}

.parseButton {
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.parseButtonInner {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.parseButtonLoader {
  margin-right: 12rpx;
}

.parseButtonText {
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 4rpx;
  color: #ffffff;
}

.cardFooter {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 26rpx;
}

.cardFooterText {
  margin-left: 10rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.55);
}

.resultSection {
  margin: 32rpx 32rpx 0;
  padding: 28rpx;
  border: 1rpx solid var(--glass-border);
  border-radius: 36rpx;
  background: var(--glass-fill);
  box-shadow: var(--glass-shadow), inset 0 1rpx 0 rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(44rpx) saturate(170%);
  -webkit-backdrop-filter: blur(44rpx) saturate(170%);
  animation: fadeUp 0.6s cubic-bezier(0.22, 0.68, 0.3, 1) both;
}

.resultHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.resultAuthor {
  display: flex;
  align-items: center;
  min-width: 0;
}

.resultAuthorText {
  max-width: 380rpx;
  margin-left: 10rpx;
  overflow: hidden;
  font-size: 26rpx;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #ffffff;
}

.resultType {
  flex-shrink: 0;
  margin-left: 20rpx;
  padding: 4rpx 14rpx;
  border-radius: 10rpx;
  font-size: 22rpx;
  color: #9cc4ff;
  background: rgba(79, 157, 255, 0.18);
}

.resultDesc {
  display: -webkit-box;
  margin-top: 16rpx;
  overflow: hidden;
  font-size: 26rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.86);
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.mediaVideoWrap {
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: 24rpx;
  background: #000000;
}

.mediaVideo {
  width: 100%;
  height: 422rpx;
}

.imageGrid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 20rpx;
}

.imageItem {
  width: 48.5%;
  height: 300rpx;
  margin-bottom: 16rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.1);
}

.imageItemSingle {
  width: 100%;
  height: 520rpx;
}

.downloadButton {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 84rpx;
  margin-top: 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.55);
  border-radius: 42rpx;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 12rpx 28rpx rgba(3, 10, 26, 0.24);
}

.downloadButtonActive {
  transform: scale(0.98);
  opacity: 0.86;
}

.downloadButtonText {
  margin-left: 10rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #2f6bff;
}

.pageFooter {
  margin-top: auto;
  padding-top: 60rpx;
  text-align: center;
  animation: fadeIn 1s ease 0.5s both;
}

.footerText {
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: rgba(255, 255, 255, 0.32);
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(36rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

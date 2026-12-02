<template>
  <view
    v-if="notice.visible"
    class="responseNotice"
    :class="notice.success ? 'isSuccess' : 'isError'"
    :style="{ top: `${top}px`, width: `${width}px` }"
  >
    <view class="noticeCode">{{ notice.code }}</view>
    <view class="noticeMessageBox">
      <view v-if="scrolling" class="marquee">
        <view class="marqueeTrack" :style="{ animationDuration: `${marqueeDuration}s` }">
          <text class="marqueeText">{{ notice.message }}</text>
          <text class="marqueeText">{{ notice.message }}</text>
        </view>
      </view>
      <text v-else class="noticeMessage">{{ notice.message }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { responseNoticeState as notice } from '@/utils/responseNotice'

// 弹窗顶部距离（px）与宽度（px），由页面传入以避开右上角按钮
defineProps({
  top: {
    type: Number,
    default: 0
  },
  width: {
    type: Number,
    default: 0
  }
})

// 文案过长时改为单行滚动
const scrolling = computed(() => (notice.message || '').length > 8)
const marqueeDuration = computed(() => Math.min(20, Math.max(8, (notice.message || '').length * 0.5)))
</script>

<style lang="scss" scoped>
.responseNotice {
  position: fixed;
  left: 32rpx;
  z-index: 999;
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  border-radius: 24rpx;
  background: rgba(18, 26, 42, 0.86);
  box-shadow: 0 16rpx 40rpx rgba(2, 8, 22, 0.45);
  backdrop-filter: blur(30rpx) saturate(160%);
  -webkit-backdrop-filter: blur(30rpx) saturate(160%);
  animation: noticeDrop 0.32s cubic-bezier(0.22, 0.68, 0.3, 1) both;
}

.noticeCode {
  flex-shrink: 0;
  min-width: 76rpx;
  margin-right: 18rpx;
  padding: 6rpx 14rpx;
  border-radius: 14rpx;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  color: #ffffff;
}

.isSuccess .noticeCode {
  background: #22c55e;
  box-shadow: 0 6rpx 16rpx rgba(34, 197, 94, 0.4);
}

.isError .noticeCode {
  background: #ef4444;
  box-shadow: 0 6rpx 16rpx rgba(239, 68, 68, 0.4);
}

.noticeMessageBox {
  flex: 1;
  overflow: hidden;
}

.noticeMessage {
  display: block;
  font-size: 26rpx;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: rgba(255, 255, 255, 0.92);
}

.marquee {
  width: 100%;
  overflow: hidden;
}

.marqueeTrack {
  display: inline-flex;
  white-space: nowrap;
  animation-name: marqueeMove;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.marqueeText {
  flex-shrink: 0;
  margin-right: 48rpx;
  font-size: 26rpx;
  line-height: 1.5;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.92);
}

@keyframes marqueeMove {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes noticeDrop {
  from {
    opacity: 0;
    transform: translateY(-24rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

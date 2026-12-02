<template>
  <u-popup
    :show="show"
    mode="bottom"
    bg-color="transparent"
    :round="0"
    :safe-area-inset-bottom="true"
    @close="handleClose"
  >
    <view class="historySheet">
      <view class="sheetHandle" />

      <view class="sheetHeader">
        <text class="sheetTitle">解析历史</text>
        <text v-if="!loading" class="sheetCount">{{ list.length }} 条</text>
        <view class="sheetClose" hover-class="sheetCloseActive" @click="handleClose">
          <u-icon name="close" color="rgba(255, 255, 255, 0.9)" size="30rpx" />
        </view>
      </view>

      <view v-if="loading" class="sheetState">
        <u-loading-icon color="#7cb2ff" size="36rpx" />
        <text class="sheetStateText">加载中...</text>
      </view>

      <view v-else-if="!list.length" class="sheetState">
        <text class="sheetStateText">{{ errorText || '暂无解析记录' }}</text>
      </view>

      <scroll-view v-else class="historyList" scroll-y>
        <view v-for="item in list" :key="item.id" class="historyItem">
          <view class="itemTop">
            <view class="itemId">ID {{ item.id }}</view>
          </view>
          <text class="itemTitle">{{ item.title || '无标题' }}</text>
          <text class="itemOrigin">{{ formatOriginUrl(item.originUrl) }}</text>
        </view>
      </scroll-view>
    </view>
  </u-popup>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getParseHistory } from '@/api/history'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:show'])

const list = ref([])
const loading = ref(false)
const errorText = ref('')

async function fetchHistory() {
  loading.value = true
  errorText.value = ''
  try {
    const data = await getParseHistory()
    list.value = Array.isArray(data) ? data : []
  } catch (error) {
    list.value = []
    errorText.value = error.message || '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 清除分享文案里的反引号和多余换行，便于展示
function formatOriginUrl(text) {
  return (text || '').replace(/`/g, '').replace(/\s+/g, ' ').trim()
}

function handleClose() {
  emit('update:show', false)
}

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      fetchHistory()
    }
  }
)
</script>

<style lang="scss" scoped>
.historySheet {
  padding: 20rpx 32rpx 32rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.28);
  border-radius: 40rpx 40rpx 0 0;
  background: rgba(18, 26, 42, 0.94);
  box-shadow: 0 -20rpx 60rpx rgba(2, 8, 22, 0.5);
  backdrop-filter: blur(40rpx) saturate(160%);
  -webkit-backdrop-filter: blur(40rpx) saturate(160%);
}

.sheetHandle {
  width: 72rpx;
  height: 8rpx;
  margin: 0 auto 24rpx;
  border-radius: 4rpx;
  background: rgba(255, 255, 255, 0.28);
}

.sheetHeader {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.sheetTitle {
  font-size: 34rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
  color: #ffffff;
}

.sheetCount {
  margin-left: 16rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.5);
}

.sheetClose {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  margin-left: auto;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.sheetCloseActive {
  opacity: 0.7;
}

.sheetState {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320rpx;
}

.sheetStateText {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.55);
}

.historyList {
  height: 56vh;
}

.historyItem {
  margin-bottom: 20rpx;
  padding: 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.14);
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.06);
}

.itemTop {
  display: flex;
  align-items: center;
}

.itemId {
  padding: 4rpx 14rpx;
  border-radius: 10rpx;
  font-size: 22rpx;
  color: #9cc4ff;
  background: rgba(79, 157, 255, 0.18);
}

.itemTitle {
  display: -webkit-box;
  margin-top: 14rpx;
  overflow: hidden;
  font-size: 28rpx;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.92);
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.itemOrigin {
  display: -webkit-box;
  margin-top: 10rpx;
  overflow: hidden;
  font-size: 22rpx;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.48);
  word-break: break-all;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>

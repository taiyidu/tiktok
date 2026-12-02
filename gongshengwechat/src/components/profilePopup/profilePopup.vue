<template>
  <u-popup
    :show="show"
    mode="bottom"
    bg-color="transparent"
    :round="0"
    :safe-area-inset-bottom="true"
    @close="handleClose"
  >
    <view class="profileSheet">
      <view class="sheetHandle" />

      <view class="sheetHeader">
        <text class="sheetTitle">我的信息</text>
        <view class="sheetClose" hover-class="sheetCloseActive" @click="handleClose">
          <u-icon name="close" color="rgba(255, 255, 255, 0.9)" size="30rpx" />
        </view>
      </view>

      <view v-if="loading" class="sheetState">
        <u-loading-icon color="#7cb2ff" size="36rpx" />
        <text class="sheetStateText">加载中...</text>
      </view>

      <view v-else-if="!profile" class="sheetState">
        <text class="sheetStateText">{{ errorText || '暂无用户信息' }}</text>
      </view>

      <view v-else class="profileBody">
        <view class="avatar">
          <text class="avatarText">{{ avatarText }}</text>
        </view>
        <text class="profileName">{{ profile.username || '未命名用户' }}</text>
        <text class="profileId">ID {{ profile.id }}</text>

        <view class="infoCard">
          <view class="infoRow">
            <text class="infoLabel">用户名</text>
            <text class="infoValue">{{ profile.username || '-' }}</text>
          </view>
          <view class="infoRow">
            <text class="infoLabel">邮箱</text>
            <text class="infoValue">{{ profile.email || '未绑定' }}</text>
          </view>
          <view class="infoRow">
            <text class="infoLabel">注册时间</text>
            <text class="infoValue">{{ formatTime(profile.createTime) }}</text>
          </view>
        </view>
      </view>
    </view>
  </u-popup>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { getMyInfo } from '@/api/user'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:show'])

const profile = ref(null)
const loading = ref(false)
const errorText = ref('')

const avatarText = computed(() => {
  const name = profile.value?.username || ''
  return name ? name.charAt(0).toUpperCase() : 'U'
})

async function fetchProfile() {
  loading.value = true
  errorText.value = ''
  try {
    profile.value = await getMyInfo()
  } catch (error) {
    profile.value = null
    errorText.value = error.message || '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 2026-07-14T10:17:40 => 2026-07-14 10:17:40
function formatTime(value) {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 19)
}

function handleClose() {
  emit('update:show', false)
}

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      fetchProfile()
    }
  }
)
</script>

<style lang="scss" scoped>
.profileSheet {
  padding: 20rpx 32rpx 40rpx;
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

.profileBody {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 16rpx;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 128rpx;
  height: 128rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #5aa4ff 0%, #2f6bff 100%);
  box-shadow: 0 12rpx 32rpx rgba(47, 107, 255, 0.42), inset 0 1rpx 0 rgba(255, 255, 255, 0.5);
}

.avatarText {
  font-size: 52rpx;
  font-weight: 700;
  color: #ffffff;
}

.profileName {
  margin-top: 20rpx;
  font-size: 34rpx;
  font-weight: 600;
  color: #ffffff;
}

.profileId {
  margin-top: 10rpx;
  padding: 4rpx 16rpx;
  border-radius: 10rpx;
  font-size: 22rpx;
  color: #9cc4ff;
  background: rgba(79, 157, 255, 0.18);
}

.infoCard {
  width: 100%;
  margin-top: 32rpx;
  padding: 8rpx 28rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.14);
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.06);
}

.infoRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26rpx 0;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
}

.infoRow:last-child {
  border-bottom: none;
}

.infoLabel {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.55);
}

.infoValue {
  flex: 1;
  margin-left: 32rpx;
  font-size: 26rpx;
  text-align: right;
  color: rgba(255, 255, 255, 0.92);
  word-break: break-all;
}
</style>

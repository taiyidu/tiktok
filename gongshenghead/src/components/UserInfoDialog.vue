<template>
  <Teleport to="body">
    <Transition name="glass-fade">
      <div v-if="dialogVisible" class="user-overlay" @click.self="close">
        <Transition name="glass-panel">
          <div v-if="dialogVisible" class="glass-panel" role="dialog" aria-label="用户信息">
            <div class="glass-shine" aria-hidden="true"></div>
            <div class="glass-liquid" aria-hidden="true"></div>

            <header class="panel-header">
              <div class="panel-title">
                <span class="title-icon">👤</span>
                <span>用户信息</span>
              </div>
              <button class="close-btn" type="button" aria-label="关闭" @click="close">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </header>

            <div class="panel-body">
              <div v-if="loading" class="state-container">
                <div class="loading-spinner"></div>
                <p>加载中...</p>
              </div>

              <div v-else-if="!user" class="state-container">
                <el-icon class="empty-icon"><UserFilled /></el-icon>
                <p>未获取到用户信息</p>
              </div>

              <div v-else class="user-content">
                <div class="user-profile">
                  <div class="user-avatar">{{ avatarText }}</div>
                  <div class="user-meta">
                    <span class="user-name">{{ user.username || '未设置用户名' }}</span>
                    <span class="user-account">{{ user.email || '未绑定邮箱' }}</span>
                  </div>
                </div>

                <div class="info-list">
                  <div class="info-item">
                    <span class="info-label">用户ID</span>
                    <span class="info-value">{{ user.id }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">登录账号</span>
                    <span class="info-value">{{ user.username }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">邮箱</span>
                    <span class="info-value">{{ user.email || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">注册时间</span>
                    <span class="info-value">{{ formatTime(user.createTime) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <footer class="panel-footer">
              <button class="refresh-btn" type="button" :disabled="loading" @click="loadUserInfo">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M12.25 7A5.25 5.25 0 1 1 7 1.75"
                    stroke="currentColor"
                    stroke-width="1.4"
                    stroke-linecap="round"
                  />
                  <path
                    d="M12.25 2.5V7H7.75"
                    stroke="currentColor"
                    stroke-width="1.4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                刷新
              </button>
            </footer>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { UserFilled } from '@element-plus/icons-vue'
import type { UserInfo } from '@/types'
import { getUserInfo } from '@/api'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const dialogVisible = ref(props.visible)

watch(() => props.visible, (val) => {
  dialogVisible.value = val
})

watch(dialogVisible, (val) => {
  if (!val) {
    emit('close')
  }
})

const loading = ref(false)
const user = ref<UserInfo | null>(null)

// 头像取用户名首字
const avatarText = computed(() => {
  const source = user.value?.username || '?'
  return source.charAt(0).toUpperCase()
})

function close() {
  dialogVisible.value = false
}

async function loadUserInfo() {
  loading.value = true
  try {
    const response = await getUserInfo()
    if (response.code === 200) {
      user.value = response.data
    }
  } catch {
  } finally {
    loading.value = false
  }
}

watch(dialogVisible, (val) => {
  if (val) {
    loadUserInfo()
  }
})

function formatTime(timeStr: string): string {
  if (!timeStr) return '-'
  try {
    const date = new Date(timeStr)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return timeStr
  }
}
</script>

<style scoped>
.user-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(12px) saturate(120%);
  -webkit-backdrop-filter: blur(12px) saturate(120%);
}

.glass-panel {
  position: fixed;
  top: 72px;
  right: 20px;
  width: min(340px, calc(100vw - 40px));
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  overflow: hidden;
  isolation: isolate;
  background: rgba(72, 72, 78, 0.36);
  backdrop-filter: blur(60px) saturate(200%) brightness(1.08);
  -webkit-backdrop-filter: blur(60px) saturate(200%) brightness(1.08);
  border: 0.5px solid rgba(255, 255, 255, 0.28);
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.06) inset,
    0 1px 0 rgba(255, 255, 255, 0.22) inset,
    0 -1px 0 rgba(0, 0, 0, 0.12) inset,
    0 24px 48px rgba(0, 0, 0, 0.45),
    0 8px 16px rgba(0, 0, 0, 0.25);
  transform-origin: top right;
}

.glass-shine {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.32) 0%,
    rgba(255, 255, 255, 0.08) 28%,
    rgba(255, 255, 255, 0) 52%,
    rgba(255, 255, 255, 0.04) 100%
  );
  pointer-events: none;
  z-index: 0;
}

.glass-liquid {
  position: absolute;
  inset: -40%;
  border-radius: 50%;
  background:
    radial-gradient(ellipse 60% 50% at 20% 10%, rgba(120, 180, 255, 0.18) 0%, transparent 55%),
    radial-gradient(ellipse 50% 40% at 85% 20%, rgba(200, 140, 255, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse 40% 35% at 60% 90%, rgba(100, 220, 180, 0.08) 0%, transparent 45%);
  filter: blur(24px);
  pointer-events: none;
  z-index: 0;
  animation: liquid-drift 12s ease-in-out infinite alternate;
}

@keyframes liquid-drift {
  0% {
    transform: translate(0, 0) scale(1);
  }
  100% {
    transform: translate(-3%, 2%) scale(1.05);
  }
}

.panel-header,
.panel-body,
.panel-footer {
  position: relative;
  z-index: 1;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
  border-bottom: 0.5px solid rgba(255, 255, 255, 0.12);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: rgba(255, 255, 255, 0.95);
}

.title-icon {
  font-size: 1rem;
  filter: saturate(0.8);
}

.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: background 0.2s, color 0.2s, transform 0.15s;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  color: rgba(255, 255, 255, 0.95);
}

.close-btn:active {
  transform: scale(0.92);
}

.panel-body {
  padding: 18px 20px 14px;
}

.panel-footer {
  padding: 12px 16px 16px;
  border-top: 0.5px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border: 0.5px solid rgba(255, 255, 255, 0.2);
  border-radius: 980px;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.8125rem;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.15) inset,
    0 2px 8px rgba(0, 0, 0, 0.15);
  transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.refresh-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 20px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.875rem;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 2.5px solid rgba(255, 255, 255, 0.15);
  border-top-color: rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 12px;
  opacity: 0.45;
}

.user-content {
  width: 100%;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 4px 4px 16px;
  border-bottom: 0.5px solid rgba(255, 255, 255, 0.1);
}

.user-avatar {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #ff2442 0%, #ff6a3d 100%);
  box-shadow:
    0 6px 16px rgba(255, 36, 66, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.user-name {
  font-size: 1.0625rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-account {
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.5);
}

.info-list {
  padding-top: 12px;
  display: flex;
  flex-direction: column;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 0.5px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  margin-bottom: 6px;
  font-size: 0.8125rem;
  transition: background 0.2s, border-color 0.2s;
}

.info-item:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
}

.info-label {
  color: rgba(255, 255, 255, 0.45);
  flex-shrink: 0;
}

.info-value {
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-left: 12px;
}

.glass-fade-enter-active,
.glass-fade-leave-active {
  transition: opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1);
}

.glass-fade-enter-from,
.glass-fade-leave-to {
  opacity: 0;
}

.glass-panel-enter-active {
  transition:
    opacity 0.4s cubic-bezier(0.32, 0.72, 0, 1),
    transform 0.45s cubic-bezier(0.34, 1.3, 0.64, 1);
}

.glass-panel-leave-active {
  transition:
    opacity 0.25s cubic-bezier(0.32, 0.72, 0, 1),
    transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
}

.glass-panel-enter-from,
.glass-panel-leave-to {
  opacity: 0;
  transform: scale(0.88) translateY(-8px);
}

@media (max-width: 768px) {
  .glass-panel {
    top: 64px;
    right: 15px;
    width: calc(100vw - 30px);
    border-radius: 20px;
  }
}
</style>

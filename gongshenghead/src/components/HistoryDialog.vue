<template>
  <Teleport to="body">
    <Transition name="glass-fade">
      <div v-if="dialogVisible" class="history-overlay" @click.self="close">
        <Transition name="glass-panel">
          <div v-if="dialogVisible" class="glass-panel" role="dialog" aria-label="抓取记录">
            <div class="glass-shine" aria-hidden="true"></div>
            <div class="glass-liquid" aria-hidden="true"></div>

            <header class="panel-header">
              <div class="panel-title">
                <span class="title-icon">📋</span>
                <span>抓取记录</span>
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

              <div v-else-if="records.length === 0" class="state-container">
                <el-icon class="empty-icon"><Clock /></el-icon>
                <p>暂无抓取记录</p>
              </div>

              <div v-else class="records-container">
                <div class="records-header">
                  <span class="col-id">ID</span>
                  <span class="col-title">标题</span>
                  <span class="col-type">类型</span>
                  <span class="col-url">原链接</span>
                  <span class="col-download">下载链接</span>
                  <span class="col-time">时间</span>
                </div>
                <div class="records-list">
                  <div
                    v-for="record in records"
                    :key="record.id"
                    class="record-item"
                  >
                    <span class="col-id">{{ record.id }}</span>
                    <span class="col-title">{{ record.title }}</span>
                    <span class="col-type">
                      <span
                        class="type-badge"
                        :class="record.mediaType === 1 ? 'type-image' : 'type-video'"
                      >
                        {{ record.mediaType === 1 ? '图集' : '视频' }}
                      </span>
                    </span>
                    <span class="col-url">
                      <a
                        :href="record.originUrl"
                        target="_blank"
                        class="url-link"
                        rel="noopener noreferrer"
                      >
                        {{ truncateUrl(record.originUrl) }}
                      </a>
                    </span>
                    <span class="col-download">
                      <!-- <a
                        v-if="record.downloadUrls && record.downloadUrls.length > 0"
                        :href="record.downloadUrls[0]"
                        target="_blank"
                        class="url-link"
                        :title="record.downloadUrls.join('\n')"
                        rel="noopener noreferrer"
                      >
                        {{ truncateUrl(record.downloadUrls[0]) }}
                        <span v-if="record.downloadUrls.length > 1" class="url-count">+{{ record.downloadUrls.length - 1 }}</span>
                      </a>
                      <span v-else class="no-download">无</span> -->
                      <a
                        :href="record.downloadUrls"
                        target="_blank"
                        class="url-link"
                        rel="noopener noreferrer"
                      >
                        {{ truncateUrl(record.downloadUrls) }}
                      </a>
                    </span>
                    <span class="col-time">{{ formatTime(record.createTime) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <footer class="panel-footer">
              <button class="refresh-btn" type="button" :disabled="loading" @click="loadRecords">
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
import { ref, watch } from 'vue'
import { Clock } from '@element-plus/icons-vue'
import type { HistoryRecord } from '@/types'
import { getHistoryList } from '@/api'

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
const records = ref<HistoryRecord[]>([])

function close() {
  dialogVisible.value = false
}

async function loadRecords() {
  loading.value = true
  try {
    const response = await getHistoryList()
    if (response.code === 200) {
      records.value = response.data || []
    }
  } catch {
  } finally {
    loading.value = false
  }
}

watch(dialogVisible, (val) => {
  if (val) {
    loadRecords()
  }
})

function truncateUrl(url: string, maxLength: number = 30): string {
  if (url.length <= maxLength) return url
  const half = Math.floor((maxLength - 3) / 2)
  return url.slice(0, half) + '...' + url.slice(-half)
}

function formatTime(timeStr: string): string {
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
.history-overlay {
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
  width: min(720px, calc(100vw - 40px));
  max-height: min(70vh, 560px);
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
  flex: 1;
  min-height: 0;
  padding: 12px 16px;
  overflow-y: auto;
}

.panel-body::-webkit-scrollbar {
  width: 6px;
}

.panel-body::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
  border-radius: 3px;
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
  padding: 48px 20px;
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

.records-container {
  width: 100%;
}

.records-header {
  display: grid;
  grid-template-columns: 44px 90px 1fr 52px 1fr 1fr 100px;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 6px;
}

.records-list {
  max-height: 320px;
  overflow-y: auto;
}

.records-list::-webkit-scrollbar {
  width: 5px;
}

.records-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
}

.record-item {
  display: grid;
  grid-template-columns: 44px 90px 1fr 52px 1fr 1fr 100px;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 0.5px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  margin-bottom: 4px;
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.88);
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
}

.record-item:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.14);
  transform: translateY(-1px);
}

.col-id {
  color: rgba(255, 255, 255, 0.4);
}

.col-aweme {
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 0.75rem;
}

.col-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 980px;
  font-size: 0.6875rem;
  font-weight: 500;
  border: 0.5px solid transparent;
}

.type-video {
  background: rgba(48, 209, 88, 0.18);
  color: rgba(130, 240, 160, 0.95);
  border-color: rgba(48, 209, 88, 0.25);
}

.type-image {
  background: rgba(100, 180, 255, 0.15);
  color: rgba(140, 200, 255, 0.95);
  border-color: rgba(100, 180, 255, 0.22);
}

.url-link {
  color: rgba(100, 180, 255, 0.95);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}

.url-link:hover {
  text-decoration: underline;
}

.url-count {
  margin-left: 4px;
  color: rgba(130, 240, 160, 0.7);
  font-size: 0.6875rem;
}

.no-download {
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.75rem;
}

.col-time {
  color: rgba(255, 255, 255, 0.42);
  font-size: 0.75rem;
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
    max-height: calc(100vh - 80px);
    border-radius: 20px;
  }

  .records-header,
  .record-item {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .records-header {
    display: none;
  }

  .record-item {
    padding: 14px;
  }

  .download-urls {
    margin-top: 4px;
  }
}
</style>

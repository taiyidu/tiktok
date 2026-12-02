<template>
  <Transition name="fade-scale">
    <div v-if="announcement && show" class="announcement-overlay">
      <div class="announcement-card">
        <div class="announcement-header">
          <img 
            v-if="announcement.imageUrl" 
            :src="announcement.imageUrl" 
            class="announcement-icon"
            alt="公告图标"
          />
        </div>
        
        <div class="announcement-body">
          <p class="announcement-text">{{ announcement.content }}</p>
        </div>
        
        <div class="announcement-footer">
          <button class="announcement-btn" @click="close">
            我知道了
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Announcement } from '@/types'
import { getAnnouncement } from '@/api'

const announcement = ref<Announcement | null>(null)
const show = ref(false)

async function loadAnnouncement() {
  try {
    const response = await getAnnouncement()
    if (response.code === 200 && response.data) {
      announcement.value = response.data
      show.value = true
    }
  } catch {
  }
}

function close() {
  show.value = false
}

onMounted(() => {
  loadAnnouncement()
})
</script>

<style scoped>
.announcement-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 20px;
}

.announcement-card {
  width: 100%;
  max-width: 360px;
  background: rgba(40, 40, 45, 0.98);
  backdrop-filter: blur(20px) saturate(180%) brightness(1.05);
  -webkit-backdrop-filter: blur(20px) saturate(180%) brightness(1.05);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.08) inset,
    0 1px 0 rgba(255, 255, 255, 0.25) inset,
    0 -1px 0 rgba(0, 0, 0, 0.15) inset,
    0 25px 50px rgba(0, 0, 0, 0.6);
}

.announcement-header {
  padding: 24px 20px 12px;
  text-align: center;
}

.announcement-icon {
  width: 100px;
  height: 100px;
  object-fit: contain;
}

.announcement-body {
  padding: 0 24px 20px;
  text-align: center;
}

.announcement-text {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
  margin: 0;
  word-break: break-all;
}

.announcement-footer {
  padding: 16px 20px 24px;
}

.announcement-btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff3b30 0%, #ff2d55 100%);
  color: #ffffff;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    opacity 0.15s ease;
}

.announcement-btn:hover {
  opacity: 0.9;
  transform: scale(1.02);
  box-shadow: 0 4px 16px rgba(255, 59, 48, 0.4);
}

.announcement-btn:active {
  transform: scale(0.98);
}

.fade-scale-enter-active {
  transition:
    opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1),
    transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fade-scale-leave-active {
  transition:
    opacity 0.25s cubic-bezier(0.32, 0.72, 0, 1),
    transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
}

.fade-scale-enter-from .announcement-card,
.fade-scale-leave-to .announcement-card {
  transform: scale(0.9);
}

@media (max-width: 480px) {
  .announcement-card {
    max-width: 300px;
    border-radius: 16px;
  }
  
  .announcement-icon {
    width: 80px;
    height: 80px;
  }
  
  .announcement-body {
    padding: 0 20px 16px;
  }
  
  .announcement-text {
    font-size: 0.8125rem;
  }
  
  .announcement-btn {
    height: 40px;
    font-size: 0.875rem;
  }
}
</style>
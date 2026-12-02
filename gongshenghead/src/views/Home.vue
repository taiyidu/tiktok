<template>
  <div class="min-h-screen bg-primary">
    <div class="header-actions">
      <button class="user-btn" @click="userVisible = true">
        <el-icon><UserFilled /></el-icon>
        <span>我的</span>
      </button>
      <button class="history-btn" @click="historyVisible = true">
        <el-icon><Clock /></el-icon>
        <span>记录</span>
      </button>
      <button class="logout-btn" @click="handleLogout">
        <el-icon><SwitchButton /></el-icon>
        <span>退出</span>
      </button>
    </div>

    <section class="section">
      <h1 class="hero-title">太一度视频</h1>
      <p class="hero-subtitle">输入链接，获取作品</p>
    </section>

    <section class="section-input">
      <ParseInput :loading="parsing" @parse="handleParse" />
    </section>

    <section v-if="result" class="section-result">
      <div class="result-card">
        <div class="result-header">
          <span class="author-name">{{ result.author }}</span>
          <span class="author-label">创作者</span>
        </div>

        <p class="result-desc">{{ result.desc }}</p>

        <VideoPlayer v-if="result.type === 'VIDEO'" :src="result.downloadUrl" />

        <ImageCarousel
          v-else
          :images="result.imagesList || []"
          @preview="handlePreviewImage"
        />

        <div class="download-section">
          <el-button
            type="primary"
            size="large"
            :loading="downloading"
            class="custom-button"
            @click="handleDownload"
          >
            下载作品
          </el-button>
        </div>
      </div>
    </section>

    <section v-if="parsing" class="section-result">
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <p class="loading-text">正在解析中，请稍候...</p>
      </div>
    </section>

    <section v-if="!result && !parsing" class="section-result">
      <div class="empty-state">
        <el-icon class="empty-icon"><VideoPlay /></el-icon>
        <!-- <p class="empty-text">输入链接开始解析</p> -->
      </div>
    </section>

    <el-image-viewer
      v-if="previewVisible"
      :url-list="previewImages"
      :on-close="previewVisible = false"
    />

    <UserInfoDialog :visible="userVisible" @close="userVisible = false" />
    <HistoryDialog :visible="historyVisible" @close="historyVisible = false" />
    <Announcement />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay, Clock, SwitchButton, UserFilled } from '@element-plus/icons-vue'
import ParseInput from '@/components/ParseInput.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import ImageCarousel from '@/components/ImageCarousel.vue'
import HistoryDialog from '@/components/HistoryDialog.vue'
import UserInfoDialog from '@/components/UserInfoDialog.vue'
import Announcement from '@/components/Announcement.vue'
import { parseDouyinUrl } from '@/api'
import { downloadVideo, downloadImages } from '@/utils/download'
import { removeToken } from '@/utils/auth'
import type { ParseResult } from '@/types'

const result = ref<ParseResult | null>(null)
const downloading = ref(false)
const parsing = ref(false)
const previewVisible = ref(false)
const previewImages = ref<string[]>([])
const historyVisible = ref(false)
const userVisible = ref(false)

async function handleParse(url: string) {
  parsing.value = true
  result.value = null
  try {
    const response = await parseDouyinUrl(url)
    if (response.code === 200) {
      result.value = response.data
      ElMessage.success('解析成功')
    } else {
      ElMessage.error(response.message || '解析失败')
    }
  } catch {
  } finally {
    parsing.value = false
  }
}

async function handleDownload() {
  if (!result.value) return

  downloading.value = true
  try {
    if (result.value.type === 'VIDEO') {
      await downloadVideo(result.value.downloadUrl)
    } else {
      await downloadImages(result.value.imagesList || [])
    }
    downloading.value = false
    ElMessage.success('下载已开始，请在浏览器下载栏查看')
  } catch {
    downloading.value = false
    ElMessage.error('下载失败，请重试')
  }
}

function handlePreviewImage() {
  if (result.value?.type === 'IMAGES') {
    previewImages.value = result.value.imagesList || []
    previewVisible.value = true
  }
}

function handleLogout() {
  removeToken()
  window.location.href = '/login'
}
</script>
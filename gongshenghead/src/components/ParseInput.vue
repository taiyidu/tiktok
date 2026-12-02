<template>
  <div class="input-container">
    <div class="input-wrapper">
      <el-input
        v-model="inputValue"
        placeholder="粘贴链接"
        class="flex-1 custom-input"
        size="large"
        :disabled="loading"
        @keyup.enter="handleSubmit"
      />
      <el-button
        type="primary"
        size="large"
        :loading="loading"
        :disabled="!inputValue.trim() || loading"
        class="custom-button"
        @click="handleSubmit"
      >
        解析
      </el-button>
    </div>
    <p class="hint-text"></p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'parse', url: string): void
}>()

const inputValue = ref('')

function handleSubmit() {
  const url = inputValue.value.trim()
  if (!url) return
  emit('parse', url)
}
</script>
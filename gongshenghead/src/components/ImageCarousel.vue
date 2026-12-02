<template>
  <div class="image-list">
    <img 
      v-for="(img, index) in images" 
      :key="index" 
      :src="img" 
      class="image-item"
      @click="handlePreview"
    />
    <p class="image-count">共 {{ images.length }} 张图片</p>
  </div>
</template>

<style scoped>
.image-list {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.image-item {
  width: 100%;
  height: auto;
  max-height: 500px;
  object-fit: contain;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.image-count {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .image-list {
    max-width: 90%;
  }
  
  .image-item {
    max-height: 350px;
  }
}
</style>

<script setup lang="ts">
defineProps<{
  images: string[]
}>()

const emit = defineEmits<{
  (e: 'preview'): void
}>()

function handlePreview() {
  emit('preview')
}
</script>
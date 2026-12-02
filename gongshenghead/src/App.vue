<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { isMobile } from '@/utils/device'

import imageForPc from '@/assets/images/imageforpc.png'
import imageForPhone from '@/assets/images/imageforphone.png'

onMounted(() => {
  const body = document.body
  const imageUrl = isMobile() ? imageForPhone : imageForPc
  body.style.backgroundImage = `url(${imageUrl})`
})
</script>
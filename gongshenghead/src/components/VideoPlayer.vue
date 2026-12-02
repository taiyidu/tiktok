<template>
  <div class="video-container">
    <!-- 🌟 核心：用 iframe 承载视频播放，彻底绕过父页面的跨域/防盗链限制 -->
    <iframe
      ref="iframeRef"
      :srcdoc="iframeContent"
      frameborder="0"
      scrolling="no"
      allowfullscreen
      sandbox="allow-scripts allow-same-origin"
      class="video-iframe"
    ></iframe>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// 🌟 组件 Props：控制 iframe 内 Video.js 的初始化配置
const props = withDefaults(
  defineProps<{
    /** 视频直链（抖音等源站地址） */
    src: string
    /** 是否自动播放（受浏览器策略限制，静音时成功率更高） */
    autoplay?: boolean
    /** 视频封面图 URL */
    poster?: string
    /** 是否显示控制条 */
    controls?: boolean
    /** 是否显示倍速播放按钮 */
    showPlaybackRates?: boolean
    /** 是否显示全屏按钮 */
    showFullscreen?: boolean
    /** 是否显示画中画按钮 */
    showPictureInPicture?: boolean
  }>(),
  {
    autoplay: true,
    poster: '',
    controls: true,
    showPlaybackRates: true,
    showFullscreen: true,
    showPictureInPicture: false
  }
)

/** Video.js 版本（CDN 锁定版本，避免升级带来的样式/API 变动） */
const VIDEO_JS_VERSION = '8.16.1'

/** 自定义主题色（抖音红主色调） */
const THEME_COLOR = '#ff2442'

/**
 * 转义 HTML 属性中的特殊字符，防止视频 URL 中包含引号/尖括号导致 srcdoc 注入断裂
 */
function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// 🌟 动态生成 iframe 的 HTML 内容
// 1. 强制声明 <meta name="referrer" content="no-referrer"> 去掉 Referer 请求头，绕过防盗链
// 2. 注入 Video.js（CDN）并应用自定义主题
// 3. 根据 Vue Props 决定播放器初始化配置和控件显隐
const iframeContent = computed(() => {
  if (!props.src) return ''

  const safeSrc = escapeAttr(props.src.trim())
  const safePoster = props.poster ? escapeAttr(props.poster.trim()) : ''
  // 倍速档位；不需要倍速时传空数组，Video.js 不会渲染倍速按钮
  const rates = props.showPlaybackRates ? '[0.5, 1, 1.25, 1.5, 2]' : '[]'
  // 根据需要显隐的控件，给 body 打标记 class，由注入的 CSS 精准隐藏
  const bodyClass = [
    props.showPictureInPicture ? '' : 'hide-pip',
    props.showFullscreen ? '' : 'hide-fullscreen'
  ]
    .filter(Boolean)
    .join(' ')

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <!-- 🌟 关键：彻底禁用 referrer 发送，绕过抖音防盗链 -->
      <meta name="referrer" content="no-referrer">
      <!-- Video.js 官方样式 -->
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/video.js@${VIDEO_JS_VERSION}/dist/video-js.min.css">
      <style>
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background-color: #000;
          overflow: hidden;
        }

        /* 播放器铺满整个 iframe */
        #douyin-player,
        .video-js {
          width: 100%;
          height: 100%;
          font-size: 14px;
        }

        /* ===== 自定义主题色：${THEME_COLOR} ===== */
        /* 已播放进度条 / 音量条 / 滑动条 */
        .video-js .vjs-play-progress,
        .video-js .vjs-volume-level,
        .video-js .vjs-slider-bar,
        .video-js .vjs-play-progress .vjs-time-tooltip {
          background-color: ${THEME_COLOR};
        }
        /* 进度条末端的小圆点 */
        .video-js .vjs-play-progress::before {
          background-color: ${THEME_COLOR};
          color: ${THEME_COLOR};
          font-size: 12px;
        }
        /* 控制条改为渐变半透明，贴合暗色科技风 */
        .video-js .vjs-control-bar {
          background: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0));
        }
        /* 大播放按钮（配合 vjs-big-play-centered 居中显示） */
        .video-js .vjs-big-play-button {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          line-height: 76px;
          border: 2px solid ${THEME_COLOR};
          background-color: rgba(255, 36, 66, 0.75);
          transition: background-color .2s ease, transform .2s ease;
        }
        .video-js .vjs-big-play-button:hover,
        .video-js .vjs-big-play-button:focus {
          background-color: ${THEME_COLOR};
          transform: scale(1.05);
        }
        .video-js .vjs-big-play-button .vjs-icon-placeholder::before {
          font-size: 40px;
        }
        /* 倍速菜单高亮色 */
        .video-js .vjs-menu-item.vjs-selected {
          background-color: ${THEME_COLOR};
        }

        /* ===== 按 Props 隐藏指定控件 ===== */
        body.hide-pip .vjs-picture-in-picture-control {
          display: none !important;
        }
        body.hide-fullscreen .vjs-fullscreen-control {
          display: none !important;
        }
      </style>
    </head>
    <body class="${bodyClass}">
      <!-- vjs-big-play-centered：让大播放按钮显示在视频正中央 -->
      <video
        id="douyin-player"
        class="video-js vjs-fill vjs-big-play-centered"
        preload="auto"
        playsinline
        webkit-playsinline
        ${safePoster ? `poster="${safePoster}"` : ''}
      >
        <source src="${safeSrc}" type="video/mp4">
        您的浏览器不支持视频播放
      </video>

      <!-- Video.js 运行时（普通 script，保证按顺序加载后再执行初始化） -->
      <script src="https://cdn.jsdelivr.net/npm/video.js@${VIDEO_JS_VERSION}/dist/video.min.js"><\/script>
      <script>
        var player = videojs('douyin-player', {
          // 🌟 以下配置全部由 Vue Props 控制
          autoplay: ${props.autoplay},
          controls: ${props.controls},
          preload: 'auto',
          fill: true,                 // 铺满 iframe 容器
          playsinline: true,          // iOS 内联播放，不强制全屏
          playbackRates: ${rates},    // 倍速档位（空数组则隐藏倍速按钮）
          controlBar: {
            pictureInPictureToggle: ${props.showPictureInPicture},
            fullscreenToggle: ${props.showFullscreen},
            remainingTimeDisplay: false
          },
          userActions: {
            hotkeys: true            // 启用空格/方向键快捷键
          }
        });
      <\/script>
    </body>
    </html>
  `
})
</script>

<style scoped>
.video-container {
  position: relative;
  width: 100%;
  /* 16:9 比例容器，也可以根据需要自适应 */
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.video-iframe {
  width: 100%;
  height: 100%;
  display: block;
  border: none;
}
</style>

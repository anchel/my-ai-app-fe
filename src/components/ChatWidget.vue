<template>
  <div 
    class="chat-widget-container" 
    :style="widgetStyle" 
    ref="widgetRef"
  >
    <!-- Chat Button -->
    <el-button
      class="chat-trigger-btn"
      type="primary"
      circle
      size="large"
      @mousedown.prevent="onMouseDown"
      @click="handleButtonClick"
    >
      <el-icon :size="24">
        <ChatDotRound v-if="!isOpen" />
        <Close v-else />
      </el-icon>
    </el-button>

    <!-- Chat Window -->
    <transition name="chat-fade">
      <el-card v-if="isOpen" class="chat-window" :style="chatStyle" shadow="always">
        <template #header>
          <div class="chat-header">
            <span>智能客服 (Gemini)</span>
            <el-button link @click="toggleChat">
              <el-icon :size="18"><Close /></el-icon>
            </el-button>
          </div>
        </template>
        
        <div class="chat-body" ref="chatBodyRef">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            class="chat-message-row"
            :class="msg.role"
          >
            <div class="chat-bubble">
              {{ msg.text }}
            </div>
          </div>
          
          <div v-if="loading" class="chat-message-row bot">
            <div class="chat-bubble typing">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>

        <div class="chat-footer">
          <el-input
            v-model="inputMsg"
            placeholder="输入您的问题..."
            @keyup.enter="sendMessage"
            :disabled="loading"
          >
            <template #append>
              <el-button icon="Position" @click="sendMessage" :disabled="!inputMsg.trim() || loading" />
            </template>
          </el-input>
        </div>
      </el-card>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ChatDotRound, Close, Position } from '@element-plus/icons-vue'
import { sendChatMessage } from '@/api/chat'

interface Message {
  role: 'user' | 'bot'
  text: string
}

const isOpen = ref(false)
const inputMsg = ref('')
const loading = ref(false)
const messages = ref<Message[]>([
  { role: 'bot', text: '您好！我是智能客服，有什么我可以帮您的吗？' }
])
const chatBodyRef = ref<HTMLElement | null>(null)
const widgetRef = ref<HTMLElement | null>(null)

// Dragging logic
const isDragging = ref(false)
const hasMoved = ref(false)
const position = ref({ left: -1, top: -1 })
let startX = 0
let startY = 0
let initialLeft = 0
let initialTop = 0

const widgetStyle = computed(() => {
  if (position.value.left !== -1) {
    return {
      left: `${position.value.left}px`,
      top: `${position.value.top}px`,
      bottom: 'auto',
      right: 'auto'
    }
  }
  return {
    left: '30px',
    bottom: '30px'
  }
})

const chatStyle = ref({
  bottom: '80px',
  left: '0px',
  transformOrigin: 'bottom left'
})

function updateChatStyle() {
  if (!widgetRef.value) return
  const rect = widgetRef.value.getBoundingClientRect()
  const windowWidth = window.innerWidth
  const windowHeight = window.innerHeight
  
  const style: any = {}
  let originY = 'bottom'
  let originX = 'left'

  if (rect.top < 520) {
    style.top = '70px'
    style.bottom = 'auto'
    originY = 'top'
  } else {
    style.bottom = '80px'
    style.top = 'auto'
    originY = 'bottom'
  }
  
  if (rect.left + 340 > windowWidth) {
    style.right = '0px'
    style.left = 'auto'
    originX = 'right'
  } else {
    style.left = '0px'
    style.right = 'auto'
    originX = 'left'
  }
  
  style.transformOrigin = `${originY} ${originX}`
  chatStyle.value = style
}

function onMouseDown(e: MouseEvent) {
  isDragging.value = true
  hasMoved.value = false
  
  if (widgetRef.value) {
    const rect = widgetRef.value.getBoundingClientRect()
    initialLeft = rect.left
    initialTop = rect.top
  }
  
  startX = e.clientX
  startY = e.clientY

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

function onMouseMove(e: MouseEvent) {
  if (!isDragging.value) return
  
  const dx = e.clientX - startX
  const dy = e.clientY - startY
  
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    hasMoved.value = true
  }
  
  if (hasMoved.value) {
    position.value = {
      left: initialLeft + dx,
      top: initialTop + dy
    }
    if (isOpen.value) {
      updateChatStyle()
    }
  }
}

function onMouseUp() {
  isDragging.value = false
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
}

onUnmounted(() => {
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
})

function handleButtonClick() {
  if (!hasMoved.value) {
    toggleChat()
  }
}

function toggleChat() {
  if (!isOpen.value) {
    updateChatStyle()
  }
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    scrollToBottom()
  }
}

async function sendMessage() {
  const text = inputMsg.value.trim()
  if (!text || loading.value) return

  // Add user message
  messages.value.push({ role: 'user', text })
  inputMsg.value = ''
  scrollToBottom()

  // Set loading state
  loading.value = true

  try {
    const res = await sendChatMessage(text)
    if (res.code === 0 && res.data) {
      messages.value.push({ role: 'bot', text: res.data })
    } else {
      messages.value.push({ role: 'bot', text: '抱歉，系统出现了一些异常，请稍后再试。' })
    }
  } catch (e) {
    messages.value.push({ role: 'bot', text: '抱歉，无法连接到客服系统，请检查网络。' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (chatBodyRef.value) {
      chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
    }
  })
}
</script>

<style scoped>
.chat-widget-container {
  position: fixed;
  bottom: 30px;
  left: 30px;
  z-index: 1000;
  cursor: move;
}

.chat-trigger-btn {
  width: 56px;
  height: 56px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  cursor: inherit;
}

.chat-trigger-btn:hover {
  transform: scale(1.1);
}

.chat-window {
  position: absolute;
  width: 340px;
  height: 500px;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

/* Override el-card padding */
.chat-window :deep(.el-card__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
  height: calc(100% - 55px);
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1d1d1f;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background-color: #f5f5f7;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-message-row {
  display: flex;
  width: 100%;
}

.chat-message-row.user {
  justify-content: flex-end;
}

.chat-message-row.bot {
  justify-content: flex-start;
}

.chat-bubble {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.chat-message-row.user .chat-bubble {
  background-color: #007aff;
  color: white;
  border-bottom-right-radius: 4px;
}

.chat-message-row.bot .chat-bubble {
  background-color: white;
  color: #1d1d1f;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}

.chat-footer {
  padding: 12px;
  background-color: white;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

/* Typing indicator */
.typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
}

.dot {
  width: 6px;
  height: 6px;
  background-color: #8e8e93;
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out both;
}

.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

/* Transition */
.chat-fade-enter-active,
.chat-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.chat-fade-enter-from,
.chat-fade-leave-to {
  opacity: 0;
  transform: scale(0.5);
}
</style>

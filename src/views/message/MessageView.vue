<template>
  <div class="message-view">
    <el-card shadow="never" class="message-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">消息中心</span>
          <el-button type="primary" link icon="Check" @click="handleMarkAllRead" :loading="markingAll">全部标为已读</el-button>
        </div>
      </template>

      <div class="message-list">
        <div 
          v-for="msg in messages" 
          :key="msg.id" 
          class="message-item"
          :class="{ unread: !msg.isRead }"
          @click="handleMarkRead(msg)"
        >
          <div class="message-icon" :class="msg.type">
            <el-icon><component :is="getIcon(msg.type)" /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-header">
              <span class="message-title">{{ msg.title }}</span>
              <span class="message-time">{{ msg.time }}</span>
            </div>
            <p class="message-desc">{{ msg.description }}</p>
          </div>
          <div class="message-action" v-if="!msg.isRead">
            <span class="unread-dot"></span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Bell, InfoFilled, WarningFilled, SuccessFilled } from '@element-plus/icons-vue'
import { getMessages, markMessageRead, markAllMessagesRead } from '@/api/message'
import { ElMessage } from 'element-plus'

const messages = ref<any[]>([])
const markingAll = ref(false)

async function fetchMessages() {
  const res = await getMessages()
  if (res.code === 0) {
    messages.value = res.data
  }
}

async function handleMarkRead(msg: any) {
  if (msg.isRead) return
  try {
    const res = await markMessageRead(msg.id)
    if (res.code === 0) {
      msg.isRead = true
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

async function handleMarkAllRead() {
  markingAll.value = true
  try {
    const res = await markAllMessagesRead()
    if (res.code === 0) {
      ElMessage.success('已全部标为已读')
      messages.value.forEach(m => m.isRead = true)
    }
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    markingAll.value = false
  }
}

onMounted(() => {
  fetchMessages()
})

function getIcon(type: string) {
  const map: Record<string, any> = {
    'warning': WarningFilled,
    'info': InfoFilled,
    'success': SuccessFilled,
    'bell': Bell
  }
  return map[type] || Bell
}
</script>

<style scoped>
.message-view {
  max-width: 800px;
  margin: 0 auto;
}

.message-card {
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.message-card :deep(.el-card__header) {
  padding: 16px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.message-card :deep(.el-card__body) {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.message-list {
  display: flex;
  flex-direction: column;
}

.message-item {
  display: flex;
  align-items: flex-start;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
  transition: background-color 0.2s;
  cursor: pointer;
}

.message-item:hover {
  background-color: rgba(0, 0, 0, 0.015);
}

.message-item:last-child {
  border-bottom: none;
}

.message-item.unread .message-title {
  font-weight: 600;
  color: #1d1d1f;
}

.message-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 20px;
}

.message-icon.warning { background: rgba(255, 59, 48, 0.1); color: #ff3b30; }
.message-icon.info { background: rgba(0, 102, 204, 0.1); color: #0066cc; }
.message-icon.success { background: rgba(52, 199, 89, 0.1); color: #34c759; }
.message-icon.bell { background: rgba(142, 142, 147, 0.1); color: #8e8e93; }

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.message-title {
  font-size: 15px;
  color: #515154;
}

.message-time {
  font-size: 12px;
  color: #86868b;
  white-space: nowrap;
}

.message-desc {
  margin: 0;
  font-size: 14px;
  color: #86868b;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-left: 12px;
}

.unread-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #0066cc;
}
</style>

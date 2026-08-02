<template>
  <div class="profile-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="profile-card" shadow="hover">
          <div class="avatar-wrapper">
            <el-avatar :size="120" :src="userInfo.avatar" class="large-avatar">
              {{ userInfo.avatar ? '' : userInfo.username.charAt(0).toUpperCase() }}
            </el-avatar>
          </div>
          <h2 class="username">{{ userInfo.username }}</h2>
          <p class="role-text"><el-tag size="small" effect="dark">{{ userInfo.role }}</el-tag></p>
          
          <el-divider />
          
          <div class="info-list">
            <div class="info-item">
              <el-icon><Message /></el-icon>
              <span>{{ userInfo.email }}</span>
            </div>
            <div class="info-item">
              <el-icon><Key /></el-icon>
              <span>UID: {{ userInfo.id }}</span>
            </div>
            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span>加入时间: {{ formatDate(userInfo.createdAt) }}</span>
            </div>
            <div class="info-item">
              <el-icon><CircleCheck /></el-icon>
              <span>状态: <el-tag :type="userInfo.status === 'active' ? 'success' : 'danger'" size="small">{{ userInfo.status === 'active' ? '正常' : '禁用' }}</el-tag></span>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>近期活动</span>
            </div>
          </template>
          <el-empty description="暂无近期活动记录" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Message, Calendar, Key, CircleCheck } from '@element-plus/icons-vue'
import { getUserProfile } from '@/api/userProfile'
import { ElMessage } from 'element-plus'

const userInfo = ref({
  id: 0,
  username: '',
  email: '',
  role: '',
  avatar: '',
  status: '',
  createdAt: ''
})

async function fetchProfile() {
  try {
    const res = await getUserProfile()
    if (res.code === 0) {
      userInfo.value = res.data
    } else {
      ElMessage.error(res.message || '获取个人信息失败')
    }
  } catch (e) {
    ElMessage.error('网络错误')
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.profile-container {
  padding: 10px;
}

.profile-card {
  text-align: center;
}

.avatar-wrapper {
  margin: 20px 0;
}

.large-avatar {
  border: 4px solid #f0f2f5;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  font-size: 40px;
  background: linear-gradient(135deg, #409eff, #7c3aed);
}

.username {
  margin: 10px 0 5px;
  font-size: 24px;
  color: #303133;
}

.role-text {
  margin-bottom: 20px;
}

.info-list {
  text-align: left;
  padding: 0 20px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}

.info-item .el-icon {
  font-size: 16px;
  color: #909399;
}
</style>

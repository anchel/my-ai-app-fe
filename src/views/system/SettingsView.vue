<template>
  <div class="settings-page">
    <el-card shadow="never" class="settings-card">
      <template #header>
        <span class="card-title">系统设置</span>
      </template>

      <el-tabs v-model="activeTab" tab-position="left" class="settings-tabs" @tab-change="onTabChange">
        <!-- 基本设置 -->
        <el-tab-pane label="基本设置" name="basic">
          <h3 class="section-title">站点信息</h3>
          <el-form :model="basicForm" label-width="120px" style="max-width: 560px" v-loading="loadingBasic">
            <el-form-item label="站点名称">
              <el-input v-model="basicForm.siteName" />
            </el-form-item>
            <el-form-item label="站点描述">
              <el-input v-model="basicForm.description" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item label="站点 Logo">
              <el-upload action="#" :auto-upload="false" :show-file-list="false">
                <el-button type="primary" plain>上传 Logo</el-button>
              </el-upload>
            </el-form-item>
            <el-form-item label="ICP 备案号">
              <el-input v-model="basicForm.icp" placeholder="如：京ICP备XXXXXXXX号" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveBasic">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 安全设置 -->
        <el-tab-pane label="安全设置" name="security">
          <h3 class="section-title">安全配置</h3>
          <el-form :model="securityForm" label-width="140px" style="max-width: 560px" v-loading="loadingSecurity">
            <el-form-item label="登录验证码">
              <el-switch v-model="securityForm.captcha" />
            </el-form-item>
            <el-form-item label="两步验证">
              <el-switch v-model="securityForm.twoFactor" />
            </el-form-item>
            <el-form-item label="登录失败锁定">
              <el-input-number v-model="securityForm.maxAttempts" :min="3" :max="10" />
              <span class="form-tip">次后锁定账号</span>
            </el-form-item>
            <el-form-item label="密码最小长度">
              <el-input-number v-model="securityForm.minPasswordLen" :min="6" :max="20" />
            </el-form-item>
            <el-form-item label="会话超时">
              <el-select v-model="securityForm.sessionTimeout" style="width: 200px">
                <el-option label="30 分钟" :value="30" />
                <el-option label="1 小时" :value="60" />
                <el-option label="2 小时" :value="120" />
                <el-option label="24 小时" :value="1440" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSecurity">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 通知设置 -->
        <el-tab-pane label="通知设置" name="notification">
          <h3 class="section-title">通知方式</h3>
          <el-form label-width="140px" style="max-width: 560px" v-loading="loadingNotification">
            <el-form-item label="邮件通知">
              <el-switch v-model="notifyForm.email" />
            </el-form-item>
            <el-form-item label="站内消息">
              <el-switch v-model="notifyForm.inApp" />
            </el-form-item>
            <el-form-item label="系统异常通知">
              <el-switch v-model="notifyForm.errorAlert" />
            </el-form-item>
            <el-form-item label="SMTP 服务器" v-if="notifyForm.email">
              <el-input v-model="notifyForm.smtpHost" placeholder="smtp.example.com" />
            </el-form-item>
            <el-form-item label="SMTP 端口" v-if="notifyForm.email">
              <el-input-number v-model="notifyForm.smtpPort" :min="1" :max="65535" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveNotification">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getBasicSettings, updateBasicSettings,
  getSecuritySettings, updateSecuritySettings,
  getNotificationSettings, updateNotificationSettings,
} from '@/api/settings'

const activeTab = ref('basic')
const loadingBasic = ref(false)
const loadingSecurity = ref(false)
const loadingNotification = ref(false)

const basicForm = reactive({
  siteName: '',
  description: '',
  icp: '',
})

const securityForm = reactive({
  captcha: true,
  twoFactor: false,
  maxAttempts: 5,
  minPasswordLen: 8,
  sessionTimeout: 120,
})

const notifyForm = reactive({
  email: true,
  inApp: true,
  errorAlert: false,
  smtpHost: '',
  smtpPort: 465,
})

// ── Fetch settings from API ──
async function fetchBasic() {
  loadingBasic.value = true
  try {
    const res = await getBasicSettings()
    if (res.code === 0) Object.assign(basicForm, res.data)
  } finally {
    loadingBasic.value = false
  }
}

async function fetchSecurity() {
  loadingSecurity.value = true
  try {
    const res = await getSecuritySettings()
    if (res.code === 0) Object.assign(securityForm, res.data)
  } finally {
    loadingSecurity.value = false
  }
}

async function fetchNotification() {
  loadingNotification.value = true
  try {
    const res = await getNotificationSettings()
    if (res.code === 0) Object.assign(notifyForm, res.data)
  } finally {
    loadingNotification.value = false
  }
}

// ── Save settings via API ──
async function saveBasic() {
  const res = await updateBasicSettings({ ...basicForm })
  ElMessage[res.code === 0 ? 'success' : 'error'](res.message)
}

async function saveSecurity() {
  const res = await updateSecuritySettings({ ...securityForm })
  ElMessage[res.code === 0 ? 'success' : 'error'](res.message)
}

async function saveNotification() {
  const res = await updateNotificationSettings({ ...notifyForm })
  ElMessage[res.code === 0 ? 'success' : 'error'](res.message)
}

// ── Tab change: lazy-load settings ──
const loaded = new Set<string>()

function onTabChange(tab: string | number) {
  const name = String(tab)
  if (loaded.has(name)) return
  loaded.add(name)
  if (name === 'security') fetchSecurity()
  else if (name === 'notification') fetchNotification()
}

// ── Init ──
onMounted(() => {
  fetchBasic()
  loaded.add('basic')
})
</script>

<style scoped>
.settings-page {
  max-width: 960px;
}

.settings-card {
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.settings-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.settings-tabs :deep(.el-tabs__header) {
  margin-right: 40px;
}

.settings-tabs :deep(.el-tabs__content) {
  padding: 8px 0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 13px;
}
</style>

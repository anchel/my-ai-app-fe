<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>

    <div class="login-card">
      <div class="login-header">
        <el-icon :size="42" color="#409eff"><Monitor /></el-icon>
        <h1>AI App</h1>
        <p>后台管理系统</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" @keyup.enter="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <div class="login-options">
          <el-checkbox v-model="form.remember">记住密码</el-checkbox>
          <el-link type="primary" :underline="false" @click="forgotPasswordDialogRef?.open()"
            >忘记密码?</el-link
          >
        </div>
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>

      <el-divider class="oauth-divider">或通过以下方式登录</el-divider>

      <div class="oauth-buttons">
        <el-button class="oauth-btn" @click="handleOAuth('google')">
          <svg class="oauth-icon" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Google
        </el-button>
        <el-button class="oauth-btn" @click="handleOAuth('wechat')">
          <svg class="oauth-icon" viewBox="0 0 1024 1024" fill="#07C160">
            <path
              d="M682.666667 362.666667c-17.066667 0-38.4 4.266667-55.466667 8.533333-38.4-106.666667-153.6-179.2-281.6-179.2-166.4 0-302.933333 115.2-302.933333 260.266667 0 76.8 38.4 149.333333 102.4 196.266667L29.866667 716.8l102.4-51.2c42.666667 17.066667 85.333333 25.6 132.266666 25.6 8.533333 0 17.066667 0 21.333334-4.266667C302.933333 768 405.333333 836.266667 520.533333 836.266667c132.266667 0 243.2-85.333333 243.2-192S652.8 452.266667 520.533333 452.266667c-8.533333 0-21.333333 4.266667-29.866666 4.266666 8.533333-25.6 12.8-51.2 12.8-76.8 0-8.533333 0-17.066667-4.266667-17.066666z M221.866667 384a42.666667 42.666667 0 1 1 42.666666-42.666667 42.666667 42.666667 0 0 1-42.666666 42.666667z m230.4 0a42.666667 42.666667 0 1 1 42.666666-42.666667 42.666667 42.666667 0 0 1-42.666666 42.666667zM776.533333 490.666667c-136.533333 0-247.466667 93.866667-247.466666 209.066666 0 115.2 110.933333 209.066667 247.466666 209.066667 34.133333 0 72.533333-8.533333 106.666667-21.333333l81.066667 42.666666-21.333334-64c46.933333-38.4 76.8-93.866667 76.8-153.6 0-115.2-110.933333-213.333333-243.2-213.333333z m-85.333333 119.466666a29.866667 29.866667 0 1 1 29.866667-29.866666 29.866667 29.866667 0 0 1-29.866667 29.866666z m170.666667 0a29.866667 29.866667 0 1 1 29.866666-29.866666 29.866667 29.866667 0 0 1-29.866666 29.866666z"
            />
          </svg>
          微信
        </el-button>
      </div>

      <div class="login-footer">
        <span>演示账号: admin / 123456</span>
      </div>
    </div>

    <el-dialog
      v-model="wechatDialogVisible"
      title="关联邮箱账号"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <p class="wechat-bind-description">
        验证邮箱后，已有账号会直接绑定；如果邮箱尚未注册，系统会创建新账号并绑定微信。
      </p>
      <el-form
        ref="wechatFormRef"
        :model="wechatForm"
        :rules="wechatRules"
        label-position="top"
        @keyup.enter="completeWechatBinding"
      >
        <el-form-item label="邮箱" prop="email">
          <el-input v-model.trim="wechatForm.email" placeholder="请输入要关联的邮箱" />
        </el-form-item>
        <el-form-item label="邮箱验证码" prop="code">
          <div class="verification-row">
            <el-input v-model.trim="wechatForm.code" maxlength="6" placeholder="6 位验证码" />
            <el-button :loading="wechatCodeLoading" @click="sendWechatCode">发送验证码</el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelWechatBinding">取消</el-button>
        <el-button type="primary" :loading="wechatBindingLoading" @click="completeWechatBinding">
          验证并登录
        </el-button>
      </template>
    </el-dialog>

    <ForgotPasswordDialog ref="forgotPasswordDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Monitor } from '@element-plus/icons-vue'
import {
  completeWechatLoginApi,
  exchangeOAuthCodeApi,
  loginApi,
  sendWechatBindingCodeApi,
  type LoginResult,
} from '@/api/auth'
import ForgotPasswordDialog from './components/ForgotPasswordDialog.vue'

const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()
const loading = ref(false)
const forgotPasswordDialogRef = ref<InstanceType<typeof ForgotPasswordDialog>>()
const wechatFormRef = ref<FormInstance>()
const wechatDialogVisible = ref(false)
const wechatCodeLoading = ref(false)
const wechatBindingLoading = ref(false)
const wechatTicket = ref('')

const form = reactive({
  username: 'admin',
  password: '',
  remember: true,
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const wechatForm = reactive({ email: '', code: '' })
const wechatRules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码应为 6 位', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码只能包含数字', trigger: 'blur' },
  ],
}

function persistLogin(result: LoginResult) {
  localStorage.setItem('token', result.token)
  localStorage.setItem('username', result.username)
  localStorage.setItem('role', result.role || '')
  localStorage.setItem('avatar', result.avatar || '')
  localStorage.setItem('permissions', JSON.stringify(result.permissions || []))
}

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await loginApi({ username: form.username, password: form.password })
    if (res.code === 0) {
      persistLogin(res.data)
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } catch {
    ElMessage.error('网络错误，请稍后重试')
  } finally {
    loading.value = false
  }
}

function handleOAuth(provider: string) {
  // Redirect to backend OAuth login endpoint
  window.location.href = `/api/auth/${provider}/login`
}

async function sendWechatCode() {
  try {
    await wechatFormRef.value?.validateField('email')
  } catch {
    return
  }
  wechatCodeLoading.value = true
  try {
    const res = await sendWechatBindingCodeApi({
      ticket: wechatTicket.value,
      email: wechatForm.email,
    })
    if (res.code === 0) {
      ElMessage.success('验证码已发送，请查收邮箱')
    } else {
      ElMessage.error(res.message || '验证码发送失败')
    }
  } catch {
    ElMessage.error('验证码发送失败，请稍后重试')
  } finally {
    wechatCodeLoading.value = false
  }
}

async function completeWechatBinding() {
  const valid = await wechatFormRef.value?.validate().catch(() => false)
  if (!valid) return

  wechatBindingLoading.value = true
  try {
    const res = await completeWechatLoginApi({
      ticket: wechatTicket.value,
      email: wechatForm.email,
      code: wechatForm.code,
    })
    if (res.code !== 0) {
      ElMessage.error(res.message || '微信账号关联失败')
      return
    }
    persistLogin(res.data)
    wechatDialogVisible.value = false
    ElMessage.success('微信账号关联成功')
    await router.replace('/dashboard')
  } catch {
    ElMessage.error('微信账号关联失败，请稍后重试')
  } finally {
    wechatBindingLoading.value = false
  }
}

function cancelWechatBinding() {
  wechatDialogVisible.value = false
  wechatTicket.value = ''
  wechatForm.email = ''
  wechatForm.code = ''
}

onMounted(async () => {
  if (route.query.oauth_code) {
    const res = await exchangeOAuthCodeApi({ code: route.query.oauth_code as string }).catch(
      () => null,
    )
    if (res?.code === 0) {
      persistLogin(res.data)
      ElMessage.success('微信登录成功')
      await router.replace('/dashboard')
    } else {
      ElMessage.error(res?.message || '微信登录凭证已失效，请重新扫码')
      await router.replace('/login')
    }
    return
  }

  if (route.query.oauth_provider === 'wechat' && route.query.oauth_ticket) {
    wechatTicket.value = route.query.oauth_ticket as string
    wechatDialogVisible.value = true
    await router.replace('/login')
    return
  }

  // Check if we were redirected back with a token (OAuth success)
  if (route.query.token) {
    const token = route.query.token as string
    const username = (route.query.username as string) || 'OAuth User'
    const avatar = (route.query.avatar as string) || ''
    const role = (route.query.role as string) || ''
    const permissions = (route.query.permissions as string) || '[]'

    const result: LoginResult = { token, username, avatar, role, permissions: [] }
    try {
      // It might be a JSON string from OAuth
      result.permissions = JSON.parse(permissions)
    } catch {
      result.permissions = []
    }
    persistLogin(result)
    ElMessage.success('授权登录成功')

    // Clean up URL and navigate to dashboard
    router.replace('/dashboard')
  } else if (route.query.error) {
    ElMessage.error(`授权失败: ${route.query.error}`)
    // Clean up URL
    router.replace('/login')
  }
})
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
  position: relative;
  overflow: hidden;
}

/* Animated background shapes */
.login-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.08;
  animation: float 20s ease-in-out infinite;
}

.shape-1 {
  width: 600px;
  height: 600px;
  background: #409eff;
  top: -200px;
  right: -100px;
  animation-delay: 0s;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: #7c3aed;
  bottom: -150px;
  left: -100px;
  animation-delay: -7s;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: #06b6d4;
  top: 50%;
  left: 50%;
  animation-delay: -14s;
}

@keyframes float {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(30px, -30px) scale(1.05);
  }
  50% {
    transform: translate(-20px, 20px) scale(0.95);
  }
  75% {
    transform: translate(15px, 10px) scale(1.02);
  }
}

/* Login card */
.login-card {
  width: 400px;
  padding: 40px 36px 32px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.login-header h1 {
  margin: 12px 0 4px;
  font-size: 26px;
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: 1px;
}

.login-header p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 4px;
  border-radius: 8px;
}

.oauth-divider {
  margin: 24px 0;
  font-size: 12px;
  color: #909399;
}

.oauth-buttons {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.oauth-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  border-radius: 8px;
  font-weight: 500;
}

.oauth-icon {
  width: 18px;
  height: 18px;
}

.login-footer {
  text-align: center;
  margin-top: 16px;
  color: #c0c4cc;
  font-size: 12px;
}

.wechat-bind-description {
  margin: 0 0 20px;
  color: #606266;
  line-height: 1.6;
}

.verification-row {
  display: flex;
  width: 100%;
  gap: 12px;
}

.verification-row .el-button {
  flex: none;
}
</style>

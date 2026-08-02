<template>
  <div class="settings-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>帐号设置</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" class="settings-tabs">
        <el-tab-pane label="基本信息" name="basic">
          <div class="form-wrapper">
            <el-form :model="basicForm" label-width="100px" @submit.prevent="handleUpdateBasic">
              <el-form-item label="用户名">
                <el-input v-model="basicForm.username" disabled placeholder="用户名不可修改" />
                <div class="form-tip">用户名作为登录凭证，暂不支持修改</div>
              </el-form-item>
              
              <el-form-item label="电子邮箱">
                <div class="email-input-group">
                  <el-input v-model="basicForm.email" disabled placeholder="邮箱" />
                  <el-button type="primary" plain @click="openEmailDialog" style="margin-left: 10px;">修改邮箱</el-button>
                </div>
              </el-form-item>

              <el-form-item label="头像链接">
                <el-input v-model="basicForm.avatar" placeholder="请输入图片URL (如: https://...)" />
                <div class="form-tip">留空则使用默认首字母头像或您的第三方账号头像</div>
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleUpdateBasic" :loading="savingBasic">保存头像更改</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="安全设置" name="security">
          <div class="form-wrapper">
            <el-alert
              v-if="isOAuthUser"
              title="由于您使用第三方账号登录，无需修改密码"
              type="info"
              show-icon
              :closable="false"
              class="mb-20"
            />
            
            <el-form
              v-else
              ref="pwdFormRef"
              :model="pwdForm"
              :rules="pwdRules"
              label-width="100px"
            >
              <el-form-item label="原密码" prop="oldPassword">
                <el-input v-model="pwdForm.oldPassword" type="password" show-password />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="pwdForm.newPassword" type="password" show-password />
              </el-form-item>
              
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleUpdatePassword" :loading="savingPwd">修改密码</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- Email Modification Dialog -->
    <el-dialog v-model="emailDialogVisible" title="修改电子邮箱 (二次验证)" width="450px" @close="resetEmailForm">
      <el-form ref="emailFormRef" :model="emailForm" :rules="emailRules" label-width="90px">
        <el-form-item label="新邮箱" prop="newEmail">
          <el-input v-model="emailForm.newEmail" placeholder="请输入新邮箱" />
        </el-form-item>
        
        <el-form-item label="验证码" prop="code">
          <div class="code-input-group">
            <el-input v-model="emailForm.code" placeholder="6位验证码" maxlength="6" />
            <el-button type="primary" :disabled="countdown > 0 || !emailForm.newEmail" @click="handleSendCode" style="margin-left: 10px;">
              {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="登录密码" prop="password" v-if="!isOAuthUser">
          <el-input v-model="emailForm.password" type="password" show-password placeholder="请输入当前账号登录密码" />
          <div class="form-tip">为了您的账号安全，修改敏感信息需要验证身份</div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="emailDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleVerifyEmail" :loading="verifyingEmail">确认修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { getUserProfile, updateProfile, updatePassword, sendEmailCode, verifyAndUpdateEmail } from '@/api/userProfile'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref('basic')
const isOAuthUser = ref(false)

// ── Basic Info ──
const basicForm = reactive({
  username: '',
  email: '',
  avatar: ''
})
const savingBasic = ref(false)

// ── Password ──
const pwdFormRef = ref<FormInstance>()
const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const savingPwd = ref(false)

const validatePass2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== pwdForm.newPassword) {
    callback(new Error('两次输入密码不一致!'))
  } else {
    callback()
  }
}

const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于 6 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validatePass2, trigger: 'blur' }
  ]
}

// ── Email 2FA ──
const emailDialogVisible = ref(false)
const emailFormRef = ref<FormInstance>()
const emailForm = reactive({
  newEmail: '',
  code: '',
  password: ''
})
const countdown = ref(0)
const verifyingEmail = ref(false)
let timer: any = null

const emailRules = {
  newEmail: [
    { required: true, message: '请输入新邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: ['blur', 'change'] }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }]
}

async function fetchProfile() {
  try {
    const res = await getUserProfile()
    if (res.code === 0) {
      basicForm.username = res.data.username
      basicForm.email = res.data.email
      basicForm.avatar = res.data.avatar
      
      // If the backend indicates this user does not have a real password,
      // we consider them an OAuth-only user.
      isOAuthUser.value = !res.data.hasPassword
    }
  } catch (e) {
    ElMessage.error('获取个人信息失败')
  }
}

async function handleUpdateBasic() {
  savingBasic.value = true
  try {
    const res = await updateProfile({ email: basicForm.email, avatar: basicForm.avatar })
    if (res.code === 0) {
      ElMessage.success('基本信息已更新')
      localStorage.setItem('avatar', basicForm.avatar)
      window.dispatchEvent(new Event('storage')) 
    } else {
      ElMessage.error(res.message || '更新失败')
    }
  } catch {
    ElMessage.error('网络错误')
  } finally {
    savingBasic.value = false
  }
}

async function handleUpdatePassword() {
  const valid = await pwdFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  savingPwd.value = true
  try {
    const res = await updatePassword({
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    })
    if (res.code === 0) {
      ElMessage.success('密码修改成功，请重新登录')
      localStorage.clear()
      router.push('/login')
    } else {
      ElMessage.error(res.message || '密码修改失败')
    }
  } catch {
    ElMessage.error('网络错误')
  } finally {
    savingPwd.value = false
  }
}

// ── Email Dialog Methods ──
function openEmailDialog() {
  emailDialogVisible.value = true
}

function resetEmailForm() {
  if (emailFormRef.value) {
    emailFormRef.value.resetFields()
  }
  emailForm.password = ''
  countdown.value = 0
  if (timer) clearInterval(timer)
}

async function handleSendCode() {
  // Validate only the email field first
  const isValidEmail = await new Promise((resolve) => {
    emailFormRef.value?.validateField('newEmail', (valid) => resolve(valid))
  })
  if (!isValidEmail) return

  try {
    const res = await sendEmailCode({ newEmail: emailForm.newEmail })
    if (res.code === 0) {
      ElMessage.success('验证码已发送 (请查看后端终端日志)')
      countdown.value = 60
      timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } else {
      ElMessage.error(res.message || '发送失败')
    }
  } catch {
    ElMessage.error('网络错误')
  }
}

async function handleVerifyEmail() {
  const valid = await emailFormRef.value?.validate().catch(() => false)
  if (!valid) return

  verifyingEmail.value = true
  try {
    const res = await verifyAndUpdateEmail({
      newEmail: emailForm.newEmail,
      code: emailForm.code,
      password: emailForm.password
    })
    
    if (res.code === 0) {
      ElMessage.success('邮箱修改成功')
      basicForm.email = emailForm.newEmail
      emailDialogVisible.value = false
    } else {
      ElMessage.error(res.message || '修改失败')
    }
  } catch {
    ElMessage.error('网络错误')
  } finally {
    verifyingEmail.value = false
  }
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.settings-container {
  padding: 10px;
}

.settings-tabs {
  margin-top: 10px;
}

.form-wrapper {
  max-width: 500px;
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.2;
  margin-top: 4px;
}

.mb-20 {
  margin-bottom: 20px;
}

.email-input-group,
.code-input-group {
  display: flex;
  align-items: center;
  width: 100%;
}
</style>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="找回密码"
    width="400px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="0"
      size="large"
    >
      <el-form-item prop="email">
        <el-input
          v-model="form.email"
          placeholder="请输入注册邮箱"
          :prefix-icon="Message"
        />
      </el-form-item>
      
      <el-form-item prop="code">
        <div class="code-input-container">
          <el-input
            v-model="form.code"
            placeholder="请输入验证码"
            :prefix-icon="Key"
            class="code-input"
          />
          <el-button
            type="primary"
            :disabled="countdown > 0"
            :loading="sendingCode"
            @click="sendCode"
            class="send-btn"
          >
            {{ countdown > 0 ? `${countdown}s 后重新发送` : '获取验证码' }}
          </el-button>
        </div>
      </el-form-item>
      
      <el-form-item prop="newPassword">
        <el-input
          v-model="form.newPassword"
          type="password"
          placeholder="请输入新密码"
          :prefix-icon="Lock"
          show-password
        />
      </el-form-item>
      
      <el-form-item prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请确认新密码"
          :prefix-icon="Lock"
          show-password
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSubmit">
          确认重置
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Message, Lock, Key } from '@element-plus/icons-vue'
import { sendResetCodeApi, resetPasswordApi } from '@/api/auth'

const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const form = reactive({
  email: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

const validatePass2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== form.newPassword) {
    callback(new Error('两次输入密码不一致!'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码长度应为6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validatePass2, trigger: 'blur' }
  ]
}

const open = () => {
  dialogVisible.value = true
  if (formRef.value) {
    formRef.value.resetFields()
  }
  form.email = ''
  form.code = ''
  form.newPassword = ''
  form.confirmPassword = ''
}

const startCountdown = () => {
  countdown.value = 60
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer!)
    }
  }, 1000)
}

const sendCode = async () => {
  if (!form.email) {
    ElMessage.warning('请先输入邮箱')
    return
  }
  
  // Validate email field only
  try {
    await formRef.value?.validateField('email')
  } catch (error) {
    return
  }

  sendingCode.value = true
  try {
    const res = await sendResetCodeApi({ email: form.email })
    if (res.code === 0) {
      ElMessage.success(res.message || '验证码已发送')
      startCountdown()
    } else {
      ElMessage.error(res.message || '发送失败')
    }
  } catch (error) {
    ElMessage.error('网络错误，请重试')
  } finally {
    sendingCode.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await resetPasswordApi({
          email: form.email,
          code: form.code,
          newPassword: form.newPassword
        })
        if (res.code === 0) {
          ElMessage.success('密码重置成功，请使用新密码登录')
          dialogVisible.value = false
        } else {
          ElMessage.error(res.message || '重置失败')
        }
      } catch (error) {
        ElMessage.error('网络错误，请重试')
      } finally {
        loading.value = false
      }
    }
  })
}

// Clean up timer
watch(dialogVisible, (val) => {
  if (!val && timer) {
    clearInterval(timer)
    countdown.value = 0
  }
})

defineExpose({
  open
})
</script>

<style scoped>
.code-input-container {
  display: flex;
  gap: 12px;
  width: 100%;
}

.code-input {
  flex: 1;
}

.send-btn {
  width: 120px;
}
</style>

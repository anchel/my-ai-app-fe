<template>
  <div class="not-found-container">
    <el-empty description="404 页面不存在" :image-size="200">
      <template #default>
        <el-button type="primary" @click="router.push('/')">返回首页</el-button>
      </template>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100%;
}
</style>

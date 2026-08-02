<template>
  <el-sub-menu v-if="menu.children && menu.children.length > 0" :index="menu.path || String(menu.id)">
    <template #title>
      <el-icon v-if="menu.icon"><component :is="Icons[menu.icon as keyof typeof Icons]" /></el-icon>
      <span>{{ menu.name }}</span>
    </template>
    <SidebarItem v-for="child in menu.children" :key="child.id" :menu="child" />
  </el-sub-menu>
  
  <el-menu-item v-else :index="menu.path || String(menu.id)">
    <el-icon v-if="menu.icon"><component :is="Icons[menu.icon as keyof typeof Icons]" /></el-icon>
    <template #title>{{ menu.name }}</template>
  </el-menu-item>
</template>

<script setup lang="ts">
import type { Menu as AppMenu } from '@/api/menu'
import * as Icons from '@element-plus/icons-vue'

defineProps<{
  menu: AppMenu
}>()
</script>

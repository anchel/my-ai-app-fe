<template>
  <div class="menu-container">
    <div class="header-actions">
      <el-button type="primary" @click="handleAdd(0)">新建菜单</el-button>
    </div>

    <el-table :data="menuTree" row-key="id" default-expand-all border v-loading="loading">
      <el-table-column prop="name" label="名称" min-width="150" />
      <el-table-column prop="type" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="row.type === 1 ? 'primary' : 'success'">
            {{ row.type === 1 ? '菜单' : '按钮' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="permissionKey" label="权限标识" min-width="150" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleAdd(row.id)" v-if="row.type === 1">添加下级</el-button>
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="isEdit ? '编辑菜单' : '新建菜单'" v-model="dialogVisible" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="父级菜单" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            node-key="id"
            :props="{ label: 'name', children: 'children' }"
            check-strictly
            clearable
            placeholder="请选择（不选则为顶级）"
          />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">菜单</el-radio>
            <el-radio :value="2">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="路由路径" prop="path" v-if="form.type === 1">
          <el-input v-model="form.path" placeholder="例如: /users" />
        </el-form-item>
        <el-form-item label="图标" prop="icon" v-if="form.type === 1">
          <el-input v-model="form.icon" placeholder="例如: User" />
        </el-form-item>
        <el-form-item label="前端组件" prop="component" v-if="form.type === 1">
          <el-input v-model="form.component" placeholder="例如: system/RoleView" />
        </el-form-item>
        <el-form-item label="权限标识" prop="permissionKey" v-if="form.type === 2">
          <el-input v-model="form.permissionKey" placeholder="例如: user:view" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { getMenuTree, createMenu, updateMenu, deleteMenu } from '@/api/menu'
import type { Menu } from '@/api/menu'

const loading = ref(false)
const menuTree = ref<Menu[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const form = ref<Partial<Menu>>({
  parentId: 0,
  name: '',
  type: 1,
  permissionKey: '',
  path: '',
  icon: '',
  component: '',
  sort: 0
})

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
}

const parentOptions = computed(() => {
  const rootOption = { id: 0, name: '顶级节点', children: [] }
  const filterMenus = (menus: Menu[]): any[] => {
    return menus
      .filter(m => m.type === 1)
      .map(m => ({
        ...m,
        children: m.children ? filterMenus(m.children) : []
      }))
  }
  return [rootOption, ...filterMenus(menuTree.value)]
})

const fetchMenus = async () => {
  loading.value = true
  try {
    const res = await getMenuTree()
    menuTree.value = res.data
  } catch (error) {
    console.error('Failed to fetch menus', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = (parentId: number) => {
  isEdit.value = false
  form.value = {
    parentId: parentId,
    name: '',
    type: 1,
    permissionKey: '',
    path: '',
    icon: '',
    component: '',
    sort: 0
  }
  dialogVisible.value = true
}

const handleEdit = (row: Menu) => {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (id: number) => {
  ElMessageBox.confirm('确定要删除此菜单项吗？', '警告', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteMenu(id)
      ElMessage.success('删除成功')
      fetchMenus()
    } catch (error) {
      console.error('Failed to delete menu', error)
    }
  }).catch(() => {})
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (isEdit.value) {
          await updateMenu(form.value.id!, form.value)
          ElMessage.success('更新成功')
        } else {
          await createMenu(form.value)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchMenus()
      } catch (error) {
        console.error('Submit failed', error)
      }
    }
  })
}

onMounted(() => {
  fetchMenus()
})
</script>

<style scoped>
.menu-container {
  padding: 20px;
}
.header-actions {
  margin-bottom: 20px;
}
</style>

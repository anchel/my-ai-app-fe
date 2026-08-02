<template>
  <div class="role-view">
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">角色管理</span>
          <el-button v-if="hasPermission('role:create')" type="primary" icon="Plus" @click="openAddDialog">
            添加角色
          </el-button>
        </div>
      </template>

      <el-table :data="roles" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色名称" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button 
              v-if="hasPermission('role:edit')" 
              type="primary" 
              link 
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-popconfirm 
              v-if="hasPermission('role:delete') && !row.isBuiltIn" 
              title="确定要删除该角色吗?" 
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
            <span v-else-if="row.isBuiltIn" class="text-muted ml-2 text-xs text-gray-400">内置角色</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '添加角色'"
      width="600px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" label-width="80px" :rules="rules">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" :disabled="isEdit && form.isBuiltIn" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="权限分配">
          <div class="permissions-container">
            <el-tree
              ref="treeRef"
              :data="menuTree"
              show-checkbox
              node-key="id"
              default-expand-all
              :props="{ label: 'name', children: 'children' }"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { getRoles, createRole, updateRole, deleteRole } from '@/api/role'
import { getMenuTree } from '@/api/menu'
import type { Menu } from '@/api/menu'
import { useAuth } from '@/composables/useAuth'
import { Plus } from '@element-plus/icons-vue'

const { hasPermission } = useAuth()

const loading = ref(false)
const submitLoading = ref(false)
const roles = ref<any[]>([])

const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()

const treeRef = ref()
const menuTree = ref<Menu[]>([])

const form = reactive({
  id: 0,
  name: '',
  description: '',
  isBuiltIn: false
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

async function fetchRoles() {
  loading.value = true
  try {
    const res = await getRoles()
    if (res.code === 0) {
      roles.value = res.data
    }
  } finally {
    loading.value = false
  }
}

async function fetchPermissions() {
  try {
    const res = await getMenuTree()
    if (res.code === 0) {
      menuTree.value = res.data
    }
  } catch {
    //
  }
}

function findMenuIdsByKeys(menus: Menu[], keys: string[]): number[] {
  let ids: number[] = []
  for (const menu of menus) {
    if (menu.type === 2 && menu.permissionKey && keys.includes(menu.permissionKey)) {
      ids.push(menu.id)
    }
    if (menu.children) {
      ids = ids.concat(findMenuIdsByKeys(menu.children, keys))
    }
  }
  return ids
}

function openAddDialog() {
  isEdit.value = false
  form.id = 0
  form.name = ''
  form.description = ''
  form.isBuiltIn = false
  dialogVisible.value = true
  nextTick(() => {
    if (treeRef.value) {
      treeRef.value.setCheckedKeys([])
    }
  })
}

function openEditDialog(row: any) {
  isEdit.value = true
  form.id = row.id
  form.name = row.name
  form.description = row.description
  form.isBuiltIn = row.isBuiltIn
  dialogVisible.value = true
  nextTick(() => {
    if (treeRef.value) {
      const ids = findMenuIdsByKeys(menuTree.value, row.permissions || [])
      treeRef.value.setCheckedKeys(ids)
    }
  })
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const checkedNodes = treeRef.value ? treeRef.value.getCheckedNodes(false, true) : []
    const permissions = checkedNodes
      .filter((node: Menu) => node.type === 2 && node.permissionKey)
      .map((node: Menu) => node.permissionKey)

    const payload = {
      name: form.name,
      description: form.description,
      permissions
    }
    
    let res
    if (isEdit.value) {
      res = await updateRole(form.id, payload)
    } else {
      res = await createRole(payload)
    }

    if (res.code === 0) {
      ElMessage.success(isEdit.value ? '编辑成功' : '添加成功')
      dialogVisible.value = false
      fetchRoles()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: any) {
  try {
    const res = await deleteRole(row.id)
    if (res.code === 0) {
      ElMessage.success('删除成功')
      fetchRoles()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch {
    //
  }
}

onMounted(() => {
  fetchRoles()
  fetchPermissions()
})
</script>

<style scoped>
.role-view {
  display: flex;
  flex-direction: column;
}

.table-card {
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.table-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.permissions-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px 15px;
  width: 100%;
  max-height: 400px;
  overflow-y: auto;
}

.permission-group {
  margin-bottom: 15px;
}

.permission-group:last-child {
  margin-bottom: 0;
}

.group-title {
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.ml-2 {
  margin-left: 8px;
}
</style>

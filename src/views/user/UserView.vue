<template>
  <div class="user-page">
    <!-- Search Bar -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Data Table -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="table-header">
          <span class="card-title">用户列表</span>
          <el-button v-if="hasPermission('user:create')" type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
        </div>
      </template>

      <el-table :data="tableData" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="用户名" min-width="120">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" class="user-cell-avatar">
                {{ row.username.charAt(0).toUpperCase() }}
              </el-avatar>
              <span>{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="row.role === '管理员' ? 'danger' : 'info'" size="small">
              {{ row.role }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="disabled"
              inline-prompt
              active-text="启"
              inactive-text="禁"
              size="small"
              :disabled="!hasPermission('user:edit')"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column v-if="hasPermission('user:edit') || hasPermission('user:delete')" label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button v-if="hasPermission('user:edit')" type="primary" text size="small" :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-popconfirm v-if="hasPermission('user:delete')" title="确定要删除该用户吗?" @confirm="handleDelete(row)">
              <template #reference>
                <el-button type="danger" text size="small" :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="fetchUsers"
          @size-change="fetchUsers"
        />
      </div>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="520px"
      destroy-on-close
    >
      <el-form
        ref="dialogFormRef"
        :model="dialogForm"
        :rules="dialogRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="dialogForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="dialogForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="dialogForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option v-for="r in rolesList" :key="r.id" :label="r.name" :value="r.name" />
          </el-select>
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
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getUsers, createUser, updateUser, deleteUser } from '@/api/user'
import { getRoles } from '@/api/role'
import { useAuth } from '@/composables/useAuth'

const { hasPermission } = useAuth()

const loading = ref(false)
const submitLoading = ref(false)

// ── Search ──
const searchForm = reactive({ username: '', status: '' })

function handleSearch() {
  pagination.page = 1
  fetchUsers()
}

function handleReset() {
  searchForm.username = ''
  searchForm.status = ''
  pagination.page = 1
  fetchUsers()
}

// ── Pagination ──
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

// ── Table Data (from API) ──
const tableData = ref<any[]>([])
const rolesList = ref<any[]>([])

async function fetchRoles() {
  try {
    const res = await getRoles()
    if (res.code === 0) {
      rolesList.value = res.data
    }
  } catch {
    //
  }
}

async function fetchUsers() {
  loading.value = true
  try {
    const res = await getUsers({
      username: searchForm.username,
      status: searchForm.status,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    if (res.code === 0) {
      tableData.value = res.data.list
      pagination.total = res.data.total
    }
  } finally {
    loading.value = false
  }
}

// ── Dialog ──
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const editingId = ref<number | null>(null)
const dialogFormRef = ref<FormInstance>()
const dialogForm = reactive({ username: '', email: '', role: '' })
const dialogRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

function handleAdd() {
  dialogTitle.value = '新增用户'
  editingId.value = null
  dialogForm.username = ''
  dialogForm.email = ''
  dialogForm.role = ''
  dialogVisible.value = true
}

function handleEdit(row: any) {
  dialogTitle.value = '编辑用户'
  editingId.value = row.id
  dialogForm.username = row.username
  dialogForm.email = row.email
  dialogForm.role = row.role
  dialogVisible.value = true
}

async function handleDelete(row: any) {
  const res = await deleteUser(row.id)
  if (res.code === 0) {
    ElMessage.success('删除成功')
    fetchUsers()
  } else {
    ElMessage.error(res.message)
  }
}

async function handleSubmit() {
  const valid = await dialogFormRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const payload = { username: dialogForm.username, email: dialogForm.email, role: dialogForm.role }
    const res = editingId.value
      ? await updateUser(editingId.value, payload)
      : await createUser(payload)

    if (res.code === 0) {
      ElMessage.success(`${dialogTitle.value}成功`)
      dialogVisible.value = false
      fetchUsers()
    } else {
      ElMessage.error(res.message)
    }
  } finally {
    submitLoading.value = false
  }
}

// ── Init ──
onMounted(() => {
  fetchUsers()
  fetchRoles()
})
</script>

<style scoped>
.user-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-card,
.table-card {
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.search-card :deep(.el-card__body) {
  padding-bottom: 2px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.table-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-cell-avatar {
  background: linear-gradient(135deg, #409eff, #7c3aed);
  color: #fff;
  font-weight: 600;
  font-size: 13px;
  flex-shrink: 0;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 4px;
}
</style>

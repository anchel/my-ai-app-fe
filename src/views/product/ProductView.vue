<template>
  <div class="product-view">
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">商品管理</span>
          <div class="header-actions">
            <el-input
              v-model="searchQuery"
              placeholder="搜索商品名称..."
              prefix-icon="Search"
              clearable
              @clear="fetchProducts"
              @keyup.enter="fetchProducts"
              style="width: 240px; margin-right: 12px;"
            />
            <el-button type="primary" icon="Plus" @click="openAddDialog">添加商品</el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="products" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="商品 ID" width="100" />
        <el-table-column label="商品信息" min-width="250">
          <template #default="{ row }">
            <div class="product-info">
              <el-avatar shape="square" :size="48" :src="row.image" class="product-img">
                <el-icon><Picture /></el-icon>
              </el-avatar>
              <div class="product-details">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-category">{{ row.category }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="120">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '在售' ? 'success' : 'info'" round size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button v-if="hasPermission('product:delete')" link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="products.length"
          class="custom-pagination"
        />
      </div>
    </el-card>

    <!-- Product Form Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑商品' : '添加商品'"
      width="500px"
      class="apple-dialog"
    >
      <el-form ref="formRef" :model="form" label-width="80px" :rules="rules">
        <el-form-item label="商品 ID" prop="id">
          <el-input v-model="form.id" :disabled="isEdit" placeholder="例如 P1006" />
        </el-form-item>
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="输入商品名称" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="form.category" placeholder="输入商品分类" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :precision="2" :step="100" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" :step="1" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="选择状态">
            <el-option label="在售" value="在售" />
            <el-option label="缺货" value="缺货" />
            <el-option label="下架" value="下架" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search, Plus, Picture } from '@element-plus/icons-vue'
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/api/product'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuth } from '@/composables/useAuth'

const { hasPermission } = useAuth()

const searchQuery = ref('')
const loading = ref(false)
const products = ref<any[]>([])

// Dialog state
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const form = ref({
  id: '',
  name: '',
  category: '',
  price: 0,
  stock: 0,
  status: '在售',
  image: ''
})

const rules = {
  id: [{ required: true, message: '请输入商品 ID', trigger: 'blur' }],
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  category: [{ required: true, message: '请输入分类', trigger: 'blur' }],
}

async function fetchProducts() {
  loading.value = true
  try {
    const params = searchQuery.value ? { name: searchQuery.value } : {}
    const res = await getProducts(params)
    if (res.code === 0) {
      products.value = res.data
    }
  } finally {
    loading.value = false
  }
}

function openAddDialog() {
  isEdit.value = false
  form.value = {
    id: '',
    name: '',
    category: '',
    price: 0,
    stock: 0,
    status: '在售',
    image: ''
  }
  dialogVisible.value = true
}

function openEditDialog(row: any) {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      submitLoading.value = true
      try {
        let res
        if (isEdit.value) {
          // Send internal db ID
          res = await updateProduct((form.value as any).id, form.value)
        } else {
          res = await createProduct(form.value)
        }
        if (res.code === 0) {
          ElMessage.success(isEdit.value ? '商品已更新' : '商品已添加')
          dialogVisible.value = false
          fetchProducts()
        } else {
          ElMessage.error(res.message || '操作失败')
        }
      } finally {
        submitLoading.value = false
      }
    }
  })
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？此操作无法撤销。', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await deleteProduct(row.id)
    if (res.code === 0) {
      ElMessage.success('商品已删除')
      fetchProducts()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch {
    // User cancelled
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.product-view {
  display: flex;
  flex-direction: column;
}

.table-card :deep(.el-card__header) {
  padding: 16px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.header-actions {
  display: flex;
  align-items: center;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
  background: #f5f5f7;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.product-name {
  font-weight: 500;
  color: #1d1d1f;
  margin-bottom: 4px;
}

.product-category {
  font-size: 12px;
  color: #86868b;
}

.price-text {
  font-weight: 600;
  color: #1d1d1f;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
}

.custom-pagination {
  --el-pagination-bg-color: transparent;
  --el-pagination-hover-color: var(--el-color-primary);
}
</style>

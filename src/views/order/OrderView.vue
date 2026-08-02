<template>
  <div class="order-view">
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">订单管理</span>
          <div class="header-actions">
            <el-input
              v-model="searchQuery"
              placeholder="搜索订单号..."
              prefix-icon="Search"
              clearable
              style="width: 240px; margin-right: 12px;"
            />
            <el-button icon="Download">导出</el-button>
          </div>
        </div>
        <el-tabs v-model="activeTab" class="order-tabs" @tab-change="handleTabChange">
          <el-tab-pane label="全部订单" name="all" />
          <el-tab-pane label="待付款" name="待付款" />
          <el-tab-pane label="待发货" name="待发货" />
          <el-tab-pane label="已完成" name="已完成" />
        </el-tabs>
      </template>

      <el-table :data="filteredOrders" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="订单号" width="160">
          <template #default="{ row }">
            <span class="order-id">{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="customer" label="客户" min-width="120">
          <template #default="{ row }">
            <div class="customer-info">
              <el-avatar :size="32" class="customer-avatar">{{ row.customer.charAt(0) }}</el-avatar>
              <span>{{ row.customer }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="product" label="商品信息" min-width="180" show-overflow-tooltip />
        <el-table-column prop="amount" label="订单金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.amount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" round size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="下单时间" width="160" />
        <el-table-column label="操作" width="160" align="center">
          <template #default="{ row }">
            <el-button link type="primary" v-if="row.status === '待发货'" @click="updateStatus(row, '已完成')">发货</el-button>
            <el-button link type="primary" v-if="row.status === '待付款'" @click="updateStatus(row, '已取消')">取消</el-button>
            <el-button link type="primary" @click="viewDetails(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="100"
          class="custom-pagination"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search, Download } from '@element-plus/icons-vue'
import { getOrders, updateOrderStatus } from '@/api/order'
import { ElMessage } from 'element-plus'

const activeTab = ref('all')
const searchQuery = ref('')
const loading = ref(false)
const orders = ref<any[]>([])

async function fetchOrders() {
  loading.value = true
  try {
    const params = activeTab.value !== 'all' ? { status: activeTab.value } : {}
    const res = await getOrders(params)
    if (res.code === 0) {
      orders.value = res.data
    }
  } finally {
    loading.value = false
  }
}

function handleTabChange() {
  fetchOrders()
}

async function updateStatus(row: any, status: string) {
  try {
    const res = await updateOrderStatus(row.id, status)
    if (res.code === 0) {
      ElMessage.success('订单状态已更新')
      fetchOrders()
    } else {
      ElMessage.error(res.message || '更新失败')
    }
  } catch (error) {
    ElMessage.error('请求失败')
  }
}

function viewDetails(row: any) {
  ElMessage.info(`查看订单 ${row.id} 的详情`)
}

onMounted(() => {
  fetchOrders()
})

const filteredOrders = computed(() => {
  let result = orders.value
  
  if (searchQuery.value) {
    result = result.filter(o => o.id.toLowerCase().includes(searchQuery.value.toLowerCase()))
  }
  
  return result
})

function getStatusType(status: string) {
  const map: Record<string, string> = {
    '已完成': 'success',
    '待发货': 'warning',
    '待付款': 'primary',
    '已取消': 'info'
  }
  return map[status] || 'info'
}
</script>

<style scoped>
.order-view {
  display: flex;
  flex-direction: column;
}

.table-card :deep(.el-card__header) {
  padding: 16px 24px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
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

.order-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.order-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.order-id {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  color: #515154;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.customer-avatar {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-weight: 600;
}

.amount-text {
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

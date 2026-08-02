<template>
  <div class="dashboard">
    <!-- Stat Cards -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="stat in stats" :key="stat.title">
        <div class="stat-card" :style="{ '--accent': stat.color }">
          <div class="stat-info">
            <p class="stat-label">{{ stat.title }}</p>
            <h2 class="stat-value">{{ stat.value }}</h2>
            <p class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
              <el-icon><Top v-if="stat.trend > 0" /><Bottom v-else /></el-icon>
              {{ Math.abs(stat.trend) }}% 较上月
            </p>
          </div>
          <div class="stat-icon-wrap">
            <el-icon :size="32"><component :is="iconMap[stat.icon] || stat.icon" /></el-icon>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- Charts Row -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="14">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">收入趋势</span>
              <el-radio-group v-model="timeRange" size="small">
                <el-radio-button value="week">近7天</el-radio-button>
                <el-radio-button value="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="lineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">访问来源</span>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Orders Table -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">最近订单</span>
          <el-button type="primary" text>查看全部</el-button>
        </div>
      </template>
      <el-table :data="recentOrders" stripe style="width: 100%">
        <el-table-column prop="id" label="订单号" width="140" />
        <el-table-column prop="customer" label="客户" min-width="120" />
        <el-table-column prop="product" label="商品" min-width="150" />
        <el-table-column prop="amount" label="金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]" size="small" round>
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="日期" width="120" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, type Component } from 'vue'
import { Top, Bottom, UserFilled, ShoppingCart, Money, TrendCharts } from '@element-plus/icons-vue'
import { useEcharts } from '@/composables/useEcharts'
import { useAppStore } from '@/stores/useAppStore'
import { storeToRefs } from 'pinia'
import { getStats, getRevenueTrend, getTrafficSource, getRecentOrders } from '@/api/dashboard'

const appStore = useAppStore()
const { sidebarCollapsed } = storeToRefs(appStore)

const timeRange = ref('week')

// Icon name -> component mapping (backend returns string names)
const iconMap: Record<string, Component> = {
  UserFilled, Money, ShoppingCart, TrendCharts,
}

// ── Stat Cards (from API) ──
const stats = ref<any[]>([])

async function fetchStats() {
  const res = await getStats()
  if (res.code === 0) stats.value = res.data
}

// ── Line Chart (from API) ──
const lineChartRef = ref<HTMLElement | null>(null)
const { setOption: setLineOption, resize: resizeLine } = useEcharts(lineChartRef)

async function fetchRevenueTrend() {
  const res = await getRevenueTrend(timeRange.value)
  if (res.code !== 0) return

  const { labels, series } = res.data
  const revenue = series.find((s: any) => s.name === '收入')?.data || []
  const orders = series.find((s: any) => s.name === '订单')?.data || []

  setLineOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#eee',
      textStyle: { color: '#303133' },
    },
    legend: { data: ['收入', '订单'], right: 0, top: 0 },
    grid: { left: 12, right: 12, bottom: 0, top: 40, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4e7ed' } },
      axisLabel: { color: '#909399' },
    },
    yAxis: [
      {
        type: 'value',
        splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
        axisLabel: { color: '#909399', formatter: (v: number) => v >= 1000 ? `${v / 1000}k` : `${v}` },
      },
      {
        type: 'value',
        splitLine: { show: false },
        axisLabel: { color: '#909399' },
      },
    ],
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: revenue,
        itemStyle: { color: '#409eff' },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(64,158,255,0.25)' },
              { offset: 1, color: 'rgba(64,158,255,0.02)' },
            ],
          },
        },
      },
      {
        name: '订单',
        type: 'bar',
        yAxisIndex: 1,
        data: orders,
        itemStyle: { color: 'rgba(103,194,58,0.65)', borderRadius: [4, 4, 0, 0] },
        barWidth: timeRange.value === 'week' ? 20 : 8,
      },
    ],
  }, true)
}

// ── Pie Chart (from API) ──
const pieChartRef = ref<HTMLElement | null>(null)
const { setOption: setPieOption, resize: resizePie } = useEcharts(pieChartRef)

async function fetchTrafficSource() {
  const res = await getTrafficSource()
  if (res.code !== 0) return

  const pieData = res.data.map((item: any) => ({
    value: item.value,
    name: item.name,
    itemStyle: { color: item.color },
  }))

  setPieOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#eee',
      textStyle: { color: '#303133' },
    },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: '#606266' } },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' },
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.15)' },
        },
        data: pieData,
      },
    ],
  })
}

// ── Recent Orders (from API) ──
const recentOrders = ref<any[]>([])

const statusMap: Record<string, string> = {
  '已完成': 'success',
  '处理中': 'warning',
  '待支付': 'info',
  '已取消': 'danger',
}

async function fetchRecentOrders() {
  const res = await getRecentOrders()
  if (res.code === 0) recentOrders.value = res.data
}

// ── Lifecycle ──
onMounted(() => {
  fetchStats()
  fetchRevenueTrend()
  fetchTrafficSource()
  fetchRecentOrders()
})

watch(timeRange, () => {
  fetchRevenueTrend()
})

// Resize charts when sidebar toggles
watch(sidebarCollapsed, () => {
  setTimeout(() => {
    resizeLine()
    resizePie()
  }, 320)
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── Stat Cards ── */
.stat-row {
  row-gap: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid rgba(0, 0, 0, 0.04);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03), 0 1px 3px rgba(0, 0, 0, 0.02);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.stat-label {
  margin: 0;
  font-size: 13px;
  color: #86868b;
  font-weight: 500;
}

.stat-value {
  margin: 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: #1d1d1f;
}

.stat-trend {
  margin: 0;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
}

.stat-trend.up {
  color: #34c759; /* Apple System Green */
}

.stat-trend.down {
  color: #ff3b30; /* Apple System Red */
}

.stat-icon-wrap {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  color: var(--accent);
}

/* ── Chart Cards ── */
.chart-row {
  row-gap: 20px;
}

.chart-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.chart-card :deep(.el-card__body) {
  padding: 16px 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1d1d1f;
}

.chart-container {
  height: 340px;
}

/* ── Table Card ── */
.table-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.amount {
  font-weight: 600;
  color: #1d1d1f;
}
</style>

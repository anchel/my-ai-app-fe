import { onMounted, onBeforeUnmount, shallowRef, type Ref, watch } from 'vue'
import * as echarts from 'echarts'

/**
 * Composable for managing an ECharts instance lifecycle.
 * Handles initialization, option updates, resize, and cleanup.
 */
export function useEcharts(chartRef: Ref<HTMLElement | null>) {
  const chartInstance = shallowRef<echarts.ECharts | null>(null)

  const setOption = (option: echarts.EChartsOption, notMerge = false) => {
    if (!chartInstance.value && chartRef.value) {
      chartInstance.value = echarts.init(chartRef.value)
    }
    chartInstance.value?.setOption(option, notMerge)
  }

  const resize = () => {
    chartInstance.value?.resize({ animation: { duration: 300 } })
  }

  onMounted(() => {
    if (chartRef.value) {
      chartInstance.value = echarts.init(chartRef.value)
    }
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    chartInstance.value?.dispose()
    chartInstance.value = null
  })

  return { chartInstance, setOption, resize }
}

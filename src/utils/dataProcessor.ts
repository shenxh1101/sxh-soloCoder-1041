import { SalesData, TrafficData, InventoryData, Filters, MetricData } from '@/types'

export function filterSalesData(data: SalesData[], filters: Filters): SalesData[] {
  return data.filter(item => {
    if (filters.dateRange) {
      const itemDate = new Date(item.date)
      const startDate = new Date(filters.dateRange[0])
      const endDate = new Date(filters.dateRange[1])
      if (itemDate < startDate || itemDate > endDate) return false
    }
    if (filters.stores.length > 0 && !filters.stores.includes(item.store)) return false
    if (filters.categories.length > 0 && !filters.categories.includes(item.category)) return false
    if (filters.employees.length > 0 && !filters.employees.includes(item.employee)) return false
    return true
  })
}

export function filterTrafficData(data: TrafficData[], filters: Filters): TrafficData[] {
  return data.filter(item => {
    if (filters.dateRange) {
      const itemDate = new Date(item.date)
      const startDate = new Date(filters.dateRange[0])
      const endDate = new Date(filters.dateRange[1])
      if (itemDate < startDate || itemDate > endDate) return false
    }
    if (filters.stores.length > 0 && !filters.stores.includes(item.store)) return false
    return true
  })
}

export function filterInventoryData(data: InventoryData[], filters: Filters): InventoryData[] {
  return data.filter(item => {
    if (filters.dateRange) {
      const itemDate = new Date(item.date)
      const startDate = new Date(filters.dateRange[0])
      const endDate = new Date(filters.dateRange[1])
      if (itemDate < startDate || itemDate > endDate) return false
    }
    if (filters.stores.length > 0 && !filters.stores.includes(item.store)) return false
    if (filters.categories.length > 0 && !filters.categories.includes(item.category)) return false
    return true
  })
}

export function calculateMetrics(
  salesData: SalesData[],
  trafficData: TrafficData[],
  inventoryData: InventoryData[],
  filters: Filters
): MetricData {
  const filteredSales = filterSalesData(salesData, filters)
  const filteredTraffic = filterTrafficData(trafficData, filters)
  const filteredInventory = filterInventoryData(inventoryData, filters)

  const totalSales = filteredSales.reduce((sum, item) => sum + item.amount, 0)
  const totalTransactions = filteredSales.length
  const totalTraffic = filteredTraffic.reduce((sum, item) => sum + item.customerCount, 0)
  const avgTurnover = filteredInventory.length > 0
    ? filteredInventory.reduce((sum, item) => sum + item.turnoverRate, 0) / filteredInventory.length
    : 0

  const salesAmount = totalSales
  const avgOrderValue = totalTransactions > 0 ? totalSales / totalTransactions : 0
  const conversionRate = totalTraffic > 0 ? (totalTransactions / totalTraffic) * 100 : 0
  const inventoryTurnover = avgTurnover

  const salesByDate = groupByDate(filteredSales)
  const dates = Object.keys(salesByDate).sort()
  const salesTrend = dates.map(d => salesByDate[d])
  
  const avgOrderTrend = dates.map(d => {
    const daySales = filteredSales.filter(s => s.date === d)
    return daySales.length > 0 ? daySales.reduce((s, i) => s + i.amount, 0) / daySales.length : 0
  })

  const conversionTrend = dates.map(d => {
    const daySales = filteredSales.filter(s => s.date === d).length
    const dayTraffic = filteredTraffic.filter(t => t.date === d).reduce((s, i) => s + i.customerCount, 0)
    return dayTraffic > 0 ? (daySales / dayTraffic) * 100 : 0
  })

  const turnoverTrend = dates.map(d => {
    const dayInventory = filteredInventory.filter(i => i.date === d)
    return dayInventory.length > 0 ? dayInventory.reduce((s, i) => s + i.turnoverRate, 0) / dayInventory.length : 0
  })

  const currentPeriodSales = salesTrend.slice(-7).reduce((s, v) => s + v, 0)
  const previousPeriodSales = salesTrend.slice(-14, -7).reduce((s, v) => s + v, 0)
  const momChange = previousPeriodSales > 0
    ? ((currentPeriodSales - previousPeriodSales) / previousPeriodSales) * 100
    : 0

  return {
    salesAmount,
    avgOrderValue,
    conversionRate,
    inventoryTurnover,
    momChange,
    salesTrend,
    avgOrderTrend,
    conversionTrend,
    turnoverTrend
  }
}

function groupByDate(data: SalesData[]): Record<string, number> {
  return data.reduce((acc, item) => {
    acc[item.date] = (acc[item.date] || 0) + item.amount
    return acc
  }, {} as Record<string, number>)
}

export function getUniqueValues<T, K extends keyof T>(data: T[], key: K): T[K][] {
  return Array.from(new Set(data.map(item => item[key])))
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('zh-CN').format(Number(value.toFixed(1)))
}

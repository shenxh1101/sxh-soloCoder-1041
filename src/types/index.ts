export interface SalesData {
  id: string
  date: string
  store: string
  category: string
  employee: string
  amount: number
  quantity: number
  customerCount: number
}

export interface TrafficData {
  id: string
  date: string
  store: string
  hour: number
  customerCount: number
  area: string
}

export interface InventoryData {
  id: string
  date: string
  store: string
  category: string
  product: string
  stockQuantity: number
  salesQuantity: number
  turnoverRate: number
}

export type DataType = 'sales' | 'traffic' | 'inventory'

export interface Filters {
  dateRange: [string, string] | null
  stores: string[]
  categories: string[]
  employees: string[]
}

export interface MetricData {
  salesAmount: number
  avgOrderValue: number
  conversionRate: number
  inventoryTurnover: number
  momChange: number
  salesTrend: number[]
  avgOrderTrend: number[]
  conversionTrend: number[]
  turnoverTrend: number[]
}

export type ChartType = 'bar' | 'line' | 'pie' | 'ranking' | 'heatmap'

export interface ChartConfig {
  id: string
  type: ChartType
  title: string
  dataType: DataType
  xAxis?: string
  yAxis?: string
  colors: string[]
  layout: {
    x: number
    y: number
    w: number
    h: number
    minW?: number
    minH?: number
  }
}

export interface Template {
  id: string
  name: string
  createdAt: string
  charts: ChartConfig[]
  filters: Filters
}

export interface AppState {
  salesData: SalesData[]
  trafficData: TrafficData[]
  inventoryData: InventoryData[]
  filters: Filters
  charts: ChartConfig[]
  templates: Template[]
  selectedChartId: string | null
  isPresentationMode: boolean
  currentPage: number
}

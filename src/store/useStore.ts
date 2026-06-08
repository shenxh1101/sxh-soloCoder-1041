import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AppState, Filters, ChartConfig, Template, SalesData, TrafficData, InventoryData } from '@/types'
import { generateMockSalesData, generateMockTrafficData, generateMockInventoryData, defaultColors } from '@/utils/mockData'
import { generateId } from '@/utils/dataProcessor'

const defaultFilters: Filters = {
  dateRange: null,
  stores: [],
  categories: [],
  employees: []
}

const defaultCharts: ChartConfig[] = [
  {
    id: generateId(),
    type: 'bar',
    title: '各门店销售额',
    dataType: 'sales',
    xAxis: 'store',
    yAxis: 'amount',
    colors: [defaultColors[0]],
    layout: { x: 0, y: 0, w: 6, h: 4, minW: 3, minH: 3 }
  },
  {
    id: generateId(),
    type: 'line',
    title: '销售趋势',
    dataType: 'sales',
    xAxis: 'date',
    yAxis: 'amount',
    colors: [defaultColors[1]],
    layout: { x: 6, y: 0, w: 6, h: 4, minW: 3, minH: 3 }
  },
  {
    id: generateId(),
    type: 'pie',
    title: '品类销售占比',
    dataType: 'sales',
    xAxis: 'category',
    yAxis: 'amount',
    colors: defaultColors.slice(0, 5),
    layout: { x: 0, y: 4, w: 4, h: 4, minW: 3, minH: 3 }
  },
  {
    id: generateId(),
    type: 'ranking',
    title: '员工业绩排行',
    dataType: 'sales',
    xAxis: 'employee',
    yAxis: 'amount',
    colors: [defaultColors[2]],
    layout: { x: 4, y: 4, w: 4, h: 4, minW: 3, minH: 3 }
  },
  {
    id: generateId(),
    type: 'heatmap',
    title: '时段客流热力图',
    dataType: 'traffic',
    xAxis: 'hour',
    yAxis: 'area',
    colors: [defaultColors[3]],
    layout: { x: 8, y: 4, w: 4, h: 4, minW: 3, minH: 3 }
  }
]

interface StoreState extends AppState {
  loadMockData: () => void
  setSalesData: (data: SalesData[]) => void
  setTrafficData: (data: TrafficData[]) => void
  setInventoryData: (data: InventoryData[]) => void
  setFilters: (filters: Partial<Filters>) => void
  resetFilters: () => void
  addChart: (chart: Omit<ChartConfig, 'id'>) => void
  updateChart: (id: string, updates: Partial<ChartConfig>) => void
  deleteChart: (id: string) => void
  updateChartLayout: (id: string, layout: Partial<ChartConfig['layout']>) => void
  selectChart: (id: string | null) => void
  updateChartColors: (id: string, colors: string[]) => void
  saveTemplate: (name: string) => void
  loadTemplate: (id: string) => void
  deleteTemplate: (id: string) => void
  duplicatePage: () => void
  setPresentationMode: (isPresentation: boolean) => void
  setCurrentPage: (page: number | ((prev: number) => number)) => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      salesData: [],
      trafficData: [],
      inventoryData: [],
      filters: defaultFilters,
      charts: defaultCharts,
      templates: [],
      selectedChartId: null,
      isPresentationMode: false,
      currentPage: 0,

      loadMockData: () => {
        set({
          salesData: generateMockSalesData(30),
          trafficData: generateMockTrafficData(30),
          inventoryData: generateMockInventoryData(30)
        })
      },

      setSalesData: (data) => set({ salesData: data }),
      setTrafficData: (data) => set({ trafficData: data }),
      setInventoryData: (data) => set({ inventoryData: data }),

      setFilters: (updates) => {
        set((state) => ({
          filters: { ...state.filters, ...updates }
        }))
      },

      resetFilters: () => set({ filters: defaultFilters }),

      addChart: (chart) => {
        const newChart: ChartConfig = {
          ...chart,
          id: generateId()
        }
        set((state) => ({
          charts: [...state.charts, newChart]
        }))
      },

      updateChart: (id, updates) => {
        set((state) => ({
          charts: state.charts.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          )
        }))
      },

      deleteChart: (id) => {
        set((state) => ({
          charts: state.charts.filter((c) => c.id !== id),
          selectedChartId: state.selectedChartId === id ? null : state.selectedChartId
        }))
      },

      updateChartLayout: (id, layout) => {
        set((state) => ({
          charts: state.charts.map((c) =>
            c.id === id ? { ...c, layout: { ...c.layout, ...layout } } : c
          )
        }))
      },

      selectChart: (id) => set({ selectedChartId: id }),

      updateChartColors: (id, colors) => {
        set((state) => ({
          charts: state.charts.map((c) =>
            c.id === id ? { ...c, colors } : c
          )
        }))
      },

      saveTemplate: (name) => {
        const { charts, filters } = get()
        const template: Template = {
          id: generateId(),
          name,
          createdAt: new Date().toISOString(),
          charts: JSON.parse(JSON.stringify(charts)),
          filters: JSON.parse(JSON.stringify(filters))
        }
        set((state) => ({
          templates: [...state.templates, template]
        }))
      },

      loadTemplate: (id) => {
        const template = get().templates.find((t) => t.id === id)
        if (template) {
          set({
            charts: JSON.parse(JSON.stringify(template.charts)),
            filters: JSON.parse(JSON.stringify(template.filters))
          })
        }
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id)
        }))
      },

      duplicatePage: () => {
        const { charts } = get()
        const newCharts = charts.map((c) => ({
          ...JSON.parse(JSON.stringify(c)),
          id: generateId(),
          layout: { ...c.layout, y: c.layout.y + 10 }
        }))
        set((state) => ({
          charts: [...state.charts, ...newCharts]
        }))
      },

      setPresentationMode: (isPresentation) => set({ isPresentationMode: isPresentation }),
      setCurrentPage: (page) => set((state) => ({ 
        currentPage: typeof page === 'function' ? page(state.currentPage) : page 
      }))
    }),
    {
      name: 'store-data-visualizer',
      partialize: (state) => ({
        templates: state.templates,
        charts: state.charts,
        filters: state.filters,
        salesData: state.salesData,
        trafficData: state.trafficData,
        inventoryData: state.inventoryData
      })
    }
  )
)

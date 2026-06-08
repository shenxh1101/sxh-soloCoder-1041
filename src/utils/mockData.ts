import { SalesData, TrafficData, InventoryData } from '@/types'
import { generateId } from './dataProcessor'

const stores = ['中心店', '东区店', '西区店', '南区店', '北区店']
const categories = ['食品', '饮料', '日用品', '服装', '家电']
const employees = ['张三', '李四', '王五', '赵六', '钱七', '孙八']
const areas = ['入口区', '食品区', '日用品区', '服装区', '收银区']
const products = [
  '方便面', '矿泉水', '牛奶', '面包', '牙膏',
  '洗发水', 'T恤', '牛仔裤', '电饭煲', '微波炉'
]

function generateDateRange(days: number): string[] {
  const dates: string[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dates.push(date.toISOString().split('T')[0])
  }
  return dates
}

export function generateMockSalesData(days: number = 30): SalesData[] {
  const dates = generateDateRange(days)
  const data: SalesData[] = []

  dates.forEach(date => {
    stores.forEach(store => {
      const dailyTransactions = Math.floor(Math.random() * 50) + 20
      for (let i = 0; i < dailyTransactions; i++) {
        data.push({
          id: generateId(),
          date,
          store,
          category: categories[Math.floor(Math.random() * categories.length)],
          employee: employees[Math.floor(Math.random() * employees.length)],
          amount: Math.floor(Math.random() * 500) + 20,
          quantity: Math.floor(Math.random() * 10) + 1,
          customerCount: Math.floor(Math.random() * 3) + 1
        })
      }
    })
  })

  return data
}

export function generateMockTrafficData(days: number = 30): TrafficData[] {
  const dates = generateDateRange(days)
  const data: TrafficData[] = []

  dates.forEach(date => {
    stores.forEach(store => {
      for (let hour = 8; hour < 22; hour++) {
        areas.forEach(area => {
          data.push({
            id: generateId(),
            date,
            store,
            hour,
            customerCount: Math.floor(Math.random() * 50) + 5,
            area
          })
        })
      }
    })
  })

  return data
}

export function generateMockInventoryData(days: number = 30): InventoryData[] {
  const dates = generateDateRange(days)
  const data: InventoryData[] = []

  dates.forEach(date => {
    if (new Date(date).getDay() !== 1) return
    
    stores.forEach(store => {
      categories.forEach(category => {
        const categoryProducts = products.filter(() => Math.random() > 0.5)
        categoryProducts.forEach(product => {
          const stockQuantity = Math.floor(Math.random() * 200) + 50
          const salesQuantity = Math.floor(Math.random() * stockQuantity * 0.3) + 10
          data.push({
            id: generateId(),
            date,
            store,
            category,
            product,
            stockQuantity,
            salesQuantity,
            turnoverRate: +((salesQuantity / stockQuantity) * 100).toFixed(1)
          })
        })
      })
    })
  })

  return data
}

export const defaultColors = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
]

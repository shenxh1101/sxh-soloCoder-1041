import { useState } from 'react'
import * as XLSX from 'xlsx'
import { useStore } from '@/store/useStore'
import { SalesData, TrafficData, InventoryData, DataType } from '@/types'
import { generateId } from '@/utils/dataProcessor'

interface ImportResult {
  success: boolean
  count: number
  message: string
}

export default function DataImport() {
  const { setSalesData, setTrafficData, setInventoryData, loadMockData } = useStore()
  const [importing, setImporting] = useState<DataType | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)

  const parseSalesData = (data: any[]): SalesData[] => {
    return data.map((row, index) => ({
      id: generateId(),
      date: row['日期'] || row['date'] || new Date().toISOString().split('T')[0],
      store: row['门店'] || row['store'] || `门店${index + 1}`,
      category: row['品类'] || row['category'] || '未分类',
      employee: row['员工'] || row['employee'] || '未知',
      amount: Number(row['金额'] || row['amount'] || 0),
      quantity: Number(row['数量'] || row['quantity'] || 0),
      customerCount: Number(row['客人数'] || row['customerCount'] || 1)
    }))
  }

  const parseTrafficData = (data: any[]): TrafficData[] => {
    return data.map((row, index) => ({
      id: generateId(),
      date: row['日期'] || row['date'] || new Date().toISOString().split('T')[0],
      store: row['门店'] || row['store'] || `门店${index + 1}`,
      hour: Number(row['时段'] || row['hour'] || 0),
      customerCount: Number(row['客流量'] || row['customerCount'] || 0),
      area: row['区域'] || row['area'] || '入口区'
    }))
  }

  const parseInventoryData = (data: any[]): InventoryData[] => {
    return data.map((row, index) => ({
      id: generateId(),
      date: row['日期'] || row['date'] || new Date().toISOString().split('T')[0],
      store: row['门店'] || row['store'] || `门店${index + 1}`,
      category: row['品类'] || row['category'] || '未分类',
      product: row['商品'] || row['product'] || `商品${index + 1}`,
      stockQuantity: Number(row['库存数量'] || row['stockQuantity'] || 0),
      salesQuantity: Number(row['销售数量'] || row['salesQuantity'] || 0),
      turnoverRate: Number(row['周转率'] || row['turnoverRate'] || 0)
    }))
  }

  const handleFileImport = async (type: DataType) => {
    setImporting(type)
    setResult(null)

    try {
      let fileInput = document.getElementById(`file-${type}`) as HTMLInputElement
      if (!fileInput) {
        fileInput = document.createElement('input')
        fileInput.id = `file-${type}`
        fileInput.type = 'file'
        fileInput.accept = '.xlsx,.xls,.csv'
        fileInput.style.display = 'none'
        document.body.appendChild(fileInput)
      }

      fileInput.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) {
          setImporting(null)
          return
        }

        try {
          const reader = new FileReader()
          reader.onload = (event) => {
            const data = new Uint8Array(event.target?.result as ArrayBuffer)
            const workbook = XLSX.read(data, { type: 'array' })
            const sheetName = workbook.SheetNames[0]
            const worksheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(worksheet)

            let parsedData: any[]
            let count = 0

            switch (type) {
              case 'sales':
                parsedData = parseSalesData(jsonData)
                setSalesData(parsedData)
                count = parsedData.length
                break
              case 'traffic':
                parsedData = parseTrafficData(jsonData)
                setTrafficData(parsedData)
                count = parsedData.length
                break
              case 'inventory':
                parsedData = parseInventoryData(jsonData)
                setInventoryData(parsedData)
                count = parsedData.length
                break
            }

            setResult({
              success: true,
              count,
              message: `成功导入 ${count} 条数据`
            })
          }
          reader.readAsArrayBuffer(file)
        } catch (error) {
          setResult({
            success: false,
            count: 0,
            message: `导入失败: ${(error as Error).message}`
          })
        } finally {
          setImporting(null)
          fileInput.value = ''
        }
      }

      fileInput.click()
    } catch (error) {
      setResult({
        success: false,
        count: 0,
        message: `导入失败: ${(error as Error).message}`
      })
      setImporting(null)
    }
  }

  const handleLoadMockData = () => {
    loadMockData()
    setResult({
      success: true,
      count: 0,
      message: '已加载示例数据'
    })
  }

  const dataTypes: { type: DataType; label: string; icon: string; description: string }[] = [
    { type: 'sales', label: '销售数据', icon: '💰', description: '导入销售记录Excel/CSV文件' },
    { type: 'traffic', label: '客流数据', icon: '👥', description: '导入客流统计Excel/CSV文件' },
    { type: 'inventory', label: '库存数据', icon: '📦', description: '导入库存盘点Excel/CSV文件' }
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">数据导入</h2>
          <p className="text-sm text-gray-500 mt-1">导入或加载经营数据以开始分析</p>
        </div>
        <button
          onClick={handleLoadMockData}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-2 text-sm font-medium"
        >
          <span>✨</span>
          加载示例数据
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {dataTypes.map(({ type, label, icon, description }) => (
          <div
            key={type}
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 hover:border-primary-400 hover:bg-primary-50 transition-all cursor-pointer group"
            onClick={() => !importing && handleFileImport(type)}
          >
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
              {icon}
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">{label}</h3>
            <p className="text-sm text-gray-500">{description}</p>
            {importing === type && (
              <div className="mt-3 flex items-center gap-2 text-primary-600">
                <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">导入中...</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {result && (
        <div
          className={`mt-4 p-4 rounded-lg ${
            result.success
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <span>{result.success ? '✅' : '❌'}</span>
            <span>{result.message}</span>
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">📋 导入文件格式要求</h4>
        <div className="text-xs text-gray-600 space-y-1">
          <p><strong>销售数据：</strong>日期、门店、品类、员工、金额、数量、客人数</p>
          <p><strong>客流数据：</strong>日期、门店、时段、客流量、区域</p>
          <p><strong>库存数据：</strong>日期、门店、品类、商品、库存数量、销售数量、周转率</p>
          <p className="text-gray-500 mt-2">支持 .xlsx, .xls, .csv 格式</p>
        </div>
      </div>
    </div>
  )
}

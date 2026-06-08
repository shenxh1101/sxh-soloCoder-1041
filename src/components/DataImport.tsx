import { useState, useRef, useCallback } from 'react'
import * as XLSX from 'xlsx'
import { useStore } from '@/store/useStore'
import { SalesData, TrafficData, InventoryData, DataType } from '@/types'
import { generateId } from '@/utils/dataProcessor'

interface ImportResult {
  success: boolean
  count: number
  message: string
}

interface ValidationResult {
  valid: boolean
  message: string
  requiredFields: string[]
  missingFields: string[]
  invalidFields?: { field: string; row: number; value: string }[]
}

const requiredFields: Record<DataType, string[]> = {
  sales: ['日期', '门店', '金额'],
  traffic: ['日期', '门店', '客流量'],
  inventory: ['日期', '门店', '商品', '库存数量']
}

const numericFields: Record<DataType, string[]> = {
  sales: ['金额', '数量', '客人数'],
  traffic: ['时段', '客流量'],
  inventory: ['库存数量', '销售数量', '周转率']
}

const fieldLabels: Record<string, string> = {
  '金额': '金额',
  '数量': '数量',
  '客人数': '客人数',
  '时段': '时段',
  '客流量': '客流量',
  '库存数量': '库存数量',
  '销售数量': '销售数量',
  '周转率': '周转率'
}

const fieldAliases: Record<string, string[]> = {
  '日期': ['日期', 'date', 'Date', '时间'],
  '门店': ['门店', 'store', 'Store', '店铺', '分店'],
  '品类': ['品类', 'category', 'Category', '类别'],
  '员工': ['员工', 'employee', 'Employee', '销售员'],
  '金额': ['金额', 'amount', 'Amount', '销售额', '销售金额'],
  '数量': ['数量', 'quantity', 'Quantity', '销售数量'],
  '客人数': ['客人数', 'customerCount', '人数'],
  '时段': ['时段', 'hour', 'Hour', '时间点', '小时'],
  '客流量': ['客流量', 'customerCount', '客流', '人数'],
  '区域': ['区域', 'area', 'Area', '位置'],
  '商品': ['商品', 'product', 'Product', '货品'],
  '库存数量': ['库存数量', 'stockQuantity', '库存', '库存量'],
  '销售数量': ['销售数量', 'salesQuantity', '销量'],
  '周转率': ['周转率', 'turnoverRate', '周转天数']
}

export default function DataImport() {
  const { setSalesData, setTrafficData, setInventoryData, loadMockData, salesData, trafficData, inventoryData } = useStore()
  const [importing, setImporting] = useState<DataType | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const fileInputRefs = useRef<Record<DataType, HTMLInputElement | null>>({
    sales: null,
    traffic: null,
    inventory: null
  })
  const dialogOpenRef = useRef<Record<DataType, boolean>>({
    sales: false,
    traffic: false,
    inventory: false
  })

  const findFieldValue = (row: any, fieldName: string): any => {
    const aliases = fieldAliases[fieldName] || [fieldName]
    for (const alias of aliases) {
      if (row[alias] !== undefined && row[alias] !== null && row[alias] !== '') {
        return row[alias]
      }
    }
    return undefined
  }

  const validateData = (data: any[], type: DataType): ValidationResult => {
    const required = requiredFields[type]
    const numeric = numericFields[type]
    const missing: string[] = []
    const invalidFields: { field: string; row: number; value: string }[] = []

    if (data.length === 0) {
      return {
        valid: false,
        message: '文件为空或没有解析到有效数据行',
        requiredFields: required,
        missingFields: ['所有字段']
      }
    }

    const firstRow = data[0]
    const headers = Object.keys(firstRow)

    for (const field of required) {
      const aliases = fieldAliases[field] || [field]
      const found = aliases.some(alias => 
        headers.some(h => h.toLowerCase() === alias.toLowerCase())
      )
      if (!found) {
        missing.push(field)
      }
    }

    if (missing.length > 0) {
      return {
        valid: false,
        message: `缺少必要字段: ${missing.join(', ')}。请检查文件表头是否包含这些字段。`,
        requiredFields: required,
        missingFields: missing
      }
    }

    const hasValidData = data.some(row => {
      return required.every(field => {
        const value = findFieldValue(row, field)
        return value !== undefined && value !== null && value !== ''
      })
    })

    if (!hasValidData) {
      return {
        valid: false,
        message: '没有找到包含有效数据的行，请检查文件内容是否正确填写。',
        requiredFields: required,
        missingFields: []
      }
    }

    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      for (const field of numeric) {
        const value = findFieldValue(row, field)
        if (value !== undefined && value !== null && value !== '') {
          const numValue = Number(value)
          if (isNaN(numValue)) {
            invalidFields.push({
              field,
              row: i + 2,
              value: String(value)
            })
          }
        }
      }
    }

    if (invalidFields.length > 0) {
      const uniqueFields = Array.from(new Set(invalidFields.map(f => f.field)))
      const examples = invalidFields.slice(0, 3).map(f => 
        `第${f.row}行"${fieldLabels[f.field] || f.field}"列值为"${f.value}"`
      ).join('；')
      
      const fieldList = uniqueFields.map(f => fieldLabels[f] || f).join('、')
      
      return {
        valid: false,
        message: `数字字段包含非法值：${fieldList}。示例错误：${examples}${invalidFields.length > 3 ? `...（共${invalidFields.length}处错误）` : ''}。请确保这些列只包含数字。`,
        requiredFields: required,
        missingFields: [],
        invalidFields
      }
    }

    return {
      valid: true,
      message: '',
      requiredFields: required,
      missingFields: [],
      invalidFields: []
    }
  }

  const parseSalesData = (data: any[]): SalesData[] => {
    return data
      .filter(row => findFieldValue(row, '日期') && findFieldValue(row, '金额'))
      .map((row, index) => ({
        id: generateId(),
        date: String(findFieldValue(row, '日期') || new Date().toISOString().split('T')[0]),
        store: String(findFieldValue(row, '门店') || `门店${index + 1}`),
        category: String(findFieldValue(row, '品类') || '未分类'),
        employee: String(findFieldValue(row, '员工') || '未知'),
        amount: Number(findFieldValue(row, '金额') || 0),
        quantity: Number(findFieldValue(row, '数量') || 0),
        customerCount: Number(findFieldValue(row, '客人数') || 1)
      }))
  }

  const parseTrafficData = (data: any[]): TrafficData[] => {
    return data
      .filter(row => findFieldValue(row, '日期') && findFieldValue(row, '客流量'))
      .map((row, index) => ({
        id: generateId(),
        date: String(findFieldValue(row, '日期') || new Date().toISOString().split('T')[0]),
        store: String(findFieldValue(row, '门店') || `门店${index + 1}`),
        hour: Number(findFieldValue(row, '时段') || 0),
        customerCount: Number(findFieldValue(row, '客流量') || 0),
        area: String(findFieldValue(row, '区域') || '入口区')
      }))
  }

  const parseInventoryData = (data: any[]): InventoryData[] => {
    return data
      .filter(row => findFieldValue(row, '日期') && findFieldValue(row, '商品'))
      .map((row, index) => ({
        id: generateId(),
        date: String(findFieldValue(row, '日期') || new Date().toISOString().split('T')[0]),
        store: String(findFieldValue(row, '门店') || `门店${index + 1}`),
        category: String(findFieldValue(row, '品类') || '未分类'),
        product: String(findFieldValue(row, '商品') || `商品${index + 1}`),
        stockQuantity: Number(findFieldValue(row, '库存数量') || 0),
        salesQuantity: Number(findFieldValue(row, '销售数量') || 0),
        turnoverRate: Number(findFieldValue(row, '周转率') || 0)
      }))
  }

  const handleFileSelected = useCallback(async (type: DataType, file: File) => {
    try {
      if (file.size === 0) {
        setResult({
          success: false,
          count: 0,
          message: '文件为空，请选择有效的数据文件。'
        })
        return
      }

      const validExtensions = ['.xlsx', '.xls', '.csv']
      const fileName = file.name.toLowerCase()
      const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext))
      
      if (!hasValidExtension) {
        setResult({
          success: false,
          count: 0,
          message: '文件格式不支持，请选择 .xlsx, .xls 或 .csv 格式的文件。'
        })
        return
      }

      const arrayBuffer = await file.arrayBuffer()
      const data = new Uint8Array(arrayBuffer)
      
      let workbook: XLSX.WorkBook
      try {
        workbook = XLSX.read(data, { type: 'array' })
      } catch (parseError) {
        throw new Error(`文件解析失败：${(parseError as Error).message}。请确保文件格式正确且未损坏。`)
      }

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('文件中没有找到任何工作表。')
      }

      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      
      if (!worksheet) {
        throw new Error(`无法读取工作表 "${sheetName}"。`)
      }

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' })

      const validation = validateData(jsonData, type)
      if (!validation.valid) {
        setResult({
          success: false,
          count: 0,
          message: validation.message
        })
        return
      }

      let parsedData: any[]
      let count = 0

      switch (type) {
        case 'sales':
          parsedData = parseSalesData(jsonData)
          if (parsedData.length === 0) {
            throw new Error('没有解析到有效的销售数据，请检查数据格式。')
          }
          setSalesData(parsedData)
          count = parsedData.length
          break
        case 'traffic':
          parsedData = parseTrafficData(jsonData)
          if (parsedData.length === 0) {
            throw new Error('没有解析到有效的客流数据，请检查数据格式。')
          }
          setTrafficData(parsedData)
          count = parsedData.length
          break
        case 'inventory':
          parsedData = parseInventoryData(jsonData)
          if (parsedData.length === 0) {
            throw new Error('没有解析到有效的库存数据，请检查数据格式。')
          }
          setInventoryData(parsedData)
          count = parsedData.length
          break
        default:
          throw new Error('未知的数据类型')
      }

      setResult({
        success: true,
        count,
        message: `成功导入 ${count} 条数据（${file.name}）`
      })

    } catch (error) {
      console.error('Import error:', error)
      setResult({
        success: false,
        count: 0,
        message: (error as Error).message
      })
    }
  }, [setSalesData, setTrafficData, setInventoryData])

  const handleFileImport = useCallback(async (type: DataType) => {
    if (importing) return
    
    setImporting(type)
    setResult(null)
    dialogOpenRef.current[type] = true

    try {
      let fileInput = fileInputRefs.current[type]
      if (!fileInput) {
        fileInput = document.createElement('input')
        fileInput.type = 'file'
        fileInput.accept = '.xlsx,.xls,.csv'
        fileInput.style.display = 'none'
        fileInput.multiple = false
        document.body.appendChild(fileInput)
        fileInputRefs.current[type] = fileInput
      }

      fileInput.value = ''

      const handleChange = async (e: Event) => {
        dialogOpenRef.current[type] = false
        const target = e.target as HTMLInputElement
        const file = target.files?.[0]
        
        try {
          if (file) {
            await handleFileSelected(type, file)
          } else {
            setResult({
              success: false,
              count: 0,
              message: '已取消文件选择'
            })
          }
        } catch (error) {
          console.error('Handle file error:', error)
          setResult({
            success: false,
            count: 0,
            message: `处理文件失败: ${(error as Error).message}`
          })
        } finally {
          setImporting(null)
          if (fileInput) {
            fileInput.value = ''
          }
          cleanup()
        }
      }

      const handleCancel = () => {
        setTimeout(() => {
          if (dialogOpenRef.current[type]) {
            dialogOpenRef.current[type] = false
            setImporting(null)
            setResult({
              success: false,
              count: 0,
              message: '已取消文件选择'
            })
            cleanup()
          }
        }, 500)
      }

      const cleanup = () => {
        if (fileInput) {
          fileInput.removeEventListener('change', handleChange)
          window.removeEventListener('focus', handleCancel)
        }
      }

      fileInput.addEventListener('change', handleChange, { once: true })
      window.addEventListener('focus', handleCancel, { once: true })

      fileInput.click()

    } catch (error) {
      console.error('File import error:', error)
      dialogOpenRef.current[type] = false
      setResult({
        success: false,
        count: 0,
        message: `导入失败: ${(error as Error).message}`
      })
      setImporting(null)
    }
  }, [importing, handleFileSelected])

  const handleLoadMockData = () => {
    loadMockData()
    setResult({
      success: true,
      count: 0,
      message: '已加载示例数据'
    })
  }

  const dataTypes: { type: DataType; label: string; icon: string; description: string; count: number }[] = [
    { type: 'sales', label: '销售数据', icon: '💰', description: '导入销售记录Excel/CSV文件', count: salesData.length },
    { type: 'traffic', label: '客流数据', icon: '👥', description: '导入客流统计Excel/CSV文件', count: trafficData.length },
    { type: 'inventory', label: '库存数据', icon: '📦', description: '导入库存盘点Excel/CSV文件', count: inventoryData.length }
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
        {dataTypes.map(({ type, label, icon, description, count }) => (
          <div
            key={type}
            className={`border-2 border-dashed rounded-xl p-6 transition-all ${
              importing === type
                ? 'border-primary-400 bg-primary-50'
                : importing
                ? 'border-gray-200 opacity-50 cursor-not-allowed'
                : 'border-gray-200 hover:border-primary-400 hover:bg-primary-50 cursor-pointer'
            }`}
            onClick={() => !importing && handleFileImport(type)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`text-4xl transition-transform ${importing !== type ? 'group-hover:scale-110' : ''}`}>
                {icon}
              </div>
              {count > 0 && (
                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  {count.toLocaleString()} 条
                </span>
              )}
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
          className={`mt-4 p-4 rounded-lg transition-all ${
            result.success
              ? 'bg-green-50 border border-green-200 text-green-700'
              : result.message.includes('取消')
              ? 'bg-gray-50 border border-gray-200 text-gray-600'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="text-lg">
              {result.success ? '✅' : result.message.includes('取消') ? 'ℹ️' : '❌'}
            </span>
            <div className="flex-1">
              <p className="font-medium">{result.message}</p>
              {!result.success && !result.message.includes('取消') && (
                <p className="text-sm mt-1 opacity-80">
                  请检查文件格式是否正确，或点击"加载示例数据"查看演示。
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">📋 导入文件格式要求</h4>
        <div className="text-xs text-gray-600 space-y-1">
          <p><strong>销售数据：</strong>日期、门店、品类、员工、金额、数量、客人数</p>
          <p><strong>客流数据：</strong>日期、门店、时段、客流量、区域</p>
          <p><strong>库存数据：</strong>日期、门店、品类、商品、库存数量、销售数量、周转率</p>
          <p className="text-gray-500 mt-2">支持 .xlsx, .xls, .csv 格式，表头支持中英文</p>
        </div>
      </div>
    </div>
  )
}

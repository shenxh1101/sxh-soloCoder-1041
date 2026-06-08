import { useState } from 'react'
import BaseChart from './BaseChart'
import { ChartConfig, ChartType, DataType } from '@/types'
import { useStore } from '@/store/useStore'
import { defaultColors } from '@/utils/mockData'

interface ChartCardProps {
  chart: ChartConfig
  isSelected: boolean
  onSelect: () => void
  onDragHandle: (e: React.MouseEvent) => void
}

const chartTypeIcons: Record<ChartType, string> = {
  bar: '📊',
  line: '📈',
  pie: '🥧',
  ranking: '🏆',
  heatmap: '🔥'
}

const chartTypeLabels: Record<ChartType, string> = {
  bar: '柱状图',
  line: '折线图',
  pie: '饼图',
  ranking: '排行表',
  heatmap: '热力图'
}

const dataTypeLabels: Record<DataType, string> = {
  sales: '销售数据',
  traffic: '客流数据',
  inventory: '库存数据'
}

const axisOptions: Record<DataType, { x: string[]; y: string[] }> = {
  sales: {
    x: ['date', 'store', 'category', 'employee'],
    y: ['amount', 'quantity', 'customerCount']
  },
  traffic: {
    x: ['date', 'store', 'hour', 'area'],
    y: ['customerCount']
  },
  inventory: {
    x: ['date', 'store', 'category', 'product'],
    y: ['stockQuantity', 'salesQuantity', 'turnoverRate']
  }
}

const axisLabels: Record<string, string> = {
  date: '日期',
  store: '门店',
  category: '品类',
  employee: '员工',
  hour: '时段',
  area: '区域',
  product: '商品',
  amount: '金额',
  quantity: '数量',
  customerCount: '客人数',
  stockQuantity: '库存数量',
  salesQuantity: '销售数量',
  turnoverRate: '周转率'
}

export default function ChartCard({ chart, isSelected, onSelect, onDragHandle }: ChartCardProps) {
  const { updateChart, updateChartColors, deleteChart } = useStore()
  const [showSettings, setShowSettings] = useState(false)

  const handleTypeChange = (type: ChartType) => {
    updateChart(chart.id, { type })
  }

  const handleDataTypeChange = (dataType: DataType) => {
    const options = axisOptions[dataType]
    updateChart(chart.id, {
      dataType,
      xAxis: options.x[0],
      yAxis: options.y[0]
    })
  }

  const handleAxisChange = (axis: 'xAxis' | 'yAxis', value: string) => {
    updateChart(chart.id, { [axis]: value })
  }

  const handleTitleChange = (title: string) => {
    updateChart(chart.id, { title })
  }

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...chart.colors]
    newColors[index] = color
    updateChartColors(chart.id, newColors)
  }

  const handleAddColor = () => {
    const nextColor = defaultColors[chart.colors.length % defaultColors.length]
    updateChartColors(chart.id, [...chart.colors, nextColor])
  }

  const handleRemoveColor = (index: number) => {
    if (chart.colors.length > 1) {
      const newColors = chart.colors.filter((_, i) => i !== index)
      updateChartColors(chart.id, newColors)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('确定要删除这个图表吗？')) {
      deleteChart(chart.id)
    }
  }

  return (
    <div
      className={`w-full h-full bg-white rounded-lg shadow-sm overflow-hidden transition-all ${
        isSelected ? 'ring-2 ring-primary-500 shadow-md' : 'hover:shadow-md'
      }`}
      onClick={onSelect}
    >
      <div
        className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-100 cursor-move"
        onMouseDown={onDragHandle}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{chartTypeIcons[chart.type]}</span>
          <span className="text-sm font-medium text-gray-700 truncate max-w-[150px]">
            {chart.title}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowSettings(!showSettings)
            }}
            className="p-1.5 rounded hover:bg-gray-200 transition-colors text-gray-500 hover:text-gray-700"
            title="设置"
          >
            ⚙️
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 rounded hover:bg-red-100 transition-colors text-gray-500 hover:text-red-600"
            title="删除"
          >
            🗑️
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="absolute inset-0 bg-white z-10 p-4 overflow-y-auto custom-scrollbar animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-800">图表设置</h4>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowSettings(false)
              }}
              className="p-1 hover:bg-gray-100 rounded"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                图表标题
              </label>
              <input
                type="text"
                value={chart.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                图表类型
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(Object.keys(chartTypeIcons) as ChartType[]).map((type) => (
                  <button
                    key={type}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleTypeChange(type)
                    }}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      chart.type === type
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    title={chartTypeLabels[type]}
                  >
                    <div className="text-xl text-center">{chartTypeIcons[type]}</div>
                    <div className="text-xs text-center mt-1 text-gray-600">
                      {chartTypeLabels[type]}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                数据源
              </label>
              <select
                value={chart.dataType}
                onChange={(e) => handleDataTypeChange(e.target.value as DataType)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {(Object.keys(dataTypeLabels) as DataType[]).map((type) => (
                  <option key={type} value={type}>
                    {dataTypeLabels[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  X轴
                </label>
                <select
                  value={chart.xAxis || ''}
                  onChange={(e) => handleAxisChange('xAxis', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {axisOptions[chart.dataType].x.map((axis) => (
                    <option key={axis} value={axis}>
                      {axisLabels[axis]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Y轴
                </label>
                <select
                  value={chart.yAxis || ''}
                  onChange={(e) => handleAxisChange('yAxis', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {axisOptions[chart.dataType].y.map((axis) => (
                    <option key={axis} value={axis}>
                      {axisLabels[axis]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  配色方案
                </label>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleAddColor()
                  }}
                  className="text-xs text-primary-600 hover:text-primary-700"
                >
                  + 添加颜色
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {chart.colors.map((color, index) => (
                  <div key={index} className="relative group">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border-2 border-white shadow-sm"
                    />
                    {chart.colors.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveColor(index)
                        }}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="h-[calc(100%-44px)] p-2">
        <BaseChart chart={chart} />
      </div>
    </div>
  )
}

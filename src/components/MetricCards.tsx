import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { useStore } from '@/store/useStore'
import { calculateMetrics, formatCurrency, formatPercent, formatNumber } from '@/utils/dataProcessor'

interface MetricCardProps {
  title: string
  value: string
  trend: number[]
  icon: string
  color: string
  change?: number
  suffix?: string
}

function MetricCard({ title, value, trend, icon, color, change, suffix }: MetricCardProps) {
  const option = useMemo(() => ({
    grid: {
      left: 0,
      right: 0,
      top: 5,
      bottom: 0
    },
    xAxis: {
      type: 'category',
      show: false,
      data: trend.map((_, i) => i)
    },
    yAxis: {
      type: 'value',
      show: false
    },
    series: [{
      type: 'line',
      data: trend,
      smooth: true,
      showSymbol: false,
      lineStyle: {
        color: color,
        width: 2
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: color + '40' },
            { offset: 1, color: color + '00' }
          ]
        }
      }
    }],
    tooltip: {
      show: false
    }
  }), [trend, color])

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-sm text-gray-500 mb-1">{title}</div>
          <div className="text-2xl font-bold text-gray-800">
            {value}
            {suffix && <span className="text-sm font-normal text-gray-500 ml-1">{suffix}</span>}
          </div>
          {change !== undefined && (
            <div className={`text-sm font-medium mt-1 flex items-center gap-1 ${
              change >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{change >= 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(change).toFixed(1)}%</span>
              <span className="text-gray-400 text-xs">环比</span>
            </div>
          )}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ backgroundColor: color + '20' }}
        >
          {icon}
        </div>
      </div>
      <div className="h-12 -mx-2">
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
        />
      </div>
    </div>
  )
}

export default function MetricCards() {
  const { salesData, trafficData, inventoryData, filters } = useStore()

  const metrics = useMemo(() => {
    return calculateMetrics(salesData, trafficData, inventoryData, filters)
  }, [salesData, trafficData, inventoryData, filters])

  const hasData = salesData.length > 0 || trafficData.length > 0 || inventoryData.length > 0

  if (!hasData) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center animate-fade-in">
        <div className="text-4xl mb-3">📊</div>
        <div className="text-gray-500">请先导入或加载数据以查看指标</div>
      </div>
    )
  }

  const cards = [
    {
      title: '销售额',
      value: formatCurrency(metrics.salesAmount),
      trend: metrics.salesTrend,
      icon: '💰',
      color: '#3b82f6',
      change: metrics.momChange
    },
    {
      title: '客单价',
      value: formatCurrency(metrics.avgOrderValue),
      trend: metrics.avgOrderTrend,
      icon: '🛒',
      color: '#10b981',
      suffix: '/单'
    },
    {
      title: '转化率',
      value: formatPercent(metrics.conversionRate),
      trend: metrics.conversionTrend,
      icon: '📈',
      color: '#f59e0b'
    },
    {
      title: '库存周转',
      value: formatNumber(metrics.inventoryTurnover),
      trend: metrics.turnoverTrend,
      icon: '🔄',
      color: '#8b5cf6',
      suffix: '%'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <MetricCard key={index} {...card} />
      ))}
    </div>
  )
}

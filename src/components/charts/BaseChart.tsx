import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { ChartConfig, SalesData, TrafficData, InventoryData } from '@/types'
import { filterSalesData, filterTrafficData, filterInventoryData } from '@/utils/dataProcessor'
import { useStore } from '@/store/useStore'
import { defaultColors } from '@/utils/mockData'

interface BaseChartProps {
  chart: ChartConfig
}

type AllData = SalesData | TrafficData | InventoryData

function aggregateData(
  data: AllData[],
  xAxis: string,
  yAxis: string,
  limit?: number
): { xData: string[]; yData: number[] } {
  const aggregated: Record<string, number> = {}
  
  data.forEach((item) => {
    const key = String(item[xAxis as keyof AllData])
    const value = Number(item[yAxis as keyof AllData]) || 0
    aggregated[key] = (aggregated[key] || 0) + value
  })

  let entries = Object.entries(aggregated).sort(([, a], [, b]) => b - a)
  
  if (limit) {
    entries = entries.slice(0, limit)
  }

  return {
    xData: entries.map(([key]) => key),
    yData: entries.map(([, value]) => value)
  }
}

export default function BaseChart({ chart }: BaseChartProps) {
  const { salesData, trafficData, inventoryData, filters } = useStore()

  const filteredData = useMemo(() => {
    switch (chart.dataType) {
      case 'sales':
        return filterSalesData(salesData, filters)
      case 'traffic':
        return filterTrafficData(trafficData, filters)
      case 'inventory':
        return filterInventoryData(inventoryData, filters)
      default:
        return []
    }
  }, [chart.dataType, salesData, trafficData, inventoryData, filters])

  const option = useMemo(() => {
    if (filteredData.length === 0) {
      return {
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'center',
          textStyle: {
            color: '#9ca3af',
            fontSize: 14
          }
        }
      }
    }

    const { xAxis, yAxis, type, colors, title } = chart
    const colorPalette = colors.length > 0 ? colors : defaultColors

    const baseOption = {
      title: {
        text: title,
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 14,
          fontWeight: 600,
          color: '#1e293b'
        }
      },
      tooltip: {
        trigger: type === 'pie' ? 'item' : 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: {
          color: '#1e293b'
        }
      },
      grid: {
        left: 50,
        right: 20,
        top: 50,
        bottom: 40
      },
      color: colorPalette
    }

    switch (type) {
      case 'bar': {
        const { xData, yData } = aggregateData(filteredData, xAxis!, yAxis!)
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: xData,
            axisLabel: {
              rotate: xData.length > 5 ? 30 : 0,
              fontSize: 11
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              fontSize: 11
            }
          },
          series: [{
            type: 'bar',
            data: yData,
            barWidth: '50%',
            itemStyle: {
              borderRadius: [4, 4, 0, 0]
            }
          }]
        }
      }

      case 'line': {
        const { xData, yData } = aggregateData(filteredData, xAxis!, yAxis!)
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: xData,
            boundaryGap: false,
            axisLabel: {
              rotate: xData.length > 7 ? 30 : 0,
              fontSize: 11
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              fontSize: 11
            }
          },
          series: [{
            type: 'line',
            data: yData,
            smooth: true,
            showSymbol: false,
            lineStyle: {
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
                  { offset: 0, color: colorPalette[0] + '40' },
                  { offset: 1, color: colorPalette[0] + '00' }
                ]
              }
            }
          }]
        }
      }

      case 'pie': {
        const { xData, yData } = aggregateData(filteredData, xAxis!, yAxis!, 8)
        const pieData = xData.map((name, index) => ({
          name,
          value: yData[index]
        }))
        return {
          ...baseOption,
          legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            textStyle: {
              fontSize: 11
            }
          },
          series: [{
            type: 'pie',
            radius: ['40%', '65%'],
            center: ['35%', '55%'],
            data: pieData,
            label: {
              show: false
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            }
          }]
        }
      }

      case 'ranking': {
        const { xData, yData } = aggregateData(filteredData, xAxis!, yAxis!, 10)
        const sortedData = xData.map((name, index) => ({ name, value: yData[index] }))
          .sort((a, b) => a.value - b.value)
        return {
          ...baseOption,
          grid: {
            left: 80,
            right: 30,
            top: 50,
            bottom: 30
          },
          xAxis: {
            type: 'value',
            axisLabel: {
              fontSize: 11
            }
          },
          yAxis: {
            type: 'category',
            data: sortedData.map(d => d.name),
            axisLabel: {
              fontSize: 11
            }
          },
          series: [{
            type: 'bar',
            data: sortedData.map(d => d.value),
            barWidth: '60%',
            itemStyle: {
              borderRadius: [0, 4, 4, 0]
            },
            label: {
              show: true,
              position: 'right',
              fontSize: 11,
              formatter: '{c}'
            }
          }]
        }
      }

      case 'heatmap': {
        const hours = Array.from(new Set(filteredData.map(d => d[xAxis as keyof AllData]))).sort()
        const areas = Array.from(new Set(filteredData.map(d => d[yAxis as keyof AllData])))
        
        const data: [number, number, number][] = []
        let maxValue = 0

        areas.forEach((area, yIndex) => {
          hours.forEach((hour, xIndex) => {
            const value = filteredData
              .filter(d => d[xAxis as keyof AllData] === hour && d[yAxis as keyof AllData] === area)
              .reduce((sum, d) => sum + (Number(d['customerCount' as keyof AllData]) || 0), 0)
            data.push([xIndex, yIndex, value])
            if (value > maxValue) maxValue = value
          })
        })

        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: hours,
            splitArea: {
              show: true
            },
            axisLabel: {
              fontSize: 11
            }
          },
          yAxis: {
            type: 'category',
            data: areas,
            splitArea: {
              show: true
            },
            axisLabel: {
              fontSize: 11
            }
          },
          visualMap: {
            min: 0,
            max: maxValue,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: 5,
            inRange: {
              color: ['#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a']
            }
          },
          series: [{
            type: 'heatmap',
            data,
            label: {
              show: false
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            }
          }]
        }
      }

      default:
        return baseOption
    }
  }, [chart, filteredData])

  return (
    <ReactECharts
      option={option}
      style={{ height: '100%', width: '100%' }}
      opts={{ renderer: 'canvas' }}
      notMerge={true}
      lazyUpdate={false}
    />
  )
}

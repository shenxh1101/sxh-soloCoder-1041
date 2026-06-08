import { useCallback, useRef } from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import ChartCard from './charts/ChartCard'
import { useStore } from '@/store/useStore'
import { ChartType, DataType } from '@/types'
import { defaultColors } from '@/utils/mockData'

export default function ChartCanvas() {
  const {
    charts,
    selectedChartId,
    selectChart,
    updateChartLayout,
    addChart,
    saveTemplate,
    loadTemplate,
    deleteTemplate,
    duplicatePage,
    templates
  } = useStore()

  const gridRef = useRef<HTMLDivElement>(null)

  const layout = charts.map((chart) => ({
    i: chart.id,
    ...chart.layout
  }))

  const handleLayoutChange = useCallback((newLayout: Layout[]) => {
    newLayout.forEach((item) => {
      updateChartLayout(item.i, {
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h
      })
    })
  }, [updateChartLayout])

  const handleAddChart = (type: ChartType) => {
    const positions = charts.map(c => ({ x: c.layout.x, y: c.layout.y }))
    let newY = 0
    let newX = 0
    
    while (positions.some(p => p.x === newX && p.y === newY)) {
      newX += 6
      if (newX >= 12) {
        newX = 0
        newY += 4
      }
    }

    const configs: Record<ChartType, { title: string; dataType: DataType; xAxis: string; yAxis: string }> = {
      bar: { title: '新柱状图', dataType: 'sales', xAxis: 'store', yAxis: 'amount' },
      line: { title: '新折线图', dataType: 'sales', xAxis: 'date', yAxis: 'amount' },
      pie: { title: '新饼图', dataType: 'sales', xAxis: 'category', yAxis: 'amount' },
      ranking: { title: '新排行表', dataType: 'sales', xAxis: 'employee', yAxis: 'amount' },
      heatmap: { title: '新热力图', dataType: 'traffic', xAxis: 'hour', yAxis: 'area' }
    }

    const config = configs[type]

    addChart({
      type,
      title: config.title,
      dataType: config.dataType,
      xAxis: config.xAxis,
      yAxis: config.yAxis,
      colors: [defaultColors[0]],
      layout: {
        x: newX,
        y: newY,
        w: 6,
        h: 4,
        minW: 3,
        minH: 3
      }
    })
  }

  const handleSaveTemplate = () => {
    const name = prompt('请输入模板名称：', `模板 ${new Date().toLocaleString()}`)
    if (name) {
      saveTemplate(name)
      alert('模板保存成功！')
    }
  }

  const handleLoadTemplate = (id: string) => {
    if (confirm('加载模板将替换当前图表布局，确定继续吗？')) {
      loadTemplate(id)
    }
  }

  const handleDeleteTemplate = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm('确定要删除这个模板吗？')) {
      deleteTemplate(id)
    }
  }

  const chartTypes: { type: ChartType; icon: string; label: string }[] = [
    { type: 'bar', icon: '📊', label: '柱状图' },
    { type: 'line', icon: '📈', label: '折线图' },
    { type: 'pie', icon: '🥧', label: '饼图' },
    { type: 'ranking', icon: '🏆', label: '排行表' },
    { type: 'heatmap', icon: '🔥', label: '热力图' }
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-gray-800">图表画布</h3>
          <span className="text-xs text-gray-500">({charts.length} 个图表)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {chartTypes.map(({ type, icon, label }) => (
              <button
                key={type}
                onClick={() => handleAddChart(type)}
                className="px-3 py-1.5 rounded-md text-sm hover:bg-white hover:shadow-sm transition-all flex items-center gap-1"
                title={`添加${label}`}
              >
                <span>{icon}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="relative group">
            <button className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors flex items-center gap-1">
              <span>📋</span>
              <span className="hidden sm:inline">模板</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <div className="p-2 border-b border-gray-100">
                <button
                  onClick={handleSaveTemplate}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 rounded-md flex items-center gap-2"
                >
                  <span>💾</span> 保存当前布局
                </button>
                <button
                  onClick={duplicatePage}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 rounded-md flex items-center gap-2"
                >
                  <span>📑</span> 复制页面
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                {templates.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    暂无保存的模板
                  </div>
                ) : (
                  templates.map((template) => (
                    <div
                      key={template.id}
                      className="px-3 py-2 hover:bg-gray-50 cursor-pointer group/item"
                      onClick={() => handleLoadTemplate(template.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate">
                          {template.name}
                        </span>
                        <button
                          onClick={(e) => handleDeleteTemplate(e, template.id)}
                          className="p-1 opacity-0 group-hover/item:opacity-100 hover:bg-red-100 rounded transition-all"
                        >
                          🗑️
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(template.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {charts.length === 0 ? (
        <div className="py-20 text-center">
          <div className="text-5xl mb-4">📊</div>
          <div className="text-gray-500 mb-2">暂无图表</div>
          <div className="text-sm text-gray-400">
            点击上方按钮添加图表，或导入数据后系统将自动创建默认图表
          </div>
        </div>
      ) : (
        <div ref={gridRef}>
          <GridLayout
            className="layout"
            layout={layout}
            cols={12}
            rowHeight={60}
            width={1200}
            onLayoutChange={handleLayoutChange}
            draggableHandle=".cursor-move"
            isResizable={true}
            margin={[12, 12]}
          >
            {charts.map((chart) => (
              <div key={chart.id}>
                <ChartCard
                  chart={chart}
                  isSelected={selectedChartId === chart.id}
                  onSelect={() => selectChart(chart.id)}
                  onDragHandle={(e) => e.stopPropagation()}
                />
              </div>
            ))}
          </GridLayout>
        </div>
      )}
    </div>
  )
}

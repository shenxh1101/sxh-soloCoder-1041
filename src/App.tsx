import { useEffect } from 'react'
import Header from './components/Header'
import DataImport from './components/DataImport'
import FilterBar from './components/FilterBar'
import MetricCards from './components/MetricCards'
import ChartCanvas from './components/ChartCanvas'
import PresentationMode from './components/PresentationMode'
import { useStore } from './store/useStore'

function App() {
  const { loadMockData, salesData, trafficData, inventoryData, isPresentationMode } = useStore()

  useEffect(() => {
    if (salesData.length === 0 && trafficData.length === 0 && inventoryData.length === 0) {
      loadMockData()
    }
  }, [loadMockData, salesData.length, trafficData.length, inventoryData.length])

  return (
    <div className="h-full flex flex-col bg-slate-100">
      <Header />
      
      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-[1600px] mx-auto p-6 space-y-6">
          <DataImport />
          <FilterBar />
          <MetricCards />
          <ChartCanvas />
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div>门店经营数据可视化系统 v1.0.0</div>
          <div className="flex items-center gap-4">
            <span>提示：点击图表标题栏可拖拽移动，点击右下角可调整大小</span>
            <span>© 2024 Store Data Visualizer</span>
          </div>
        </div>
      </footer>

      <PresentationMode />

      {isPresentationMode && (
        <style>{`
          footer { display: none; }
        `}</style>
      )}
    </div>
  )
}

export default App

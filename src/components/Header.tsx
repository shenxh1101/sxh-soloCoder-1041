import { useStore } from '@/store/useStore'

export default function Header() {
  const { setPresentationMode, salesData, trafficData, inventoryData } = useStore()

  const hasData = salesData.length > 0 || trafficData.length > 0 || inventoryData.length > 0

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white text-xl shadow-lg">
              📊
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">门店经营数据可视化</h1>
              <p className="text-xs text-gray-500">Store Data Visualizer</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 ml-8">
            <DataBadge
              icon="💰"
              label="销售"
              count={salesData.length}
              color="blue"
            />
            <DataBadge
              icon="👥"
              label="客流"
              count={trafficData.length}
              color="green"
            />
            <DataBadge
              icon="📦"
              label="库存"
              count={inventoryData.length}
              color="purple"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPresentationMode(true)}
            disabled={!hasData}
            className="px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            <span>📽️</span>
            <span className="hidden sm:inline">演示模式</span>
          </button>

          <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
            <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold shadow">
              经
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-medium text-gray-800">门店经理</div>
              <div className="text-xs text-gray-500">管理员</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

interface DataBadgeProps {
  icon: string
  label: string
  count: number
  color: 'blue' | 'green' | 'purple' | 'amber'
}

function DataBadge({ icon, label, count, color }: DataBadgeProps) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200'
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${colorClasses[color]}`}>
      <span className="text-sm">{icon}</span>
      <span className="text-xs font-medium">{label}</span>
      <span className="text-xs font-bold">{count.toLocaleString()}</span>
    </div>
  )
}

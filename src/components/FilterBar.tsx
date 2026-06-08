import { useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { getUniqueValues } from '@/utils/dataProcessor'

export default function FilterBar() {
  const {
    salesData,
    trafficData,
    inventoryData,
    filters,
    setFilters,
    resetFilters
  } = useStore()

  const allData = useMemo(() => {
    return [...salesData, ...trafficData, ...inventoryData]
  }, [salesData, trafficData, inventoryData])

  const availableStores = useMemo(() => {
    const salesStores = getUniqueValues(salesData, 'store')
    const trafficStores = getUniqueValues(trafficData, 'store')
    const inventoryStores = getUniqueValues(inventoryData, 'store')
    return Array.from(new Set([...salesStores, ...trafficStores, ...inventoryStores]))
  }, [salesData, trafficData, inventoryData])

  const availableCategories = useMemo(() => {
    const salesCategories = getUniqueValues(salesData, 'category')
    const inventoryCategories = getUniqueValues(inventoryData, 'category')
    return Array.from(new Set([...salesCategories, ...inventoryCategories]))
  }, [salesData, inventoryData])

  const availableEmployees = useMemo(() => {
    return getUniqueValues(salesData, 'employee')
  }, [salesData])

  const dateRange = useMemo(() => {
    if (allData.length === 0) return null
    const dates = allData.map(d => new Date(d.date)).sort((a, b) => a.getTime() - b.getTime())
    return {
      min: dates[0].toISOString().split('T')[0],
      max: dates[dates.length - 1].toISOString().split('T')[0]
    }
  }, [allData])

  const handleMultiSelect = (field: 'stores' | 'categories' | 'employees', value: string) => {
    const current = filters[field]
    const newValue = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    setFilters({ [field]: newValue })
  }

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    const currentRange = filters.dateRange || [value, value]
    const newRange: [string, string] = type === 'start'
      ? [value, currentRange[1] || value]
      : [currentRange[0] || value, value]
    setFilters({ dateRange: newRange })
  }

  const activeFilterCount = (filters.dateRange ? 1 : 0) +
    filters.stores.length +
    filters.categories.length +
    filters.employees.length

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-gray-800">筛选条件</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
              {activeFilterCount} 个筛选
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            重置筛选
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <span>📅</span> 日期范围
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={filters.dateRange?.[0] || ''}
              min={dateRange?.min}
              max={dateRange?.max}
              onChange={(e) => handleDateChange('start', e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              type="date"
              value={filters.dateRange?.[1] || ''}
              min={dateRange?.min}
              max={dateRange?.max}
              onChange={(e) => handleDateChange('end', e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <span>🏪</span> 门店
            {filters.stores.length > 0 && (
              <span className="text-xs text-primary-600">({filters.stores.length})</span>
            )}
          </label>
          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
            {availableStores.length === 0 ? (
              <span className="text-xs text-gray-400">暂无数据</span>
            ) : (
              availableStores.map((store) => (
                <button
                  key={store}
                  onClick={() => handleMultiSelect('stores', store)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    filters.stores.includes(store)
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {store}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <span>📁</span> 品类
            {filters.categories.length > 0 && (
              <span className="text-xs text-primary-600">({filters.categories.length})</span>
            )}
          </label>
          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
            {availableCategories.length === 0 ? (
              <span className="text-xs text-gray-400">暂无数据</span>
            ) : (
              availableCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleMultiSelect('categories', category)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    filters.categories.includes(category)
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <span>👤</span> 员工
            {filters.employees.length > 0 && (
              <span className="text-xs text-primary-600">({filters.employees.length})</span>
            )}
          </label>
          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
            {availableEmployees.length === 0 ? (
              <span className="text-xs text-gray-400">暂无数据</span>
            ) : (
              availableEmployees.map((employee) => (
                <button
                  key={employee}
                  onClick={() => handleMultiSelect('employees', employee)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    filters.employees.includes(employee)
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {employee}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

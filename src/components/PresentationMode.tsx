import { useState, useEffect, useRef, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { useStore } from '@/store/useStore'
import BaseChart from './charts/BaseChart'

export default function PresentationMode() {
  const {
    charts,
    isPresentationMode,
    setPresentationMode,
    currentPage,
    setCurrentPage
  } = useStore()

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playInterval, setPlayInterval] = useState(5000)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const pages = Math.ceil(charts.length / 1)
  const currentChart = charts[currentPage]

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      await containerRef.current?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }, [isFullscreen])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
    if (isPlaying && pages > 1) {
      timerRef.current = setInterval(() => {
        setCurrentPage((currentPage + 1) % pages)
      }, playInterval)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isPlaying, playInterval, currentPage, pages, setCurrentPage])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPresentationMode) return
      
      switch (e.key) {
        case 'Escape':
          setPresentationMode(false)
          break
        case 'ArrowLeft':
        case 'PageUp':
          setCurrentPage(Math.max(0, currentPage - 1))
          break
        case 'ArrowRight':
        case 'PageDown':
          setCurrentPage(Math.min(pages - 1, currentPage + 1))
          break
        case ' ':
          e.preventDefault()
          setIsPlaying(!isPlaying)
          break
        case 'f':
        case 'F':
          toggleFullscreen()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPresentationMode, currentPage, pages, isPlaying, setCurrentPage, setPresentationMode, toggleFullscreen])

  const handleExportImage = async () => {
    if (!containerRef.current) return

    try {
      const canvas = await html2canvas(containerRef.current, {
        backgroundColor: '#ffffff',
        scale: 2
      })
      const dataUrl = canvas.toDataURL('image/png')
      
      const link = document.createElement('a')
      link.download = `报表_${new Date().toLocaleString().replace(/[/:]/g, '-')}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('导出图片失败:', error)
      alert('导出图片失败，请重试')
    }
  }

  if (!isPresentationMode) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800 text-white">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">演示模式</h2>
          <span className="text-sm text-gray-400">
            {currentPage + 1} / {Math.max(1, pages)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-gray-700 rounded-lg px-3 py-1.5">
            <span className="text-xs text-gray-400">间隔:</span>
            <select
              value={playInterval}
              onChange={(e) => setPlayInterval(Number(e.target.value))}
              className="bg-transparent text-sm focus:outline-none"
            >
              <option value={3000}>3秒</option>
              <option value={5000}>5秒</option>
              <option value={8000}>8秒</option>
              <option value={10000}>10秒</option>
            </select>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isPlaying
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {isPlaying ? '⏸️ 暂停' : '▶️ 播放'}
          </button>

          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ◀️
          </button>

          <button
            onClick={() => setCurrentPage(Math.min(pages - 1, currentPage + 1))}
            disabled={currentPage >= pages - 1}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ▶️
          </button>

          <button
            onClick={toggleFullscreen}
            className="px-4 py-2 bg-gray-700 rounded-lg text-sm hover:bg-gray-600 transition-colors"
          >
            {isFullscreen ? '📺 退出全屏' : '⛶ 全屏'}
          </button>

          <button
            onClick={handleExportImage}
            className="px-4 py-2 bg-primary-500 rounded-lg text-sm hover:bg-primary-600 transition-colors"
          >
            📷 导出图片
          </button>

          <button
            onClick={() => setPresentationMode(false)}
            className="px-4 py-2 bg-red-500 rounded-lg text-sm hover:bg-red-600 transition-colors"
          >
            ✕ 退出
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center p-8 overflow-hidden"
      >
        {currentChart ? (
          <div className="w-full h-full max-w-6xl max-h-[800px] bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-full p-6">
              <BaseChart chart={currentChart} />
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <div className="text-6xl mb-4">📊</div>
            <div className="text-xl">暂无图表可展示</div>
            <div className="text-sm mt-2">请先添加图表后再使用演示模式</div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-800">
        {charts.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentPage(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentPage
                ? 'bg-white w-8'
                : 'bg-gray-600 hover:bg-gray-500'
            }`}
          />
        ))}
      </div>

      <div className="absolute bottom-16 left-6 text-xs text-gray-500 bg-gray-800/80 px-4 py-2 rounded-lg">
        <div>快捷键: ← → 切换页面 | 空格 播放/暂停 | F 全屏 | ESC 退出</div>
      </div>
    </div>
  )
}

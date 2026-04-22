'use client';

export default function GanttPage() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">甘特图排程</h1>
        <p className="text-gray-600 mt-1">生产计划可视化</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-gray-500 py-12">
          <p className="text-lg">甘特图功能开发中...</p>
          <p className="text-sm mt-2">将支持拖拽排产、保质期约束可视化、到货旗帜标记</p>
        </div>
      </div>
    </div>
  );
}

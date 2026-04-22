'use client';

import { useEffect, useState } from 'react';
import { seedDemoData } from '@/lib/seed-data';
import { calculateAllATP, generatePurchaseSuggestions, checkExpiryWarnings, ATPResult, PurchaseSuggestion } from '@/lib/atp-calculator';
import { db } from '@/lib/db';

export default function HomePage() {
  const [initialized, setInitialized] = useState(false);
  const [atpResults, setAtpResults] = useState<ATPResult[]>([]);
  const [suggestions, setSuggestions] = useState<PurchaseSuggestion[]>([]);
  const [warnings, setWarnings] = useState<any[]>([]);
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [inTransit, setInTransit] = useState<any[]>([]);

  useEffect(() => {
    initializeData();
  }, []);

  async function initializeData() {
    await seedDemoData();
    await refreshData();
    setInitialized(true);
  }

  async function refreshData() {
    const atp = await calculateAllATP();
    const sug = await generatePurchaseSuggestions();
    const warn = await checkExpiryWarnings();
    const fc = await db.customerForecasts.toArray();
    const inv = await db.inventoryBatches.toArray();
    const transit = await db.inTransitOrders.toArray();

    setAtpResults(atp);
    setSuggestions(sug);
    setWarnings(warn);
    setForecasts(fc);
    setInventory(inv);
    setInTransit(transit);
  }

  async function confirmPurchase(suggestion: PurchaseSuggestion) {
    const supplier = await db.suppliers
      .where('materialName').equals(suggestion.materialName)
      .and(s => s.supplierName === suggestion.supplierName)
      .first();

    if (supplier) {
      const orderNo = `PO-${Date.now()}`;
      const expectedArrival = new Date(Date.now() + supplier.leadTime * 24 * 60 * 60 * 1000);

      await db.inTransitOrders.add({
        orderNo,
        materialName: suggestion.materialName,
        supplierName: suggestion.supplierName,
        orderedQty: suggestion.orderQty,
        expectedArrival,
        orderTime: new Date(),
        status: 'in_transit'
      });

      await refreshData();
    }
  }

  if (!initialized) {
    return (
      <div className="p-8">
        <div className="text-center">加载中...</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">BI指挥中枢</h1>
        <p className="text-gray-600 mt-1">供应链实时决策看板</p>
      </div>

      {(warnings.length > 0 || suggestions.length > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-900 mb-3">🔴 预警中心</h2>
          <div className="space-y-2">
            {warnings.map((w, i) => (
              <div key={i} className="text-sm text-red-800">
                保质期预警：{w.materialName} 批次 {w.batchNo} 还有 {w.daysRemaining} 天过期，剩余 {w.availableQty} {w.materialName === '苹果' || w.materialName === '草莓' ? '颗' : 'ml'}
              </div>
            ))}
            {suggestions.map((s, i) => (
              <div key={i} className="text-sm text-red-800">
                采购预警：{s.materialName} 缺口 {s.requiredQty.toFixed(0)} 单位，最晚下单时间 {s.latestOrderDate.toLocaleDateString()}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">客户需求预测 (Forecast)</h2>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">客户</th>
              <th className="px-4 py-2 text-left">产品</th>
              <th className="px-4 py-2 text-right">数量</th>
              <th className="px-4 py-2 text-left">交货窗口</th>
              <th className="px-4 py-2 text-right">优先级</th>
            </tr>
          </thead>
          <tbody>
            {forecasts.map((f, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{f.customerName}</td>
                <td className="px-4 py-2">{f.productName}</td>
                <td className="px-4 py-2 text-right">{f.quantity}</td>
                <td className="px-4 py-2">{f.deliveryWindow.toLocaleDateString()}</td>
                <td className="px-4 py-2 text-right">{f.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">ATP状态 (可生产数量)</h2>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">产品</th>
              <th className="px-4 py-2 text-right">需求数量</th>
              <th className="px-4 py-2 text-right">可生产</th>
              <th className="px-4 py-2 text-right">缺口</th>
              <th className="px-4 py-2 text-left">瓶颈物料</th>
              <th className="px-4 py-2 text-right">剩余天数</th>
            </tr>
          </thead>
          <tbody>
            {atpResults.map((atp, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{atp.productName}</td>
                <td className="px-4 py-2 text-right">{atp.requiredQty}</td>
                <td className="px-4 py-2 text-right">{atp.availableQty}</td>
                <td className={`px-4 py-2 text-right ${atp.gap > 0 ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                  {atp.gap > 0 ? `-${atp.gap}` : '✓'}
                </td>
                <td className="px-4 py-2">{atp.bottleneckMaterial || '-'}</td>
                <td className="px-4 py-2 text-right">{atp.daysUntilDelivery}天</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">库存批次</h2>
          <div className="space-y-2">
            {inventory.map((batch, i) => (
              <div key={i} className="text-sm border-b pb-2">
                <div className="font-medium">{batch.materialName} - {batch.batchNo}</div>
                <div className="text-gray-600">
                  可用: {batch.availableQty} | 过期: {batch.expiryTime.toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">在途订单</h2>
          <div className="space-y-2">
            {inTransit.map((order, i) => (
              <div key={i} className="text-sm border-b pb-2">
                <div className="font-medium">{order.materialName} - {order.orderNo}</div>
                <div className="text-gray-600">
                  数量: {order.orderedQty} | 预计到货: {order.expectedArrival.toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">采购建议</h2>
          <div className="space-y-3">
            {suggestions.map((sug, i) => (
              <div key={i} className="border rounded p-4 flex justify-between items-center">
                <div>
                  <div className="font-medium">{sug.materialName}</div>
                  <div className="text-sm text-gray-600">
                    建议下单: {sug.orderQty} 单位 | 供应商: {sug.supplierName}
                  </div>
                  <div className="text-sm text-gray-600">
                    最晚下单: {sug.latestOrderDate.toLocaleDateString()} | 原因: {sug.reason}
                  </div>
                </div>
                <button
                  onClick={() => confirmPurchase(sug)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  确认下单
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

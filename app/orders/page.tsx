'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/db';

export default function OrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [productionOrders, setProductionOrders] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const po = await db.purchaseOrders.toArray();
    const prod = await db.productionOrders.toArray();
    setPurchaseOrders(po);
    setProductionOrders(prod);
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">单据中心</h1>
        <p className="text-gray-600 mt-1">采购单与生产工单管理</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">采购单</h2>
        {purchaseOrders.length === 0 ? (
          <p className="text-gray-500">暂无采购单</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">订单号</th>
                <th className="px-4 py-2 text-left">原材料</th>
                <th className="px-4 py-2 text-left">供应商</th>
                <th className="px-4 py-2 text-right">数量</th>
                <th className="px-4 py-2 text-left">下单时间</th>
                <th className="px-4 py-2 text-left">预计到货</th>
                <th className="px-4 py-2 text-left">状态</th>
              </tr>
            </thead>
            <tbody>
              {purchaseOrders.map((po, i) => (
                <tr key={i} className="border-t">
                  <td className="px-4 py-2">{po.orderNo}</td>
                  <td className="px-4 py-2">{po.materialName}</td>
                  <td className="px-4 py-2">{po.supplierName}</td>
                  <td className="px-4 py-2 text-right">{po.quantity}</td>
                  <td className="px-4 py-2">{po.orderTime.toLocaleDateString()}</td>
                  <td className="px-4 py-2">{po.expectedArrival.toLocaleDateString()}</td>
                  <td className="px-4 py-2">{po.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">生产工单</h2>
        {productionOrders.length === 0 ? (
          <p className="text-gray-500">暂无生产工单</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">工单号</th>
                <th className="px-4 py-2 text-left">产品</th>
                <th className="px-4 py-2 text-right">数量</th>
                <th className="px-4 py-2 text-left">开始时间</th>
                <th className="px-4 py-2 text-left">预计完成</th>
                <th className="px-4 py-2 text-left">状态</th>
              </tr>
            </thead>
            <tbody>
              {productionOrders.map((po, i) => (
                <tr key={i} className="border-t">
                  <td className="px-4 py-2">{po.orderNo}</td>
                  <td className="px-4 py-2">{po.productName}</td>
                  <td className="px-4 py-2 text-right">{po.quantity}</td>
                  <td className="px-4 py-2">{po.startTime.toLocaleDateString()}</td>
                  <td className="px-4 py-2">{po.expectedCompletion.toLocaleDateString()}</td>
                  <td className="px-4 py-2">{po.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

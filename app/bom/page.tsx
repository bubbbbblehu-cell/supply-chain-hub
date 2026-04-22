'use client';

import { useEffect, useState } from 'react';
import { db, Material, Supplier, BOM } from '@/lib/db';

export default function BOMPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const m = await db.materials.toArray();
    const s = await db.suppliers.toArray();
    const b = await db.bom.toArray();
    setMaterials(m);
    setSuppliers(s);
    setBoms(b);
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">BOM配置</h1>
        <p className="text-gray-600 mt-1">产品配方与物料管理</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">原材料主表</h2>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">名称</th>
              <th className="px-4 py-2 text-left">基础单位</th>
              <th className="px-4 py-2 text-left">采购单位</th>
              <th className="px-4 py-2 text-right">换算系数</th>
              <th className="px-4 py-2 text-right">保质期(天)</th>
              <th className="px-4 py-2 text-right">安全库存</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{m.name}</td>
                <td className="px-4 py-2">{m.baseUnit}</td>
                <td className="px-4 py-2">{m.purchaseUnit}</td>
                <td className="px-4 py-2 text-right">{m.conversionFactor}</td>
                <td className="px-4 py-2 text-right">{m.shelfLife}</td>
                <td className="px-4 py-2 text-right">{m.safetyStock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">供应商关联表</h2>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">原材料</th>
              <th className="px-4 py-2 text-left">供应商</th>
              <th className="px-4 py-2 text-right">交期(天)</th>
              <th className="px-4 py-2 text-right">损耗率</th>
              <th className="px-4 py-2 text-right">MOQ</th>
              <th className="px-4 py-2 text-left">类型</th>
              <th className="px-4 py-2 text-right">准时率</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{s.materialName}</td>
                <td className="px-4 py-2">{s.supplierName}</td>
                <td className="px-4 py-2 text-right">{s.leadTime}</td>
                <td className="px-4 py-2 text-right">{(s.lossRate * 100).toFixed(0)}%</td>
                <td className="px-4 py-2 text-right">{s.moq}</td>
                <td className="px-4 py-2">{s.supplierType === 'regular' ? '常规' : '紧急'}</td>
                <td className="px-4 py-2 text-right">{(s.onTimeRate * 100).toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">产品配方 (BOM)</h2>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">产品</th>
              <th className="px-4 py-2 text-left">原材料</th>
              <th className="px-4 py-2 text-right">配方用量</th>
              <th className="px-4 py-2 text-right">加工损耗率</th>
              <th className="px-4 py-2 text-right">实际消耗</th>
              <th className="px-4 py-2 text-center">关键物料</th>
            </tr>
          </thead>
          <tbody>
            {boms.map((b, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{b.productName}</td>
                <td className="px-4 py-2">{b.materialName}</td>
                <td className="px-4 py-2 text-right">{b.recipeAmount}</td>
                <td className="px-4 py-2 text-right">{(b.processLossRate * 100).toFixed(0)}%</td>
                <td className="px-4 py-2 text-right">{b.actualConsumption.toFixed(2)}</td>
                <td className="px-4 py-2 text-center">{b.isCritical ? '✓' : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

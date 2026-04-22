import { db } from './db';

export async function seedDemoData() {
  await db.materials.clear();
  await db.suppliers.clear();
  await db.bom.clear();
  await db.inventoryBatches.clear();
  await db.inTransitOrders.clear();
  await db.customerForecasts.clear();

  const now = new Date('2026-04-22T10:00:00');

  await db.materials.bulkAdd([
    {
      name: '苹果',
      baseUnit: '颗',
      purchaseUnit: 'kg',
      conversionFactor: 15,
      shelfLife: 3,
      openedShelfLife: 1,
      safetyStock: 30,
      storageCondition: '冷藏'
    },
    {
      name: '草莓',
      baseUnit: '颗',
      purchaseUnit: 'kg',
      conversionFactor: 20,
      shelfLife: 2,
      openedShelfLife: 1,
      safetyStock: 50,
      storageCondition: '冷藏'
    },
    {
      name: '咖啡液',
      baseUnit: 'ml',
      purchaseUnit: 'L',
      conversionFactor: 1000,
      shelfLife: 7,
      openedShelfLife: 3,
      safetyStock: 500,
      storageCondition: '冷藏'
    },
    {
      name: '椰奶',
      baseUnit: 'ml',
      purchaseUnit: 'L',
      conversionFactor: 1000,
      shelfLife: 14,
      openedShelfLife: 7,
      safetyStock: 1000,
      storageCondition: '冷藏'
    }
  ]);

  await db.suppliers.bulkAdd([
    {
      materialName: '苹果',
      supplierName: '供应商A',
      leadTime: 2,
      lossRate: 0.10,
      moq: 5,
      supplierType: 'regular',
      onTimeRate: 0.90
    },
    {
      materialName: '草莓',
      supplierName: '供应商A',
      leadTime: 2,
      lossRate: 0.14,
      moq: 10,
      supplierType: 'regular',
      onTimeRate: 0.85
    },
    {
      materialName: '咖啡液',
      supplierName: '供应商B',
      leadTime: 3,
      lossRate: 0.05,
      moq: 2,
      supplierType: 'regular',
      onTimeRate: 0.95
    },
    {
      materialName: '椰奶',
      supplierName: '供应商C',
      leadTime: 5,
      lossRate: 0.03,
      moq: 5,
      supplierType: 'regular',
      onTimeRate: 0.92
    }
  ]);

  await db.bom.bulkAdd([
    {
      productName: '苹果草莓奶昔',
      materialName: '苹果',
      recipeAmount: 3,
      processLossRate: 0.20,
      actualConsumption: 3.75,
      isCritical: true
    },
    {
      productName: '苹果草莓奶昔',
      materialName: '草莓',
      recipeAmount: 5,
      processLossRate: 0.20,
      actualConsumption: 6.25,
      isCritical: true
    },
    {
      productName: '草莓果汁',
      materialName: '草莓',
      recipeAmount: 8,
      processLossRate: 0.10,
      actualConsumption: 8.89,
      isCritical: true
    },
    {
      productName: '厚椰拿铁',
      materialName: '咖啡液',
      recipeAmount: 45,
      processLossRate: 0.05,
      actualConsumption: 47.37,
      isCritical: true
    },
    {
      productName: '厚椰拿铁',
      materialName: '椰奶',
      recipeAmount: 250,
      processLossRate: 0.05,
      actualConsumption: 263.16,
      isCritical: true
    }
  ]);

  await db.inventoryBatches.bulkAdd([
    {
      batchNo: 'APPLE-20260422-001',
      materialName: '苹果',
      inboundQty: 10,
      inboundTime: now,
      expiryTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      allocatedQty: 0,
      availableQty: 10,
      status: 'normal'
    },
    {
      batchNo: 'COFFEE-20260420-001',
      materialName: '咖啡液',
      inboundQty: 300,
      inboundTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      expiryTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      allocatedQty: 0,
      availableQty: 300,
      status: 'normal'
    },
    {
      batchNo: 'COCONUT-20260422-001',
      materialName: '椰奶',
      inboundQty: 5,
      inboundTime: now,
      expiryTime: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      allocatedQty: 0,
      availableQty: 5,
      status: 'normal'
    }
  ]);

  await db.inTransitOrders.bulkAdd([
    {
      orderNo: 'PO-20260420-001',
      materialName: '草莓',
      supplierName: '供应商A',
      orderedQty: 50,
      expectedArrival: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      orderTime: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      status: 'in_transit'
    },
    {
      orderNo: 'PO-20260417-001',
      materialName: '椰奶',
      supplierName: '供应商C',
      orderedQty: 500,
      expectedArrival: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      orderTime: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      status: 'in_transit'
    }
  ]);

  await db.customerForecasts.bulkAdd([
    {
      customerName: '普通客户A',
      productName: '苹果草莓奶昔',
      quantity: 20,
      deliveryWindow: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      priority: 5
    },
    {
      customerName: '大客户B',
      productName: '草莓果汁',
      quantity: 30,
      deliveryWindow: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      priority: 10
    }
  ]);

  console.log('Demo data seeded successfully');
}

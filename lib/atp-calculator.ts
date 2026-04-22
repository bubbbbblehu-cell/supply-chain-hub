import { db, BOM, InventoryBatch, InTransitOrder, CustomerForecast } from './db';

export interface ATPResult {
  productName: string;
  availableQty: number;
  requiredQty: number;
  gap: number;
  bottleneckMaterial: string | null;
  daysUntilDelivery: number;
}

export interface MaterialRequirement {
  materialName: string;
  required: number;
  available: number;
  inTransit: number;
  gap: number;
}

export interface PurchaseSuggestion {
  materialName: string;
  requiredQty: number;
  orderQty: number;
  supplierName: string;
  latestOrderDate: Date;
  reason: string;
}

export async function calculateATP(productName: string, requestedQty: number): Promise<{
  canProduce: number;
  bottleneck: string | null;
  requirements: MaterialRequirement[];
}> {
  const bomItems = await db.bom.where('productName').equals(productName).toArray();

  if (bomItems.length === 0) {
    return { canProduce: 0, bottleneck: null, requirements: [] };
  }

  const requirements: MaterialRequirement[] = [];
  let minProducible = Infinity;
  let bottleneck: string | null = null;

  for (const bom of bomItems) {
    const required = bom.actualConsumption * requestedQty;

    const inventory = await db.inventoryBatches
      .where('materialName').equals(bom.materialName)
      .and(batch => batch.status === 'normal')
      .toArray();

    const available = inventory.reduce((sum, batch) => sum + batch.availableQty, 0);

    const inTransit = await db.inTransitOrders
      .where('materialName').equals(bom.materialName)
      .and(order => order.status === 'in_transit')
      .toArray();

    const inTransitQty = inTransit.reduce((sum, order) => sum + order.orderedQty, 0);

    const totalAvailable = available + inTransitQty;
    const producible = Math.floor(totalAvailable / bom.actualConsumption);

    requirements.push({
      materialName: bom.materialName,
      required,
      available,
      inTransit: inTransitQty,
      gap: Math.max(0, required - totalAvailable)
    });

    if (producible < minProducible) {
      minProducible = producible;
      bottleneck = bom.materialName;
    }
  }

  return {
    canProduce: minProducible === Infinity ? 0 : minProducible,
    bottleneck,
    requirements
  };
}

export async function calculateAllATP(): Promise<ATPResult[]> {
  const forecasts = await db.customerForecasts.toArray();
  const results: ATPResult[] = [];

  for (const forecast of forecasts) {
    const atp = await calculateATP(forecast.productName, forecast.quantity);
    const now = new Date();
    const daysUntil = Math.ceil((forecast.deliveryWindow.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    results.push({
      productName: forecast.productName,
      availableQty: atp.canProduce,
      requiredQty: forecast.quantity,
      gap: Math.max(0, forecast.quantity - atp.canProduce),
      bottleneckMaterial: atp.bottleneck,
      daysUntilDelivery: daysUntil
    });
  }

  return results;
}

export async function generatePurchaseSuggestions(): Promise<PurchaseSuggestion[]> {
  const forecasts = await db.customerForecasts.toArray();
  const suggestions: PurchaseSuggestion[] = [];
  const materialNeeds = new Map<string, { total: number; urgentDate: Date }>();

  for (const forecast of forecasts) {
    const atp = await calculateATP(forecast.productName, forecast.quantity);

    for (const req of atp.requirements) {
      if (req.gap > 0) {
        const existing = materialNeeds.get(req.materialName);
        if (!existing || forecast.deliveryWindow < existing.urgentDate) {
          materialNeeds.set(req.materialName, {
            total: (existing?.total || 0) + req.gap,
            urgentDate: forecast.deliveryWindow
          });
        } else {
          materialNeeds.set(req.materialName, {
            total: existing.total + req.gap,
            urgentDate: existing.urgentDate
          });
        }
      }
    }
  }

  for (const [materialName, need] of materialNeeds) {
    const supplier = await db.suppliers
      .where('materialName').equals(materialName)
      .and(s => s.supplierType === 'regular')
      .first();

    if (supplier) {
      const orderQty = Math.ceil(need.total / (1 - supplier.lossRate));
      const material = await db.materials.where('name').equals(materialName).first();

      if (material) {
        const orderQtyInPurchaseUnit = Math.ceil(orderQty / material.conversionFactor);
        const adjustedQty = Math.max(orderQtyInPurchaseUnit, supplier.moq);

        const latestOrderDate = new Date(need.urgentDate.getTime() - supplier.leadTime * 24 * 60 * 60 * 1000);

        suggestions.push({
          materialName,
          requiredQty: need.total,
          orderQty: adjustedQty,
          supplierName: supplier.supplierName,
          latestOrderDate,
          reason: `客户交期 ${need.urgentDate.toLocaleDateString()}`
        });
      }
    }
  }

  return suggestions;
}

export async function checkExpiryWarnings(): Promise<Array<{
  type: 'inventory' | 'wip';
  materialName: string;
  batchNo: string;
  expiryTime: Date;
  daysRemaining: number;
  availableQty: number;
}>> {
  const warnings = [];
  const now = new Date();

  const batches = await db.inventoryBatches
    .where('status').equals('normal')
    .toArray();

  for (const batch of batches) {
    const daysRemaining = Math.ceil((batch.expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 2 && batch.availableQty > 0) {
      warnings.push({
        type: 'inventory' as const,
        materialName: batch.materialName,
        batchNo: batch.batchNo,
        expiryTime: batch.expiryTime,
        daysRemaining,
        availableQty: batch.availableQty
      });
    }
  }

  return warnings;
}

import Dexie, { Table } from 'dexie';

export interface Material {
  id?: number;
  name: string;
  baseUnit: string;
  purchaseUnit: string;
  conversionFactor: number;
  shelfLife: number;
  openedShelfLife: number;
  safetyStock: number;
  storageCondition: string;
}

export interface Supplier {
  id?: number;
  materialName: string;
  supplierName: string;
  leadTime: number;
  lossRate: number;
  moq: number;
  supplierType: 'regular' | 'emergency';
  onTimeRate: number;
}

export interface BOM {
  id?: number;
  productName: string;
  materialName: string;
  recipeAmount: number;
  processLossRate: number;
  actualConsumption: number;
  isCritical: boolean;
}

export interface InventoryBatch {
  id?: number;
  batchNo: string;
  materialName: string;
  inboundQty: number;
  inboundTime: Date;
  expiryTime: Date;
  allocatedQty: number;
  availableQty: number;
  status: 'normal' | 'expiring' | 'expired';
}

export interface InTransitOrder {
  id?: number;
  orderNo: string;
  materialName: string;
  supplierName: string;
  orderedQty: number;
  expectedArrival: Date;
  orderTime: Date;
  status: 'in_transit' | 'arrived';
}

export interface WIP {
  id?: number;
  wipNo: string;
  productName: string;
  inputMaterials: string;
  waitingMaterials: string;
  latestArrivalTime: Date;
  expiryTime: Date;
  expectedOutput: number;
  status: 'normal' | 'waiting' | 'expiry_warning';
}

export interface CustomerForecast {
  id?: number;
  customerName: string;
  productName: string;
  quantity: number;
  deliveryWindow: Date;
  priority: number;
}

export interface ProductionOrder {
  id?: number;
  orderNo: string;
  productName: string;
  quantity: number;
  startTime: Date;
  expectedCompletion: Date;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface PurchaseOrder {
  id?: number;
  orderNo: string;
  materialName: string;
  supplierName: string;
  quantity: number;
  orderTime: Date;
  expectedArrival: Date;
  status: 'draft' | 'confirmed' | 'in_transit' | 'received';
}

export interface LossRecord {
  id?: number;
  recordNo: string;
  materialName: string;
  lossQty: number;
  lossTime: Date;
  reason: string;
  type: 'inventory' | 'wip';
}

export class SupplyChainDB extends Dexie {
  materials!: Table<Material>;
  suppliers!: Table<Supplier>;
  bom!: Table<BOM>;
  inventoryBatches!: Table<InventoryBatch>;
  inTransitOrders!: Table<InTransitOrder>;
  wip!: Table<WIP>;
  customerForecasts!: Table<CustomerForecast>;
  productionOrders!: Table<ProductionOrder>;
  purchaseOrders!: Table<PurchaseOrder>;
  lossRecords!: Table<LossRecord>;

  constructor() {
    super('SupplyChainDB');
    this.version(1).stores({
      materials: '++id, name',
      suppliers: '++id, materialName, supplierName',
      bom: '++id, productName, materialName',
      inventoryBatches: '++id, batchNo, materialName, status',
      inTransitOrders: '++id, orderNo, materialName, status',
      wip: '++id, wipNo, productName, status',
      customerForecasts: '++id, customerName, productName',
      productionOrders: '++id, orderNo, productName, status',
      purchaseOrders: '++id, orderNo, materialName, status',
      lossRecords: '++id, recordNo, materialName, type'
    });
  }
}

export const db = new SupplyChainDB();

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  Shop, Device, Alert, Transaction, Beneficiary, 
  Commodity, TxnStatus, DeviceStatus, TelemetryIngestPayload 
} from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// --- IN-MEMORY MOCK DATABASE SEED FOR TAMIL NADU PDS ---
const initialShops: Shop[] = [
  {
    id: 'FPS-KODAMBAKKAM-045',
    name: 'FPS Kodambakkam Outlet 45',
    nameTa: 'நியாயவிலைக் கடை கோடம்பாக்கம் 45',
    address: '12 Station Road, Kodambakkam, Chennai 600024',
    lat: 13.0521,
    lng: 80.2255,
    districtId: 'DIST-CHENNAI',
    talukId: 'TALUK-MAMBALAM',
    keeperName: 'M. Selvaraj',
    keeperPhone: '+91 98401 22341',
    device: {
      id: 'ANNAI-HW-101',
      shopId: 'FPS-KODAMBAKKAM-045',
      firmwareVer: 'v2.4.1-LORA-SP',
      status: 'ONLINE',
      lastSeen: new Date().toISOString(),
      batteryPct: 88,
      solarVoltage: 18.6,
      signalStrength: -68,
      connectivity: 'LORA',
      carouselPos: 0,
      calibrationJson: {
        RICE: { offset: 2, factor: 1.001 },
        WHEAT: { offset: 1, factor: 0.999 },
        DAL: { offset: 0, factor: 1.0 },
        SUGAR: { offset: 1, factor: 1.002 }
      }
    },
    inventory: [
      { commodity: 'RICE', qtyGrams: 8500000, capacityGrams: 10000000, lastRefill: '2026-07-28T09:00:00Z' },
      { commodity: 'WHEAT', qtyGrams: 3200000, capacityGrams: 5000000, lastRefill: '2026-07-28T09:15:00Z' },
      { commodity: 'DAL', qtyGrams: 1100000, capacityGrams: 2000000, lastRefill: '2026-07-25T14:30:00Z' },
      { commodity: 'SUGAR', qtyGrams: 450000, capacityGrams: 2000000, lastRefill: '2026-07-20T11:20:00Z' } // low stock warning
    ]
  },
  {
    id: 'FPS-MYLAPORE-012',
    name: 'FPS Mylapore Central 12',
    nameTa: 'நியாயவிலைக் கடை மயிலாப்பூர் 12',
    address: '88 Luz Church Rd, Mylapore, Chennai 600004',
    lat: 13.0339,
    lng: 80.2683,
    districtId: 'DIST-CHENNAI',
    talukId: 'TALUK-MYLAPORE',
    keeperName: 'S. Ramanathan',
    keeperPhone: '+91 94440 88123',
    device: {
      id: 'ANNAI-HW-102',
      shopId: 'FPS-MYLAPORE-012',
      firmwareVer: 'v2.4.1-LORA-SP',
      status: 'ONLINE',
      lastSeen: new Date().toISOString(),
      batteryPct: 94,
      solarVoltage: 19.1,
      signalStrength: -58,
      connectivity: 'WIFI',
      carouselPos: 1
    },
    inventory: [
      { commodity: 'RICE', qtyGrams: 9200000, capacityGrams: 10000000, lastRefill: '2026-07-29T10:00:00Z' },
      { commodity: 'WHEAT', qtyGrams: 4100000, capacityGrams: 5000000, lastRefill: '2026-07-29T10:20:00Z' },
      { commodity: 'DAL', qtyGrams: 1800000, capacityGrams: 2000000, lastRefill: '2026-07-29T10:40:00Z' },
      { commodity: 'SUGAR', qtyGrams: 1500000, capacityGrams: 2000000, lastRefill: '2026-07-29T11:00:00Z' }
    ]
  },
  {
    id: 'FPS-RSPURAM-088',
    name: 'FPS RS Puram Shop 88',
    nameTa: 'நியாயவிலைக் கடை ஆர்.எஸ் புரம் 88',
    address: '45 DB Road, RS Puram, Coimbatore 641002',
    lat: 11.008,
    lng: 76.9515,
    districtId: 'DIST-COIMBATORE',
    talukId: 'TALUK-COIMBATORE-SOUTH',
    keeperName: 'K. Palanisamy',
    keeperPhone: '+91 98940 33412',
    device: {
      id: 'ANNAI-HW-201',
      shopId: 'FPS-RSPURAM-088',
      firmwareVer: 'v2.4.0-BLE',
      status: 'LOW_BATTERY',
      lastSeen: new Date(Date.now() - 5 * 60000).toISOString(),
      batteryPct: 18,
      solarVoltage: 11.2,
      signalStrength: -82,
      connectivity: 'BLE_MULE',
      carouselPos: 2
    },
    inventory: [
      { commodity: 'RICE', qtyGrams: 4100000, capacityGrams: 10000000, lastRefill: '2026-07-22T08:00:00Z' },
      { commodity: 'WHEAT', qtyGrams: 1900000, capacityGrams: 5000000, lastRefill: '2026-07-22T08:30:00Z' },
      { commodity: 'DAL', qtyGrams: 600000, capacityGrams: 2000000, lastRefill: '2026-07-22T08:45:00Z' },
      { commodity: 'SUGAR', qtyGrams: 800000, capacityGrams: 2000000, lastRefill: '2026-07-22T09:00:00Z' }
    ]
  },
  {
    id: 'FPS-MADURAI-031',
    name: 'FPS Simmakkal Outlet 31',
    nameTa: 'நியாயவிலைக் கடை சிம்மக்கல் 31',
    address: '102 West Tower St, Simmakkal, Madurai 625001',
    lat: 9.9252,
    lng: 78.1198,
    districtId: 'DIST-MADURAI',
    talukId: 'TALUK-MADURAI-NORTH',
    keeperName: 'P. Murugan',
    keeperPhone: '+91 97890 11200',
    device: {
      id: 'ANNAI-HW-301',
      shopId: 'FPS-MADURAI-031',
      firmwareVer: 'v2.4.1-LORA-SP',
      status: 'ONLINE',
      lastSeen: new Date().toISOString(),
      batteryPct: 91,
      solarVoltage: 19.4,
      signalStrength: -62,
      connectivity: 'LORA',
      carouselPos: 0
    },
    inventory: [
      { commodity: 'RICE', qtyGrams: 7800000, capacityGrams: 10000000, lastRefill: '2026-07-27T11:00:00Z' },
      { commodity: 'WHEAT', qtyGrams: 2800000, capacityGrams: 5000000, lastRefill: '2026-07-27T11:30:00Z' },
      { commodity: 'DAL', qtyGrams: 1400000, capacityGrams: 2000000, lastRefill: '2026-07-27T11:45:00Z' },
      { commodity: 'SUGAR', qtyGrams: 1100000, capacityGrams: 2000000, lastRefill: '2026-07-27T12:00:00Z' }
    ]
  },
  {
    id: 'FPS-THANJAVUR-019',
    name: 'FPS Big Temple Road 19',
    nameTa: 'நியாயவிலைக் கடை பெரிய கோவில் சாலை 19',
    address: '22 South Rampart, Thanjavur 613001',
    lat: 10.787,
    lng: 79.1378,
    districtId: 'DIST-THANJAVUR',
    talukId: 'TALUK-THANJAVUR',
    keeperName: 'A. Sundaram',
    keeperPhone: '+91 94431 55902',
    device: {
      id: 'ANNAI-HW-401',
      shopId: 'FPS-THANJAVUR-019',
      firmwareVer: 'v2.4.1-LORA-SP',
      status: 'OFFLINE',
      lastSeen: new Date(Date.now() - 45 * 60000).toISOString(),
      batteryPct: 45,
      solarVoltage: 0.0,
      signalStrength: -95,
      connectivity: 'LORA',
      carouselPos: 3
    },
    inventory: [
      { commodity: 'RICE', qtyGrams: 6400000, capacityGrams: 10000000, lastRefill: '2026-07-26T09:00:00Z' },
      { commodity: 'WHEAT', qtyGrams: 2200000, capacityGrams: 5000000, lastRefill: '2026-07-26T09:20:00Z' },
      { commodity: 'DAL', qtyGrams: 900000, capacityGrams: 2000000, lastRefill: '2026-07-26T09:40:00Z' },
      { commodity: 'SUGAR', qtyGrams: 750000, capacityGrams: 2000000, lastRefill: '2026-07-26T10:00:00Z' }
    ]
  }
];

const initialBeneficiaries: Beneficiary[] = [
  {
    id: 'BEN-001',
    rationCardNo: 'TN-02-8492019',
    familyHeadName: 'M. Kothandaraman',
    familyHeadNameTa: 'எம். கோதண்டராமன்',
    members: 4,
    cardType: 'PHH',
    shopId: 'FPS-KODAMBAKKAM-045',
    phone: '+91 98409 11029',
    entitlements: [
      { commodity: 'RICE', monthlyQuotaGrams: 20000, drawnThisMonthGrams: 10000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'WHEAT', monthlyQuotaGrams: 5000, drawnThisMonthGrams: 2500, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'DAL', monthlyQuotaGrams: 2000, drawnThisMonthGrams: 1000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'SUGAR', monthlyQuotaGrams: 2000, drawnThisMonthGrams: 1000, resetDate: '2026-08-01T00:00:00Z' }
    ]
  },
  {
    id: 'BEN-002',
    rationCardNo: 'TN-02-5109283',
    familyHeadName: 'S. Lakshmi Narayanan',
    familyHeadNameTa: 'எஸ். லக்ஷ்மி நாராயணன்',
    members: 3,
    cardType: 'PHH',
    shopId: 'FPS-KODAMBAKKAM-045',
    phone: '+91 94441 20019',
    entitlements: [
      { commodity: 'RICE', monthlyQuotaGrams: 15000, drawnThisMonthGrams: 15000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'WHEAT', monthlyQuotaGrams: 3000, drawnThisMonthGrams: 1500, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'DAL', monthlyQuotaGrams: 1000, drawnThisMonthGrams: 0, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'SUGAR', monthlyQuotaGrams: 1000, drawnThisMonthGrams: 500, resetDate: '2026-08-01T00:00:00Z' }
    ]
  },
  {
    id: 'BEN-003',
    rationCardNo: 'TN-03-9910234',
    familyHeadName: 'R. Soundaram',
    familyHeadNameTa: 'ஆர். சௌந்தரம்',
    members: 5,
    cardType: 'AAY',
    shopId: 'FPS-MYLAPORE-012',
    phone: '+91 97910 88201',
    entitlements: [
      { commodity: 'RICE', monthlyQuotaGrams: 35000, drawnThisMonthGrams: 20000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'WHEAT', monthlyQuotaGrams: 10000, drawnThisMonthGrams: 5000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'DAL', monthlyQuotaGrams: 2000, drawnThisMonthGrams: 1000, resetDate: '2026-08-01T00:00:00Z' },
      { commodity: 'SUGAR', monthlyQuotaGrams: 2000, drawnThisMonthGrams: 1000, resetDate: '2026-08-01T00:00:00Z' }
    ]
  }
];

const initialTransactions: Transaction[] = [
  {
    id: 'TXN-90812',
    localTxnId: 'LOC-HW101-001',
    deviceId: 'ANNAI-HW-101',
    shopId: 'FPS-KODAMBAKKAM-045',
    shopName: 'FPS Kodambakkam Outlet 45',
    beneficiaryId: 'BEN-001',
    beneficiaryName: 'M. Kothandaraman',
    rationCardNo: 'TN-02-8492019',
    commodity: 'RICE',
    requestedGrams: 5000,
    dispensedGrams: 5002,
    accuracyGrams: 2,
    status: 'SUCCESS',
    syncedAt: new Date(Date.now() - 3600000).toISOString(),
    binWeightStartGrams: 8505000,
    binWeightEndGrams: 8500000,
    durationMs: 4200,
    createdAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'TXN-90811',
    localTxnId: 'LOC-HW101-002',
    deviceId: 'ANNAI-HW-101',
    shopId: 'FPS-KODAMBAKKAM-045',
    shopName: 'FPS Kodambakkam Outlet 45',
    beneficiaryId: 'BEN-001',
    beneficiaryName: 'M. Kothandaraman',
    rationCardNo: 'TN-02-8492019',
    commodity: 'SUGAR',
    requestedGrams: 500,
    dispensedGrams: 501,
    accuracyGrams: 1,
    status: 'SUCCESS',
    syncedAt: new Date(Date.now() - 1800000).toISOString(),
    binWeightStartGrams: 450500,
    binWeightEndGrams: 450000,
    durationMs: 1800,
    createdAt: new Date(Date.now() - 1800000).toISOString()
  }
];

const initialAlerts: Alert[] = [
  {
    id: 'ALT-1001',
    shopId: 'FPS-KODAMBAKKAM-045',
    shopName: 'FPS Kodambakkam Outlet 45',
    type: 'LOW_STOCK',
    severity: 'WARNING',
    messageEn: 'Sugar inventory level below critical threshold (450 kg remaining).',
    messageTa: 'சர்க்கரை இருப்பு எச்சரிக்கை அளவை விடக் குறைவாக உள்ளது (450 கிலோ மீதம்).',
    metadata: { commodity: 'SUGAR', currentGrams: 450000, thresholdGrams: 500000 },
    acknowledgedAt: null,
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'ALT-1002',
    shopId: 'FPS-RSPURAM-088',
    shopName: 'FPS RS Puram Shop 88',
    type: 'LOW_BATTERY',
    severity: 'CRITICAL',
    messageEn: 'Device battery dropped to 18%. Solar array generating low voltage (11.2V).',
    messageTa: 'சாதன பேட்டரி 18% ஆகக் குறைந்தது. சோலார் பேனல் குறைந்த மின்னழுத்தம் தருகிறது.',
    metadata: { batteryPct: 18, solarVoltage: 11.2 },
    acknowledgedAt: null,
    createdAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'ALT-1003',
    shopId: 'FPS-THANJAVUR-019',
    shopName: 'FPS Big Temple Road 19',
    type: 'SYNC_FAILED',
    severity: 'CRITICAL',
    messageEn: 'ANNAI unit heartbeat missed for > 45 mins. LoRa mesh offline.',
    messageTa: 'அண்ணை சாதனத்தின் தொடர்பு 45 நிமிடங்களுக்கு மேலாக துண்டிக்கப்பட்டுள்ளது.',
    metadata: { offlineDurationMins: 45 },
    acknowledgedAt: null,
    createdAt: new Date(Date.now() - 2700000).toISOString()
  }
];

let dbShops = [...initialShops];
let dbBeneficiaries = [...initialBeneficiaries];
let dbTransactions = [...initialTransactions];
let dbAlerts = [...initialAlerts];

// --- REST API ROUTES ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ANNAI Command Center API', timestamp: new Date().toISOString() });
});

// Admin KPI summary
app.get('/api/admin/kpi', (req, res) => {
  const totalShops = dbShops.length;
  const onlineDevices = dbShops.filter(s => s.device.status === 'ONLINE').length;
  const todayTxns = dbTransactions.filter(t => new Date(t.createdAt).toDateString() === new Date().toDateString()).length;
  
  let totalStockGrams = 0;
  dbShops.forEach(s => {
    s.inventory.forEach(inv => {
      totalStockGrams += inv.qtyGrams;
    });
  });

  const criticalAlertsCount = dbAlerts.filter(a => !a.acknowledgedAt && a.severity === 'CRITICAL').length;
  const solarRatioPct = Math.round((dbShops.filter(s => s.device.solarVoltage > 12).length / totalShops) * 100);

  res.json({
    totalShops,
    onlineDevices,
    todayTxns: todayTxns || dbTransactions.length,
    totalStockKg: Math.round(totalStockGrams / 1000),
    criticalAlertsCount,
    solarRatioPct,
    avgAccuracyGrams: 1.2
  });
});

// Get all FPS shops (with search/filter)
app.get('/api/admin/shops', (req, res) => {
  const { district, status, search } = req.query;
  let filtered = [...dbShops];

  if (district && typeof district === 'string' && district !== 'ALL') {
    filtered = filtered.filter(s => s.districtId === district);
  }
  if (status && typeof status === 'string' && status !== 'ALL') {
    filtered = filtered.filter(s => s.device.status === status);
  }
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(q) || 
      s.nameTa.toLowerCase().includes(q) || 
      s.id.toLowerCase().includes(q) ||
      s.keeperName.toLowerCase().includes(q)
    );
  }

  res.json(filtered);
});

// Admin Alerts
app.get('/api/admin/alerts', (req, res) => {
  res.json(dbAlerts);
});

app.post('/api/admin/alerts/ack', (req, res) => {
  const { alertIds } = req.body;
  if (Array.isArray(alertIds)) {
    dbAlerts = dbAlerts.map(a => alertIds.includes(a.id) ? { ...a, acknowledgedAt: new Date().toISOString() } : a);
  }
  res.json({ success: true, updatedAlerts: dbAlerts });
});

// Shopkeeper Dashboard API
app.get('/api/shop/dashboard/:shopId', (req, res) => {
  const shopId = req.params.shopId;
  const shop = dbShops.find(s => s.id === shopId) || dbShops[0];
  const txns = dbTransactions.filter(t => t.shopId === shop.id);
  const alerts = dbAlerts.filter(a => a.shopId === shop.id && !a.acknowledgedAt);

  res.json({
    shop,
    device: shop.device,
    inventory: shop.inventory,
    alerts,
    recentTxns: txns.slice(0, 10)
  });
});

// Beneficiary Search API
app.get('/api/shop/beneficiaries', (req, res) => {
  const { q, shopId } = req.query;
  let list = [...dbBeneficiaries];

  if (shopId && typeof shopId === 'string') {
    list = list.filter(b => b.shopId === shopId);
  }

  if (q && typeof q === 'string') {
    const query = q.trim().toLowerCase();
    list = list.filter(b => 
      b.rationCardNo.toLowerCase().includes(query) ||
      b.familyHeadName.toLowerCase().includes(query) ||
      b.phone.includes(query)
    );
  }

  res.json(list);
});

// Single Beneficiary lookup by card number
app.get('/api/beneficiary/lookup/:cardNo', (req, res) => {
  const cardNo = req.params.cardNo;
  const ben = dbBeneficiaries.find(b => b.rationCardNo.toLowerCase() === cardNo.toLowerCase());
  
  if (!ben) {
    return res.status(404).json({ error: 'Ration card not found in TNPDS database.' });
  }

  const shop = dbShops.find(s => s.id === ben.shopId);
  const txns = dbTransactions.filter(t => t.beneficiaryId === ben.id);

  res.json({
    beneficiary: ben,
    assignedShop: shop,
    recentTxns: txns
  });
});

// Initiate Dispense Action (Server Action / API Endpoint)
app.post('/api/shop/dispense/initiate', (req, res) => {
  const { shopId, beneficiaryId, commodity, requestedGrams } = req.body;

  const shop = dbShops.find(s => s.id === shopId) || dbShops[0];
  const beneficiary = dbBeneficiaries.find(b => b.id === beneficiaryId || b.rationCardNo === beneficiaryId);

  if (!beneficiary) {
    return res.status(400).json({ error: 'Beneficiary card not recognized.' });
  }

  // Check entitlement
  const ent = beneficiary.entitlements.find(e => e.commodity === commodity);
  if (!ent) {
    return res.status(400).json({ error: 'No active entitlement quota for selected commodity.' });
  }

  const avail = ent.monthlyQuotaGrams - ent.drawnThisMonthGrams;
  if (requestedGrams > avail) {
    return res.status(400).json({ error: `Requested quantity (${requestedGrams}g) exceeds available monthly balance (${avail}g).` });
  }

  // Deduct inventory
  const invItem = shop.inventory.find(i => i.commodity === commodity);
  if (invItem) {
    invItem.qtyGrams = Math.max(0, invItem.qtyGrams - requestedGrams);
  }

  // Update entitlement
  ent.drawnThisMonthGrams += requestedGrams;

  // Create Transaction
  const actualDispensed = requestedGrams + (Math.random() > 0.5 ? 1 : 2); // load cell precision
  const accuracyGrams = actualDispensed - requestedGrams;

  const newTxn: Transaction = {
    id: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
    localTxnId: `LOC-${shop.device.id}-${Date.now().toString().slice(-4)}`,
    deviceId: shop.device.id,
    shopId: shop.id,
    shopName: shop.name,
    beneficiaryId: beneficiary.id,
    beneficiaryName: beneficiary.familyHeadName,
    rationCardNo: beneficiary.rationCardNo,
    commodity,
    requestedGrams,
    dispensedGrams: actualDispensed,
    accuracyGrams,
    status: 'SUCCESS',
    syncedAt: new Date().toISOString(),
    binWeightStartGrams: (invItem?.qtyGrams || 0) + requestedGrams,
    binWeightEndGrams: invItem?.qtyGrams || 0,
    durationMs: Math.round(1500 + (requestedGrams / 500) * 1000),
    createdAt: new Date().toISOString()
  };

  dbTransactions.unshift(newTxn);

  res.json({
    success: true,
    txn: newTxn,
    updatedEntitlements: beneficiary.entitlements,
    updatedInventory: shop.inventory
  });
});

// Refill Inventory Confirmation
app.post('/api/shop/refill/confirm', (req, res) => {
  const { shopId, commodity, gramsAdded } = req.body;
  const shop = dbShops.find(s => s.id === shopId) || dbShops[0];
  
  const item = shop.inventory.find(i => i.commodity === commodity);
  if (item) {
    item.qtyGrams = Math.min(item.capacityGrams, item.qtyGrams + gramsAdded);
    item.lastRefill = new Date().toISOString();
  }

  // Create Info Alert
  const newAlert: Alert = {
    id: `ALT-${Math.floor(10000 + Math.random() * 90000)}`,
    shopId: shop.id,
    shopName: shop.name,
    type: 'REFILL_DONE',
    severity: 'INFO',
    messageEn: `Refilled ${gramsAdded / 1000} kg of ${commodity} into hopper bin.`,
    messageTa: `${commodity} தொட்டியில் ${gramsAdded / 1000} கிலோ தானியம் வெற்றிகரமாக நிரப்பப்பட்டது.`,
    acknowledgedAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };
  dbAlerts.unshift(newAlert);

  res.json({ success: true, updatedInventory: shop.inventory });
});

// Offline Sync API (Batch sync from IndexedDB)
app.post('/api/ingest/transactions', (req, res) => {
  const { txns } = req.body;
  if (!Array.isArray(txns) || txns.length === 0) {
    return res.json({ success: true, processedCount: 0 });
  }

  let processedCount = 0;

  txns.forEach((txnPayload: any) => {
    // Idempotent upsert by localTxnId
    const exists = dbTransactions.some(t => t.localTxnId === txnPayload.localTxnId);
    if (!exists) {
      const shop = dbShops.find(s => s.id === txnPayload.shopId) || dbShops[0];
      const beneficiary = dbBeneficiaries.find(b => b.id === txnPayload.beneficiaryId || b.rationCardNo === txnPayload.beneficiaryId);

      const newTxn: Transaction = {
        id: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
        localTxnId: txnPayload.localTxnId || `LOC-SYNC-${Date.now()}`,
        deviceId: txnPayload.deviceId || shop.device.id,
        shopId: shop.id,
        shopName: shop.name,
        beneficiaryId: beneficiary?.id || 'BEN-OFFLINE',
        beneficiaryName: beneficiary?.familyHeadName || 'Offline Verified Citizen',
        rationCardNo: beneficiary?.rationCardNo || 'TN-OFFLINE-CARD',
        commodity: txnPayload.commodity,
        requestedGrams: txnPayload.requestedGrams,
        dispensedGrams: txnPayload.dispensedGrams,
        accuracyGrams: txnPayload.accuracyGrams || 1,
        status: txnPayload.status || 'SUCCESS',
        syncedAt: new Date().toISOString(),
        binWeightStartGrams: txnPayload.binWeightStartGrams || 5000,
        binWeightEndGrams: txnPayload.binWeightEndGrams || 4500,
        durationMs: txnPayload.durationMs || 2500,
        createdAt: txnPayload.createdAt || new Date().toISOString()
      };

      dbTransactions.unshift(newTxn);

      // Deduct inventory & entitlement if available
      if (shop) {
        const inv = shop.inventory.find(i => i.commodity === txnPayload.commodity);
        if (inv) inv.qtyGrams = Math.max(0, inv.qtyGrams - txnPayload.requestedGrams);
      }
      if (beneficiary) {
        const ent = beneficiary.entitlements.find(e => e.commodity === txnPayload.commodity);
        if (ent) ent.drawnThisMonthGrams += txnPayload.requestedGrams;
      }

      processedCount++;
    }
  });

  res.json({ success: true, processedCount, totalTxns: dbTransactions.length });
});

// Hardware telemetry ingest endpoint
app.post('/api/ingest/telemetry', (req, res) => {
  const payload: TelemetryIngestPayload = req.body;
  const shop = dbShops.find(s => s.device.id === payload.deviceId || s.id === payload.deviceId);

  if (shop) {
    shop.device.batteryPct = payload.batteryPct;
    shop.device.solarVoltage = payload.solarVoltage;
    shop.device.status = payload.status;
    shop.device.connectivity = payload.connectivity;
    shop.device.signalStrength = payload.rssi;
    shop.device.carouselPos = payload.carouselPos;
    shop.device.lastSeen = new Date().toISOString();
  }

  res.json({ success: true, status: 'Telemetry recorded' });
});

// Hardware simulator event trigger endpoint
app.post('/api/sim/trigger-event', (req, res) => {
  const { shopId, eventType } = req.body;
  const shop = dbShops.find(s => s.id === shopId) || dbShops[0];

  if (eventType === 'LOW_BATTERY') {
    shop.device.batteryPct = 12;
    shop.device.solarVoltage = 9.8;
    shop.device.status = 'LOW_BATTERY';
    dbAlerts.unshift({
      id: `ALT-${Math.floor(10000 + Math.random() * 90000)}`,
      shopId: shop.id,
      shopName: shop.name,
      type: 'LOW_BATTERY',
      severity: 'CRITICAL',
      messageEn: `[Simulated] ${shop.name} battery dropped to 12%. Solar voltage critical.`,
      messageTa: `[மாதிரி] ${shop.nameTa} பேட்டரி 12% ஆக குறைந்தது. சோலார் மின்சாரம் குறைவு.`,
      acknowledgedAt: null,
      createdAt: new Date().toISOString()
    });
  } else if (eventType === 'TOGGLE_NETWORK') {
    const modes: ('WIFI' | 'LORA' | 'BLE_MULE')[] = ['WIFI', 'LORA', 'BLE_MULE'];
    const currentIdx = modes.indexOf(shop.device.connectivity);
    shop.device.connectivity = modes[(currentIdx + 1) % modes.length];
  } else if (eventType === 'RESET') {
    shop.device.batteryPct = 95;
    shop.device.solarVoltage = 18.8;
    shop.device.status = 'ONLINE';
    shop.device.connectivity = 'LORA';
  }

  res.json({ success: true, shop });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ANNAI Command Center server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

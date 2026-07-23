import express from 'express';
import { db } from '../db';
import { LogisticsProvider } from '../services/logisticsService';

const router = express.Router();

// --- Products ---
router.get('/products', (req, res) => {
  res.json(db.getProducts());
});

router.get('/products/:id', (req, res) => {
  const product = db.getProductById(req.params.id);
  if (product) res.json(product);
  else res.status(404).json({ error: 'Not found' });
});

// --- Orders ---
router.post('/orders', (req, res) => {
  const order = db.createOrder(req.body);
  const io = req.app.get('io');
  // Broadcast new order to admin
  io.emit('admin_new_order', order);
  res.status(201).json(order);
});

router.get('/orders', (req, res) => {
  res.json(db.getOrders());
});

router.get('/orders/:id', (req, res) => {
  const order = db.getOrderById(req.params.id);
  const shipment = db.getShipmentByOrderId(req.params.id);
  if (order) res.json({ ...order, shipment });
  else res.status(404).json({ error: 'Not found' });
});

// Update order status (Admin)
router.patch('/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const order = db.updateOrderStatus(req.params.id, status);
  if (order) {
    const io = req.app.get('io');
    // Notify customer in real-time
    io.to(order.id).emit('order_status_updated', order);
    res.json(order);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

// --- Logistics / Shipments ---
// Admin generates shipment
router.post('/orders/:id/shipment', async (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  // Call mock logistics API
  const shipmentData = await LogisticsProvider.createShipment(order);
  
  // Save in DB
  const shipment = db.createShipment({
    order_id: order.id,
    ...shipmentData
  });

  // Automatically update order status to 'Shipped' when generating shipment
  const updatedOrder = db.updateOrderStatus(order.id, 'Shipped');

  const io = req.app.get('io');
  // Notify customer
  io.to(order.id).emit('order_status_updated', updatedOrder);
  io.to(order.id).emit('shipment_created', shipment);

  res.status(201).json({ order: updatedOrder, shipment });
});

// Webhook simulation to step the shipment forward
router.post('/webhook/simulate-shipment/:shipmentId', (req, res) => {
  const shipment = db.getShipmentByOrderId(req.params.shipmentId) || (db as any).shipments?.find((s:any) => s.id === req.params.shipmentId);
  if (!shipment) return res.status(404).json({ error: 'Shipment not found' });

  const nextStatus = LogisticsProvider.getNextStatus(shipment.status);
  if (!nextStatus) return res.json({ message: 'Already delivered or invalid status' });

  const historyEvent = {
    status: nextStatus,
    timestamp: new Date().toISOString(),
    location: 'Logistics Facility',
    description: `Shipment updated to ${nextStatus}`
  };

  const updatedShipment = db.updateShipmentHistory(shipment.id, historyEvent, nextStatus);

  const io = req.app.get('io');
  // Notify customer about live tracking update
  io.to(shipment.order_id).emit('shipment_update', updatedShipment);
  
  res.json(updatedShipment);
});

export default router;

// Mock DB since we don't have Supabase credentials yet
import { randomUUID } from 'crypto';

export const products = [
  {
    id: '1',
    name: 'Premium Pearl Millet (Bajra)',
    description: 'High-quality, organic pearl millet harvested fresh from the fields of Rajasthan. Rich in iron and fiber.',
    price: 25.50,
    stock: 100,
    category: 'Pearl Millet',
    harvest_date: '2026-06-15',
    farmer_info: { name: 'Suresh Kumar', location: 'Rajasthan', story: 'Farming with traditional organic methods for 20 years.' },
    nutrition_facts: { calories: 378, protein: '11g', fiber: '8.5g', iron: '8mg' },
    images: ['https://images.unsplash.com/photo-1586201375761-83865001e8ac?q=80&w=1000&auto=format&fit=crop'],
    is_organic: true,
  },
  {
    id: '2',
    name: 'Organic Foxtail Millet (Kangni)',
    description: 'Nutrient-dense foxtail millet, perfect for a healthy breakfast porridge or rice substitute.',
    price: 30.00,
    stock: 50,
    category: 'Foxtail Millet',
    harvest_date: '2026-05-20',
    farmer_info: { name: 'Lakshmi Narayana', location: 'Andhra Pradesh', story: 'Cultivating ancient grains to promote sustainable agriculture.' },
    nutrition_facts: { calories: 331, protein: '12.3g', fiber: '8g', calcium: '31mg' },
    images: ['https://images.unsplash.com/photo-1627844642677-9b2f6711a686?q=80&w=1000&auto=format&fit=crop'],
    is_organic: true,
  }
];

export let orders: any[] = [];
export let shipments: any[] = [];

export const db = {
  getProducts: () => products,
  getProductById: (id: string) => products.find(p => p.id === id),
  createOrder: (orderData: any) => {
    const newOrder = {
      id: randomUUID(),
      ...orderData,
      status: 'Pending',
      payment_status: 'Paid', // Assuming mocked payment success
      created_at: new Date().toISOString()
    };
    orders.push(newOrder);
    return newOrder;
  },
  getOrders: () => orders,
  getOrderById: (id: string) => orders.find(o => o.id === id),
  updateOrderStatus: (id: string, status: string) => {
    const order = orders.find(o => o.id === id);
    if (order) {
      order.status = status;
      return order;
    }
    return null;
  },
  createShipment: (shipmentData: any) => {
    const newShipment = {
      id: randomUUID(),
      ...shipmentData,
      created_at: new Date().toISOString(),
    };
    shipments.push(newShipment);
    return newShipment;
  },
  getShipmentByOrderId: (orderId: string) => shipments.find(s => s.order_id === orderId),
  updateShipmentHistory: (shipmentId: string, historyEvent: any, newStatus: string) => {
    const shipment = shipments.find(s => s.id === shipmentId);
    if (shipment) {
      shipment.history.push(historyEvent);
      shipment.status = newStatus;
      return shipment;
    }
    return null;
  }
};

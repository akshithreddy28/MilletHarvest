import { randomBytes } from 'crypto';

export class LogisticsProvider {
  /**
   * Simulates calling Shiprocket/Ekart API to create a shipment
   */
  static async createShipment(order: any) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const awb_number = 'AWB' + randomBytes(4).toString('hex').toUpperCase();
    const tracking_id = 'TRK' + randomBytes(6).toString('hex').toUpperCase();
    
    // Estimated delivery 3 days from now
    const estDelivery = new Date();
    estDelivery.setDate(estDelivery.getDate() + 3);

    return {
      awb_number,
      tracking_id,
      courier_partner: 'Mock Ekart Logistics',
      tracking_url: `https://mocklogistics.com/track/${tracking_id}`,
      estimated_delivery: estDelivery.toISOString(),
      status: 'Shipment Created',
      history: [
        {
          status: 'Shipment Created',
          timestamp: new Date().toISOString(),
          location: 'Seller Facility',
          description: 'Shipping label has been generated and ready for pickup.'
        }
      ]
    };
  }

  static getNextStatus(currentStatus: string) {
    const flow = [
      'Shipment Created',
      'Picked Up',
      'In Transit - Hub 1',
      'Reached Destination Hub',
      'Out for Delivery',
      'Delivered'
    ];
    const idx = flow.indexOf(currentStatus);
    if (idx >= 0 && idx < flow.length - 1) {
      return flow[idx + 1];
    }
    return null;
  }
}

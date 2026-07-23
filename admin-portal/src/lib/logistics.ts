/**
 * Mock Logistics Integration Service (Shiprocket / Ekart)
 * For the purpose of the intern assignment, this simulates an API call 
 * to a logistics partner to generate an Airway Bill (AWB) number and tracking URL.
 */

export const generateAWB = async (provider: 'shiprocket' | 'ekart') => {
  // Simulate network delay to third party API
  await new Promise(resolve => setTimeout(resolve, 800));

  const prefix = provider === 'shiprocket' ? 'SR' : 'EK';
  const randomNum = Math.floor(100000000 + Math.random() * 900000000); // 9 digit number
  
  return {
    awb_number: `${prefix}${randomNum}`,
    tracking_id: `TRK-${Date.now().toString().slice(-6)}`,
    status: 'Packed',
    courier_name: provider === 'shiprocket' ? 'Shiprocket Priority' : 'Ekart Logistics',
  };
};

export const getInitialTimeline = () => {
  return [
    { status: 'Order Placed', timestamp: new Date().toISOString(), completed: true },
    { status: 'Packed', timestamp: new Date().toISOString(), completed: true },
    { status: 'Shipped', timestamp: null, completed: false },
    { status: 'Out for Delivery', timestamp: null, completed: false },
    { status: 'Delivered', timestamp: null, completed: false }
  ];
};

export const progressTimeline = (currentTimeline: any[], nextStatus: string) => {
  return currentTimeline.map(step => {
    if (step.status === nextStatus) {
      return { ...step, timestamp: new Date().toISOString(), completed: true };
    }
    return step;
  });
};

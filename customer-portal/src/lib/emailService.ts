/**
 * Mock Email Service (SendGrid / Resend)
 * Simulates sending an automated email receipt to the customer.
 */

export const sendOrderReceiptEmail = async (customerEmail: string, orderDetails: any) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('=============================================');
  console.log(`✉️ MOCK EMAIL SENT TO: ${customerEmail}`);
  console.log('=============================================');
  console.log(`Subject: Order Confirmation #${orderDetails.id.slice(0, 8)}`);
  console.log(`Body: `);
  console.log(`Hi ${orderDetails.name},`);
  console.log(`Thank you for your order! We are getting it ready to be shipped.`);
  console.log(`Total: ₹${orderDetails.total}`);
  console.log(`We will notify you once it ships.`);
  console.log('=============================================');
  
  return true;
};

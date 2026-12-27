/** Brand copy and store settings. Edit here; every page reads from this file. */
export const site = {
  name: 'OBR8',
  slogan: 'Build to rise',
  description: 'OBR8 makes everyday clothing with a heavy hand and a clean line. Build to rise.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  /** Show "Only X left in [size]" at or below this quantity. */
  lowStockThreshold: 10,
  returnWindowDays: 30,
};

export const shippingCopy = [
  'Shipping options, costs and delivery estimates for your address are shown at checkout before you pay.',
  `Unworn items with tags attached can be returned within ${site.returnWindowDays} days of delivery. Contact us with your order number to start a return.`,
];

export const defaultCare = 'Follow the care label sewn inside the garment.';

export const faq = [
  {
    id: 'shipping',
    title: 'Shipping',
    items: [
      { q: 'How much does shipping cost?', a: 'It depends on your address and the speed you choose. Checkout shows every option and its price before you pay.' },
      { q: 'How long will my order take?', a: 'Checkout shows a delivery estimate for each shipping option. You get an email with tracking as soon as your order leaves us.' },
      { q: 'Can I change my address after ordering?', a: 'Contact us right away with your order number. We can change the address until the order ships.' },
    ],
  },
  {
    id: 'returns',
    title: 'Returns',
    items: [
      { q: 'What is the return window?', a: `${site.returnWindowDays} days from delivery. Items must be unworn, unwashed and have their tags attached.` },
      { q: 'How do I start a return?', a: 'Send us your order number and the items you want to return through the contact page. We reply with instructions.' },
      { q: 'When do I get my refund?', a: 'We refund your original payment method once we have received and checked the return. Your bank may need a few more days to show it.' },
    ],
  },
  {
    id: 'sizing',
    title: 'Sizing',
    items: [
      { q: 'How do I find my size?', a: 'Open the size chart next to the size selector on any product page. It lists garment measurements for each size.' },
      { q: 'What does "Runs small" mean?', a: 'Each product shows how it fits against your usual size. If it runs small, go up one size. If it runs large, go down one.' },
      { q: 'My size is sold out. What now?', a: 'Select the size and leave your email. We send you one email when it is back.' },
    ],
  },
  {
    id: 'tracking',
    title: 'Order tracking',
    items: [
      { q: 'Where is my order?', a: 'Use the tracking link in your shipping confirmation email. It opens the live status of your order.' },
      { q: 'I did not get a confirmation email.', a: 'Check your spam folder first. If it is not there, contact us with the name and email you used at checkout.' },
    ],
  },
];

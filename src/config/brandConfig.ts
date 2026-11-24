/**
 * Central brand configuration.
 * Every value below is a PLACEHOLDER brand identity for demonstration purposes.
 * Replace with the real company details before going live.
 */
export const brandConfig = {
  isPlaceholder: true,
  company: 'NOVA Mobility',
  model: 'NOVA E3',
  tagline: 'Engineered for tomorrow. Built for every journey.',
  colors: {
    bg: '#080B10',
    bg2: '#10151D',
    graphite: '#1C2430',
    green: '#00E890',
    blue: '#00BFFF',
    text: '#F5F7FA',
    text2: '#A0A8B5',
  },
  contact: {
    phone: '+91 00000 00000',
    email: 'hello@example.com',
    address: 'Placeholder address — update in src/config/brandConfig.ts',
    hours: 'Mon–Sat, 9:00–18:00',
    whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '910000000000',
  },
  social: [
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'YouTube', href: '#' },
  ],
  brochureUrl: '/brochures/nova-e3-brochure-placeholder.pdf',
  nav: [
    { label: 'Home', target: 'hero' },
    { label: 'Technology', target: 'technology' },
    { label: 'Passenger Experience', target: 'pickup' },
    { label: 'Affordable Rides', target: 'fare' },
    { label: 'Driver Benefits', target: 'earnings' },
    { label: 'Customize', target: 'customize' },
    { label: 'Savings', target: 'savings' },
    { label: 'Dealers', target: 'dealers' },
  ],
} as const

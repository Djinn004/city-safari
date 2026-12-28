import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const destinations = [
  // 01. CITY TOURS & DISCOVERY
  {
    slug: 'nairobi-cbd-cultural-walk',
    name: 'Nairobi CBD Historical & Cultural Walk',
    city: 'Nairobi',
    region: 'Nairobi CBD',
    category: 'City Tours & Discovery',
    featured: true,
    priceFrom: 1200,
    latitude: -1.286389,
    longitude: 36.817223,
    imageUrl: 'https://images.unsplash.com/photo-1618828665343-852c05ab03f4?q=80&w=1200&auto=format&fit=crop',
    description: 'Discover the real heartbeat of Nairobi on foot. Walk through colonial landmarks, bustling markets, the KICC rooftop, and hidden alleys with a local guide who knows the city inside out.',
    highlights: ['Guided walking tour', 'KICC rooftop view', 'City Market & Maasai Market', 'Local street snacks'],
    itinerary: [
      '08:30 AM — Meet at Kencom / Jeevanjee Gardens',
      '09:00 AM — Parliament Buildings & historical walk',
      '10:30 AM — KICC rooftop panoramic views',
      '12:00 PM — City Market & local lunch stop'
    ],
    transportGuide: 'Accessible from any CBD matatu route (Kencom, Railways, Odeon). Meet-up point is a 5-minute walk from Kencom bus stop.'
  },
  {
    slug: 'nairobi-street-food-tour',
    name: 'Nairobi Street Food & Market Discovery',
    city: 'Nairobi',
    region: 'Nairobi CBD',
    category: 'City Tours & Discovery',
    featured: true,
    priceFrom: 1800,
    latitude: -1.2841,
    longitude: 36.8219,
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop',
    description: 'Taste your way through Nairobi’s vibrant food scene. From smokies and samosas to nyama choma and fresh juices — an affordable, fun bonding experience for food lovers.',
    highlights: ['5+ food tastings', 'Local guide', 'Market walk', 'Vegetarian options'],
    itinerary: [
      '11:00 AM — Start at City Market',
      '11:45 AM — Street food tasting trail',
      '01:00 PM — Nyama choma / local grill stop',
      '02:30 PM — Sweet treats & wrap-up'
    ],
    transportGuide: 'Located in the CBD; walkable from Kencom, Odeon, or Ambassador bus stages.'
  },
  {
    slug: 'giraffe-centre-karen',
    name: 'Giraffe Centre & Karen Discovery',
    city: 'Nairobi',
    region: 'Karen',
    category: 'City Tours & Discovery',
    featured: false,
    priceFrom: 2200,
    latitude: -1.3761,
    longitude: 36.7342,
    imageUrl: 'https://images.unsplash.com/photo-1519066629447-267fffa62d4b?q=80&w=1200&auto=format&fit=crop',
    description: 'Get up close with endangered Rothschild giraffes and explore the leafy suburb of Karen. Perfect for families, couples, and school groups.',
    highlights: ['Feed giraffes', 'Conservation talk', 'Nature walk', 'Great photo spots'],
    itinerary: [
      '09:00 AM — Pick-up / meet at Giraffe Centre gate',
      '09:30 AM — Giraffe feeding & conservation session',
      '11:00 AM — Nature trail & viewpoint',
      '12:30 PM — Optional Karen Blixen / local café stop'
    ],
    transportGuide: 'Take Matatu Route 24 from CBD to Karen, alight at Karen Shopping Centre, then boda-boda to Giraffe Centre.'
  },
  {
    slug: 'oloolua-nature-trail-karen',
    name: 'Oloolua Nature Trail & Mau Mau Caves',
    city: 'Nairobi',
    region: 'Karen',
    category: 'City Tours & Discovery',
    featured: false,
    priceFrom: 1000,
    latitude: -1.35197,
    longitude: 36.71251,
    imageUrl: 'https://images.unsplash.com/photo-1605649487212-4d4b01f2f2d2?q=80&w=1200&auto=format&fit=crop',
    description: 'A quiet, affordable forest escape in Karen featuring a 5km trail, a small waterfall, river views, and historic Mau Mau caves.',
    highlights: ['5km forest trail', 'Waterfall', 'Mau Mau caves', 'Birdwatching'],
    itinerary: [
      '09:00 AM — Arrival & briefing at gate',
      '09:30 AM — Guided forest walk & caves',
      '11:30 AM — Waterfall & photography stop',
      '01:00 PM — Picnic / return'
    ],
    transportGuide: 'Route 24 from CBD to Karen; alight at Karen Shopping Centre and take a boda-boda to Oloolua gate.'
  },

  // 02. TRAVEL & GETAWAY EXPERIENCES
  {
    slug: 'ngong-hills-day-hike',
    name: 'Ngong Hills Day Hike & Rift Valley Views',
    city: 'Nairobi',
    region: 'Ngong',
    category: 'Travel & Getaway Experiences',
    featured: true,
    priceFrom: 1500,
    latitude: -1.4,
    longitude: 36.63333,
    imageUrl: 'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=1200&auto=format&fit=crop',
    description: 'The classic weekend hike just outside Nairobi. Conquer rolling green ridges, breathe fresh highland air, and enjoy sweeping Rift Valley views with a fun group or solo.',
    highlights: ['Guided hike', 'Rift Valley views', 'Picnic stop', 'Photo spots'],
    itinerary: [
      '06:30 AM — Depart Nairobi Railway / pick-up',
      '08:00 AM — Start hike at Ngong Gate',
      '10:30 AM — Ridge summit & photos',
      '12:30 PM — Descend & lunch stop / return'
    ],
    transportGuide: 'Matatu Route 111 from Railway Station to Ngong Town (KSh 100), then boda-boda to main gate (approx. KSh 200).'
  },
  {
    slug: 'paradise-lost-kiambu',
    name: 'Paradise Lost Kiambu Adventure',
    city: 'Nairobi',
    region: 'Kiambu',
    category: 'Travel & Getaway Experiences',
    featured: true,
    priceFrom: 1600,
    latitude: -1.191405,
    longitude: 36.821280,
    imageUrl: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=1200&auto=format&fit=crop',
    description: 'A lush coffee-farm escape with Stone Age caves, a waterfall, boat rides, and zip-lining. Great value for friends, couples, and team outings.',
    highlights: ['Zip-lining', 'Boat ride', 'Caves & waterfall', 'Picnic grounds'],
    itinerary: [
      '08:30 AM — Depart CBD (Odeon / Tea Room)',
      '09:30 AM — Arrival & orientation',
      '10:00 AM — Caves, waterfall & boat ride',
      '12:00 PM — Zip-lining / team games',
      '02:00 PM — Lunch & return'
    ],
    transportGuide: 'Matatu from Odeon/Tea Room to Kiambu, alight at Paradise Lost junction, short boda-boda to gate.'
  },
  {
    slug: 'karura-forest-cycling',
    name: 'Karura Forest Cycling & Waterfall Trail',
    city: 'Nairobi',
    region: 'Kilimani',
    category: 'Travel & Getaway Experiences',
    featured: false,
    priceFrom: 1100,
    latitude: -1.2333,
    longitude: 36.8333,
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200&auto=format&fit=crop',
    description: 'An affordable urban forest getaway. Cycle or walk through shaded trails, visit Mau Mau caves and waterfalls, and relax at the riverside café.',
    highlights: ['Bike rental option', 'Waterfall', 'Cave trail', 'Riverside café'],
    itinerary: [
      '08:00 AM — Gate entry & bike pickup',
      '08:30 AM — Cycling trail through forest',
      '10:00 AM — Waterfall & cave stop',
      '11:30 AM — Café break & exit'
    ],
    transportGuide: 'Matatu 23/102 from CBD towards Limuru, alight at KSMS, boda-boda to Karura main gate.'
  },
  {
    slug: 'tigoni-tea-horse-trail',
    name: 'Tigoni Tea Country & Horse Trail',
    city: 'Nairobi',
    region: 'Limuru',
    category: 'Travel & Getaway Experiences',
    featured: false,
    priceFrom: 2800,
    latitude: -1.1326,
    longitude: 36.6803,
    imageUrl: 'https://images.unsplash.com/photo-1580741065253-9b4e3c5a2b9d?q=80&w=1200&auto=format&fit=crop',
    description: 'Trade city noise for rolling tea plantations. Enjoy guided horseback riding, cool highland air, and scenic countryside views in Limuru.',
    highlights: ['Guided horse ride', 'Tea plantation views', 'Countryside walk', 'Photo stops'],
    itinerary: [
      '08:00 AM — Depart CBD to Limuru',
      '09:30 AM — Horseback briefing & ride',
      '11:30 AM — Tea farm walk & photos',
      '01:00 PM — Lunch stop & return'
    ],
    transportGuide: 'Matatu from Tea Room/Odeon to Limuru (KSh 80–100), alight at Tigoni, boda-boda to riding club.'
  },
  {
    slug: 'nairobi-national-park-drive',
    name: 'Nairobi National Park Game Drive',
    city: 'Nairobi',
    region: "Lang'ata",
    category: 'Travel & Getaway Experiences',
    featured: true,
    priceFrom: 3500,
    latitude: -1.35360,
    longitude: 36.82240,
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200&auto=format&fit=crop',
    description: 'See rhinos, lions, and giraffes with the city skyline behind them. The only national park on a capital city’s doorstep — an unforgettable half-day getaway.',
    highlights: ['4x4 game drive', 'Rhino & lion spotting', 'Picnic site', 'Skyline views'],
    itinerary: [
      '06:00 AM — Pick-up / gate entry',
      '06:30 AM — Morning game drive',
      '09:30 AM — Picnic & photo break',
      '11:30 AM — Return to city'
    ],
    transportGuide: 'Matatu 125/126 from CBD to Lang’ata, or ride-hailing directly to Main Gate.'
  },

  // 03. LIFESTYLE CONCIERGE
  {
    slug: 'jkia-airport-transfer-concierge',
    name: 'JKIA Airport Transfer & Fast-Track Concierge',
    city: 'Nairobi',
    region: 'Embakasi',
    category: 'Lifestyle Concierge',
    featured: true,
    priceFrom: 2500,
    latitude: -1.319167,
    longitude: 36.9275,
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop',
    description: 'Arrive stress-free. Reliable airport pick-up/drop-off, flight tracking, luggage help, and a friendly local driver — affordable luxury for locals and visitors.',
    highlights: ['Flight tracking', 'Meet & greet', 'Luggage assistance', 'Clean air-conditioned car'],
    itinerary: [
      'Driver tracks your flight',
      'Meet & greet at arrivals',
      'Assisted transfer to hotel/home',
      '24/7 WhatsApp support'
    ],
    transportGuide: 'Service includes direct pick-up from JKIA Terminals 1A, 1E, or 2.'
  },
  {
    slug: 'nairobi-staycation-concierge',
    name: 'Nairobi Staycation & Hotel Concierge',
    city: 'Nairobi',
    region: 'Westlands / Kilimani',
    category: 'Lifestyle Concierge',
    featured: false,
    priceFrom: 4500,
    latitude: -1.267,
    longitude: 36.806,
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    description: 'Let us arrange your birthday staycation, anniversary night, or weekend reset. We secure verified hotels, room décor, cakes, and check-in coordination.',
    highlights: ['Hotel booking', 'Room décor', 'Cake & flowers', 'Check-in support'],
    itinerary: [
      'Share your budget & dates',
      'We send curated hotel options',
      'Confirm & arrange extras',
      'Enjoy a seamless check-in'
    ],
    transportGuide: 'Concierge coordination via WhatsApp; transport can be added as an extra.'
  },

  // 04. CURATED EXPERIENCES & EVENTS
  {
    slug: 'romantic-picnic-date',
    name: 'Romantic Rooftop / Garden Picnic Setup',
    city: 'Nairobi',
    region: 'Karen / Westlands',
    category: 'Curated Experiences & Events',
    featured: true,
    priceFrom: 4500,
    latitude: -1.25,
    longitude: 36.79,
    imageUrl: 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?q=80&w=1200&auto=format&fit=crop',
    description: 'Surprise your partner with a beautifully styled picnic. Includes mats, cushions, fairy lights, flowers, snacks, and a scenic Nairobi location.',
    highlights: ['Styled setup', 'Fairy lights & flowers', 'Snack basket', 'Photo-ready'],
    itinerary: [
      'We confirm date, time & vibe',
      'Setup team arrives early',
      'Your 2–3 hour picnic experience',
      'Optional photographer add-on'
    ],
    transportGuide: 'We recommend the best accessible gardens or rooftop venues; transport can be arranged.'
  },
  {
    slug: 'corporate-team-building',
    name: 'Corporate Team Building & Outdoor Escape',
    city: 'Nairobi',
    region: 'Limuru / Naivasha Road',
    category: 'Curated Experiences & Events',
    featured: false,
    priceFrom: 3000,
    latitude: -1.15,
    longitude: 36.68,
    imageUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=1200&auto=format&fit=crop',
    description: 'Bring your team together with outdoor challenges, games, bonfire sessions, and group bonding activities designed for companies and chamas.',
    highlights: ['Team games', 'Facilitator option', 'Group lunch', 'Transport option'],
    itinerary: [
      '08:00 AM — Group departure',
      '09:30 AM — Icebreakers & team challenges',
      '12:30 PM — Group lunch',
      '02:00 PM — Reflection & return'
    ],
    transportGuide: 'We coordinate group buses/matatu from your office to the venue.'
  }
];

async function main() {
  console.log('Rebranding City Safari catalogue...');
  
  // Clear dependent records first to avoid foreign key conflicts
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.destination.deleteMany();

  for (const d of destinations) {
    await prisma.destination.create({ data: d });
  }

    // Create default admin user
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@citysafari.co.ke' },
    update: { role: 'ADMIN', isEmailVerified: true },
    create: {
      email: 'admin@citysafari.co.ke',
      name: 'City Safari Admin',
      password: adminPassword,
      role: 'ADMIN',
      isEmailVerified: true,
      preferences: [],
    },
  });
  console.log('✓ Admin ready: admin@citysafari.co.ke / Admin123!');

  console.log(`✓ Seeded ${destinations.length} City Safari experiences`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
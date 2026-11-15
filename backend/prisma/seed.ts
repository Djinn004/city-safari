import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const destinations = [
  {
    slug: 'ngong-hills',
    name: 'Ngong Hills',
    city: 'Nairobi',
    region: 'Ngong',
    category: 'Adventure',
    featured: true,
    priceFrom: 500,
    latitude: -1.4,
    longitude: 36.63333,
    imageUrl: 'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=1200&auto=format&fit=crop',
    description: 'A classic hike with rolling green ridges and views of the Rift Valley. Perfect for a challenging but rewarding day out.',
    highlights: ['Hiking', 'Zip-lining', 'Picnics', 'Archery'],
  },
  {
    slug: 'paradise-lost',
    name: 'Paradise Lost',
    city: 'Nairobi',
    region: 'Kiambu',
    category: 'Nature & Fun',
    featured: true,
    priceFrom: 500,
    latitude: -1.191405,
    longitude: 36.821280,
    imageUrl: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=1200&auto=format&fit=crop',
    description: 'A scenic escape in a coffee farm with Stone Age caves, a waterfall, boat rides, and zip-lining. Great for a mixed group.',
    highlights: ['Zip-lining', 'Boat rides', 'Caves', 'Waterfall'],
  },
  {
    slug: 'tigoni-horse-trail',
    name: 'Tigoni Horse Trail',
    city: 'Nairobi',
    region: 'Limuru',
    category: 'Adventure',
    featured: true,
    priceFrom: 1500,
    latitude: -1.1326,
    longitude: 36.6803,
    imageUrl: 'https://images.unsplash.com/photo-1580741065253-9b4e3c5a2b9d?q=80&w=1200&auto=format&fit=crop',
    description: 'Guided horseback riding through scenic tea plantations. A unique way to experience the highlands around Nairobi.',
    highlights: ['Horseback riding', 'Tea plantation views', 'Nature walks'],
  },
  {
    slug: 'nairobi-national-park',
    name: 'Nairobi National Park',
    city: 'Nairobi',
    region: 'Lang\'ata',
    category: 'Wildlife',
    featured: true,
    priceFrom: 1000,
    latitude: -1.35360,
    longitude: 36.82240,
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200&auto=format&fit=crop',
    description: 'The only national park on a city\'s doorstep. Spot rhinos, lions, and giraffes against a backdrop of Nairobi\'s skyline.',
    highlights: ['Game drives', 'Rhino spotting', 'Picnics', 'Skyline views'],
  },
  {
    slug: 'nairobi-cbd',
    name: 'Nairobi CBD',
    city: 'Nairobi',
    region: 'Nairobi CBD',
    category: 'City & Culture',
    featured: true,
    priceFrom: 200,
    latitude: -1.286389,
    longitude: 36.817223,
    imageUrl: 'https://images.unsplash.com/photo-1618828665343-852c05ab03f4?q=80&w=1200&auto=format&fit=crop',
    description: 'Explore the heart of the city — from the colonial-era parliament buildings to the bustling streets, markets, and the vibrant local life.',
    highlights: ['City walking tour', 'Markets', 'Architecture', 'Local food'],
  },
  {
    slug: 'karura-forest',
    name: 'Karura Forest',
    city: 'Nairobi',
    region: 'Kilimani',
    category: 'Nature',
    featured: false,
    priceFrom: 700,
    latitude: -1.2333,
    longitude: 36.8333,
    imageUrl: 'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=1200&auto=format&fit=crop',
    description: 'A massive urban forest with trails for walking, cycling, and running. Features waterfalls, caves, and a great café.',
    highlights: ['Cycling', 'Walking trails', 'Waterfalls', 'Caves'],
  },
  {
    slug: 'oloolua-nature-trail',
    name: 'Oloolua Nature Trail',
    city: 'Nairobi',
    region: 'Karen',
    category: 'Nature',
    featured: false,
    priceFrom: 500,
    latitude: -1.35197,
    longitude: 36.71251,
    imageUrl: 'https://images.unsplash.com/photo-1605649487212-4d4b01f2f2d2?q=80&w=1200&auto=format&fit=crop',
    description: 'A hidden forest escape with a scenic 5km trail, a waterfall, and historic Mau Mau caves. A peaceful spot for a quiet nature walk.',
    highlights: ['Nature trail', 'Waterfall', 'Caves', 'Birdwatching'],
  },
  {
    slug: 'giraffe-centre',
    name: 'Giraffe Centre',
    city: 'Nairobi',
    region: 'Karen',
    category: 'Wildlife',
    featured: false,
    priceFrom: 500,
    latitude: -1.3761,
    longitude: 36.7342,
    imageUrl: 'https://images.unsplash.com/photo-1519066629447-267fffa62d4b?q=80&w=1200&auto=format&fit=crop',
    description: 'Get up close and personal with endangered Rothschild\'s giraffes. You can feed them and learn about conservation efforts.',
    highlights: ['Feed giraffes', 'Conservation education', 'Nature walk'],
  },
   {
    slug: 'Matatu Culture',
    name: 'Matatu culture',
    city: 'Nairobi',
    region: 'Nairobi',
    category: 'Adventure',
    featured: true,
    priceFrom: 500,
    latitude: -1.4,
    longitude: 36.63333,
    imageUrl: 'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=1200&auto=format&fit=crop',
    description: 'Experience a thrilling roadtrip within the city inside a matatu "nganya". Explore the beautiful scenery around the city as you listen to music that will make you feel like clubing as you get the experience of Ma3 culture.',
    highlights: ['roadtrip', 'scenic views', 'dancing', 'parting'],
  },
];

async function main() {
  console.log('Seeding Nairobi destinations...');
  // Delete old destinations first to avoid conflicts
  await prisma.destination.deleteMany(); 
  for (const d of destinations) {
    await prisma.destination.create({ data: d });
  }
  console.log(`✓ Seeded ${destinations.length} Nairobi destinations`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
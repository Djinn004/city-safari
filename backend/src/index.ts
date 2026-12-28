import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const app = express();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'city-safari-dev-secret';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

async function sendVerificationEmail(email: string, name: string, token: string) {
  const verifyUrl = `${FRONTEND_URL}/verify-email?token=${token}`;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`\n📧 [DEV EMAIL] Verification link for ${email}:\n${verifyUrl}\n`);
    return { devLink: verifyUrl };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'City Safari <no-reply@citysafari.co.ke>',
    to: email,
    subject: 'Verify your City Safari account',
    html: `<p>Welcome ${name}! Verify your email: <a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });
  return {};
}

function getUserIdFromHeader(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ---------- DESTINATIONS ----------
app.get('/api/destinations', async (req, res) => {
  try {
    const { category, region, city, featured } = req.query;
    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (region) where.region = region;
    if (city) where.city = city;
    if (featured === 'true') where.featured = true;

    const destinations = await prisma.destination.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
    res.json(destinations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch destinations' });
  }
});

app.get('/api/destinations/recommended', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.json([]);
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.preferences || user.preferences.length === 0) return res.json([]);

    const recommended = await prisma.destination.findMany({
      where: { category: { in: user.preferences } },
      take: 3,
    });
    res.json(recommended);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

app.get('/api/destinations/:slug', async (req, res) => {
  try {
    const destination = await prisma.destination.findUnique({
      where: { slug: req.params.slug },
    });
    if (!destination) return res.status(404).json({ error: 'Not found' });
    res.json(destination);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch destination' });
  }
});

// ---------- AUTH ----------
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = Math.random().toString(36).slice(2) + Date.now().toString(36);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'USER',
        isEmailVerified: false,
        verificationToken,
        preferences: [],
      },
    });

    const emailResult = await sendVerificationEmail(email, name, verificationToken);
    res.status(201).json({
      message: 'Account created! Please verify your email before logging in.',
      requiresVerification: true,
      devLink: emailResult.devLink,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to register' });
  }
});

app.get('/api/auth/verify-email', async (req, res) => {
  try {
    const token = String(req.query.token || '');
    if (!token) return res.status(400).json({ error: 'Missing token' });

    const user = await prisma.user.findFirst({ where: { verificationToken: token } });
    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

    await prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, verificationToken: null },
    });
    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

app.post('/api/auth/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.isEmailVerified) return res.json({ message: 'Email already verified' });

    const token = user.verificationToken || (Math.random().toString(36).slice(2) + Date.now().toString(36));
    await prisma.user.update({
      where: { id: user.id },
      data: { verificationToken: token },
    });
    const result = await sendVerificationEmail(user.email, user.name, token);
    res.json({ message: 'Verification email sent', devLink: result.devLink });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to resend verification' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ error: 'Invalid email or password' });

    if (!user.isEmailVerified) {
      return res.status(403).json({
        error: 'Please verify your email before logging in.',
        requiresVerification: true,
        email: user.email,
      });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences: user.preferences,
        savedDestinations: user.savedDestinations,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// ---------- PREFERENCES & WISHLIST ----------
app.put('/api/user/preferences', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { preferences: req.body.preferences },
    });
    res.json({ message: 'Preferences updated', preferences: updatedUser.preferences });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

app.post('/api/user/wishlist', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { destinationId } = req.body;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isSaved = user.savedDestinations.includes(destinationId);
    const updatedSaved = isSaved
      ? user.savedDestinations.filter((id) => id !== destinationId)
      : [...user.savedDestinations, destinationId];

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { savedDestinations: updatedSaved },
    });
    res.json({ savedDestinations: updatedUser.savedDestinations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to toggle wishlist' });
  }
});

// ---------- BOOKINGS ----------
app.post('/api/bookings', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { destinationId, date, guests } = req.body;
    const destination = await prisma.destination.findUnique({ where: { id: destinationId } });
    if (!destination) return res.status(404).json({ error: 'Destination not found' });

    const totalPrice = destination.priceFrom * Number(guests);
    const booking = await prisma.booking.create({
      data: {
        userId,
        destinationId,
        date: new Date(date),
        guests: Number(guests),
        totalPrice,
      },
    });
    res.status(201).json({ message: 'Booking successful', booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

app.get('/api/bookings', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: {
        destination: true,
        contributions: true,
      },
      orderBy: { date: 'asc' },
    });
    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// ---------- MOCK PAYMENT ----------
app.post('/api/payments/pay', async (req, res) => {
  try {
    const { bookingId } = req.body;
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const existing = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!existing) return res.status(404).json({ error: 'Booking not found' });

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CONFIRMED', paidAmount: existing.totalPrice },
    });
    res.json({ message: 'Payment successful', booking: updatedBooking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment failed' });
  }
});

// ---------- SPLIT THE BILL ----------
app.get('/api/split/:bookingId', async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.bookingId },
      include: {
        destination: true,
        user: { select: { name: true } },
        contributions: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch split booking' });
  }
});

app.post('/api/split/:bookingId/contribute', async (req, res) => {
  try {
    const { contributorName, phone, amount } = req.body;
    const numericAmount = Number(amount);
    if (!contributorName || !numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: 'Please enter your name and a valid amount' });
    }

    const booking = await prisma.booking.findUnique({ where: { id: req.params.bookingId } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const remaining = Math.max(0, booking.totalPrice - booking.paidAmount);
    if (remaining <= 0) {
      return res.status(400).json({ error: 'This trip is already fully funded!' });
    }

    await new Promise((resolve) => setTimeout(resolve, 800));
    const appliedAmount = Math.min(numericAmount, remaining);
    const newPaidAmount = booking.paidAmount + appliedAmount;
    const isFullyFunded = newPaidAmount >= booking.totalPrice;

    await prisma.contribution.create({
      data: {
        bookingId: booking.id,
        contributorName,
        phone: phone || null,
        amount: appliedAmount,
        status: 'PAID',
      },
    });

    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        paidAmount: newPaidAmount,
        status: isFullyFunded ? 'CONFIRMED' : booking.status,
      },
      include: {
        destination: true,
        user: { select: { name: true } },
        contributions: { orderBy: { createdAt: 'desc' } },
      },
    });

    res.json({
      message: isFullyFunded
        ? 'Trip fully funded and confirmed! 🎉'
        : `Contribution of KSh ${appliedAmount.toLocaleString()} received!`,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process contribution' });
  }
});

// ---------- REVIEWS ----------
app.get('/api/destinations/:destinationId/reviews', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { destinationId: req.params.destinationId },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const { destinationId, rating, comment } = req.body;

    const validBooking = await prisma.booking.findFirst({
      where: { userId, destinationId, status: 'CONFIRMED' },
    });
    if (!validBooking) {
      return res.status(403).json({ error: 'You can only review places you have booked and paid for.' });
    }

    const review = await prisma.review.create({
      data: { userId, destinationId, rating: Number(rating), comment },
      include: { user: { select: { name: true } } },
    });
    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to post review' });
  }
});

// ---------- QUOTES ----------
app.post('/api/quotes', async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: 'Please fill in all required fields' });
    }
    const quote = await prisma.quoteRequest.create({
      data: { name, email, phone, service: service || 'General Inquiry', message },
    });
    res.status(201).json({ message: 'Request received! Our team will contact you shortly.', quote });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit request' });
  }
});

// ---------- ADMIN ----------
async function requireAdmin(req: express.Request, res: express.Response): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role?: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user || user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Admin access required' });
      return null;
    }
    return user.id;
  } catch {
    res.status(401).json({ error: 'Invalid token' });
    return null;
  }
}

app.get('/api/admin/stats', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  const [users, destinations, bookings, quotes, confirmedBookings] = await Promise.all([
    prisma.user.count(),
    prisma.destination.count(),
    prisma.booking.count(),
    prisma.quoteRequest.count(),
    prisma.booking.findMany({ where: { status: 'CONFIRMED' } }),
  ]);
  const revenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  res.json({ users, destinations, bookings, quotes, revenue });
});

app.get('/api/admin/bookings', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;
  const bookings = await prisma.booking.findMany({
    include: {
      user: { select: { name: true, email: true } },
      destination: { select: { name: true, region: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(bookings);
});

app.patch('/api/admin/bookings/:id', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;
  try {
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

app.get('/api/admin/users', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

app.get('/api/admin/quotes', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;
  const quotes = await prisma.quoteRequest.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(quotes);
});

app.patch('/api/admin/quotes/:id', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;
  try {
    const quote = await prisma.quoteRequest.update({
      where: { id: req.params.id },
      data: { status: req.body.status || 'CONTACTED' },
    });
    res.json(quote);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update quote' });
  }
});

// ---------- ADMIN: DESTINATIONS ----------
app.post('/api/admin/destinations', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  try {
    const {
      slug,
      name,
      city,
      region,
      category,
      description,
      imageUrl,
      priceFrom,
      highlights,
      itinerary,
      featured,
      latitude,
      longitude,
      transportGuide,
    } = req.body;

    if (!slug || !name || !region || !category || !description) {
      return res.status(400).json({ error: 'Slug, name, region, category and description are required' });
    }

    const destination = await prisma.destination.create({
      data: {
        slug,
        name,
        city: city || 'Nairobi',
        region,
        category,
        description,
        imageUrl:
          imageUrl ||
          'https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200&auto=format&fit=crop',
        priceFrom: Number(priceFrom) || 0,
        highlights: Array.isArray(highlights)
          ? highlights
          : String(highlights || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
        itinerary: Array.isArray(itinerary)
          ? itinerary
          : String(itinerary || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
        featured: Boolean(featured),
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        transportGuide: transportGuide || null,
      },
    });

    res.status(201).json(destination);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create destination' });
  }
});

app.patch('/api/admin/destinations/:id', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  try {
    const updated = await prisma.destination.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update destination' });
  }
});

app.delete('/api/admin/destinations/:id', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  try {
    await prisma.review.deleteMany({ where: { destinationId: req.params.id } });
    await prisma.booking.deleteMany({ where: { destinationId: req.params.id } });
    await prisma.destination.delete({ where: { id: req.params.id } });
    res.json({ message: 'Destination deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete destination' });
  }
});

// ---------- ADMIN: REVIEW MODERATION ----------
app.get('/api/admin/reviews', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  const reviews = await prisma.review.findMany({
    include: {
      user: { select: { name: true, email: true } },
      destination: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(reviews);
});

app.delete('/api/admin/reviews/:id', async (req, res) => {
  const adminId = await requireAdmin(req, res);
  if (!adminId) return;

  try {
    await prisma.review.delete({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, '0.0.0.0', () => console.log(`API running on http://localhost:${PORT}`));
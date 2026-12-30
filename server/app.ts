import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { getDatabase } from './db.ts';
import {
  notifyAdmins,
  notifyCustomerCardUpdate,
  registerAdminStream,
  registerCustomerStream,
} from './events.ts';
import {
  escapeRegex,
  generateId,
  generateOtpCode,
  getEnvAdminCredentials,
  hashOtpCode,
  hashPassword,
  maskMobile,
  normalizeMobile,
  sanitizeText,
  signToken,
  timingSafeStringEqual,
  verifyGatePin,
  verifyOtpHash,
  verifyPassword,
  verifyStampPin,
  verifyToken,
} from './security.ts';
import type {
  ActivityActionType,
  AdminDoc,
  CustomerDoc,
  RewardDoc,
  StampCardDoc,
  StampHistoryDoc,
} from './types.ts';

interface AuthenticatedRequest extends Request {
  customerId?: string;
  admin?: {
    id: string;
    username: string;
    mobileNumber?: string;
    displayName: string;
  };
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

async function requireCustomer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'customer') {
    res.status(401).json({ error: 'Invalid or expired customer session.' });
    return;
  }
  const db = await getDatabase();
  const customer = await db.Customers.findOne({ _id: payload.sub });
  if (!customer) {
    res.status(401).json({ error: 'Customer account not found.' });
    return;
  }
  req.customerId = customer._id;
  next();
}

async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden. Admin privileges required.' });
    return;
  }

  if (payload.sub === 'env_admin') {
    const envAdmin = getEnvAdminCredentials();
    if (!envAdmin) {
      res.status(401).json({ error: 'Admin session expired.' });
      return;
    }
    req.admin = {
      id: 'env_admin',
      username: envAdmin.username,
      displayName: 'Store Director',
    };
    next();
    return;
  }

  const db = await getDatabase();
  const admin = await db.Admins.findOne({ _id: payload.sub });
  if (!admin) {
    res.status(401).json({ error: 'Admin account not found.' });
    return;
  }

  req.admin = {
    id: admin._id,
    username: admin.username,
    mobileNumber: admin.mobileNumber,
    displayName: admin.displayName,
  };
  next();
}

function requireAdminGate(req: Request, res: Response): boolean {
  const gateToken = req.headers['x-admin-gate-token'];
  if (typeof gateToken !== 'string') {
    res.status(403).json({ error: 'Security PIN verification required first.' });
    return false;
  }
  const payload = verifyToken(gateToken);
  if (!payload || payload.role !== 'admin-gate') {
    res.status(403).json({ error: 'Security PIN session expired. Please re-enter PIN.' });
    return false;
  }
  return true;
}

async function logAdminActivity(params: {
  action: ActivityActionType;
  adminId: string;
  adminUsername: string;
  customer?: CustomerDoc;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
}): Promise<void> {
  const db = await getDatabase();
  await db.ActivityLogs.insertOne({
    _id: generateId('log'),
    action: params.action,
    adminId: params.adminId,
    adminUsername: params.adminUsername,
    customerId: params.customer?._id,
    customerName: params.customer?.fullName,
    customerMobile: params.customer?.mobileNumber,
    summary: params.summary,
    metadata: params.metadata,
    createdAt: new Date().toISOString(),
  });
}

function formatCardNumber(seq: number): string {
  return `YOS-${String(seq).padStart(4, '0')}`;
}

async function buildCustomerSnapshot(customerId: string) {
  const db = await getDatabase();
  const customer = await db.Customers.findOne({ _id: customerId });
  if (!customer) return null;

  const [card, stampHistory, rewards] = await Promise.all([
    db.StampCards.findOne({ customerId }),
    db.StampHistory.findAll({ customerId }, 'createdAt'),
    db.Rewards.findAll({ customerId }, 'completedAt'),
  ]);

  return {
    customer,
    card,
    stampHistory,
    rewards,
  };
}

export function createApiApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Normalize Netlify Function invocation paths so /api/* always matches
  app.use((req, _res, next) => {
    if (req.url.startsWith('/.netlify/functions/api/api/')) {
      req.url = req.url.replace('/.netlify/functions/api', '');
    } else if (req.url.startsWith('/.netlify/functions/api/')) {
      req.url = req.url.replace('/.netlify/functions/api', '/api');
    } else if (req.url === '/.netlify/functions/api') {
      req.url = '/api';
    }
    next();
  });

  // Security headers compatible with iframe & Netlify hosting
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const isServerless = Boolean(
    process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
  );

  // =========================================================================
  // CUSTOMER REGISTRATION & PERSISTENT OTP LOGIN
  // =========================================================================

  app.post('/api/customers/register', async (req: Request, res: Response) => {
    try {
      const fullName = sanitizeText(req.body?.fullName, 80);
      const mobileNumber = normalizeMobile(req.body?.mobileNumber);

      if (fullName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
        return;
      }
      if (!mobileNumber) {
        res.status(400).json({
          error: 'Please enter a valid mobile number (8 to 15 digits).',
        });
        return;
      }

      const db = await getDatabase();
      const existing = await db.Customers.findOne({ mobileNumber });
      if (existing) {
        res.status(409).json({
          error: 'This mobile number is already registered. Please sign in to view your card.',
        });
        return;
      }

      const now = new Date().toISOString();
      const totalCount = await db.Customers.count();
      const memberCode = formatCardNumber(totalCount + 1);
      const customerId = generateId('cust');

      const customer: CustomerDoc = {
        _id: customerId,
        fullName,
        mobileNumber,
        memberCode,
        createdAt: now,
        updatedAt: now,
      };

      const stampCard: StampCardDoc = {
        _id: generateId('card'),
        customerId,
        cardNumber: memberCode,
        currentStamps: 0,
        stampLimit: 6,
        totalLifetimeStamps: 0,
        cycleNumber: 1,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };

      await db.Customers.insertOne(customer);
      await db.StampCards.insertOne(stampCard);

      const token = signToken(
        { sub: customer._id, role: 'customer', mobileNumber: customer.mobileNumber },
        60 * 60 * 24 * 7
      );

      notifyAdmins('customer_registered', {
        customerId: customer._id,
        fullName: customer.fullName,
        createdAt: now,
      });

      res.status(201).json({
        token,
        data: {
          customer,
          card: stampCard,
          stampHistory: [],
          rewards: [],
        },
      });
    } catch (err) {
      console.error('[register] Error:', err);
      res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
    }
  });

  app.post('/api/customers/request-otp', async (req: Request, res: Response) => {
    try {
      const mobileNumber = normalizeMobile(req.body?.mobileNumber);
      if (!mobileNumber) {
        res.status(400).json({ error: 'Please enter a valid registered mobile number.' });
        return;
      }

      const db = await getDatabase();
      const customer = await db.Customers.findOne({ mobileNumber });
      if (!customer) {
        res.status(404).json({
          error: 'No loyalty account found for this mobile number. Create an account first.',
        });
        return;
      }

      // Remove prior challenge for this mobile number if any
      const existingChallenge = await db.OtpChallenges.findOne({ mobileNumber });
      if (existingChallenge) {
        await db.OtpChallenges.deleteOne(existingChallenge._id);
      }

      const otpCode = generateOtpCode();
      const now = new Date();
      await db.OtpChallenges.insertOne({
        _id: generateId('otp'),
        mobileNumber,
        codeHash: hashOtpCode(mobileNumber, otpCode),
        expiresAt: new Date(now.getTime() + 5 * 60 * 1000).toISOString(),
        attempts: 0,
        createdAt: now.toISOString(),
      });

      res.json({
        otpSent: true,
        maskedMobile: maskMobile(mobileNumber),
        customerName: customer.fullName,
        expiresInSeconds: 300,
        previewOtp: process.env.SMS_WEBHOOK_URL ? undefined : otpCode,
      });
    } catch (err) {
      console.error('[request-otp] Error:', err);
      res.status(500).json({ error: 'Could not send verification code. Please try again.' });
    }
  });

  app.post('/api/customers/verify-otp', async (req: Request, res: Response) => {
    try {
      const mobileNumber = normalizeMobile(req.body?.mobileNumber);
      const code = sanitizeText(req.body?.code, 10);

      if (!mobileNumber || !/^\d{6}$/.test(code)) {
        res.status(400).json({ error: 'Please enter the 6-digit verification code.' });
        return;
      }

      const db = await getDatabase();
      const challenge = await db.OtpChallenges.findOne({ mobileNumber });
      if (!challenge) {
        res.status(401).json({ error: 'Please request a verification code first.' });
        return;
      }

      if (Date.now() > new Date(challenge.expiresAt).getTime()) {
        await db.OtpChallenges.deleteOne(challenge._id);
        res.status(401).json({
          error: 'Verification code expired. Please request a new code.',
        });
        return;
      }

      if (challenge.attempts >= 5) {
        await db.OtpChallenges.deleteOne(challenge._id);
        res.status(401).json({
          error: 'Too many failed attempts. Please request a new code.',
        });
        return;
      }

      if (!verifyOtpHash(mobileNumber, code, challenge.codeHash)) {
        await db.OtpChallenges.updateOne(challenge._id, {
          attempts: challenge.attempts + 1,
        });
        res.status(401).json({
          error: 'Invalid verification code. Please check and try again.',
        });
        return;
      }

      await db.OtpChallenges.deleteOne(challenge._id);

      const customer = await db.Customers.findOne({ mobileNumber });
      if (!customer) {
        res.status(404).json({ error: 'Customer account not found.' });
        return;
      }

      const snapshot = await buildCustomerSnapshot(customer._id);
      const token = signToken(
        { sub: customer._id, role: 'customer', mobileNumber: customer.mobileNumber },
        60 * 60 * 24 * 7
      );

      res.json({ token, data: snapshot });
    } catch (err) {
      console.error('[verify-otp] Error:', err);
      res.status(500).json({ error: 'Verification failed. Please try again.' });
    }
  });

  // =========================================================================
  // AUTHENTICATED CUSTOMER ROUTES (STRICTLY SELF-SCOPED)
  // =========================================================================

  app.get('/api/customer/me', requireCustomer, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const snapshot = await buildCustomerSnapshot(req.customerId!);
      if (!snapshot) {
        res.status(404).json({ error: 'Customer profile not found.' });
        return;
      }
      res.json({ data: snapshot });
    } catch (err) {
      console.error('[customer/me] Error:', err);
      res.status(500).json({ error: 'Failed to load loyalty card.' });
    }
  });

  app.get('/api/customer/stream', requireCustomer, (req: AuthenticatedRequest, res: Response) => {
    if (isServerless) {
      // On Netlify Functions, signal client to use lightweight polling instead of long-lived SSE
      res.status(204).end();
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const unsubscribe = registerCustomerStream(req.customerId!, res);
    req.on('close', () => {
      unsubscribe();
      res.end();
    });
  });

  // =========================================================================
  // HIDDEN ADMIN SECURITY PIN GATE & SEPARATE ADMIN AUTH
  // =========================================================================

  app.post('/api/admin/verify-gate-pin', async (req: Request, res: Response) => {
    try {
      const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
      if (!verifyGatePin(pin)) {
        res.status(401).json({ error: 'Incorrect Security PIN.' });
        return;
      }

      const db = await getDatabase();
      const envAdmin = getEnvAdminCredentials();
      const existingAdmins = await db.Admins.count();
      const adminConfigured = Boolean(envAdmin) || existingAdmins > 0;

      const gateToken = signToken({ sub: 'admin_gate', role: 'admin-gate' }, 60 * 10);

      res.json({
        gateToken,
        adminConfigured,
        envOverrideActive: Boolean(envAdmin),
      });
    } catch (err) {
      console.error('[verify-gate-pin] Error:', err);
      res.status(500).json({ error: 'Unable to verify Security PIN.' });
    }
  });

  app.post('/api/admin/bootstrap', async (req: Request, res: Response) => {
    if (!requireAdminGate(req, res)) return;

    try {
      const envAdmin = getEnvAdminCredentials();
      const db = await getDatabase();
      const existingAdmins = await db.Admins.count();

      if (envAdmin || existingAdmins > 0) {
        res.status(409).json({
          error: 'An admin account is already configured. Please sign in instead.',
        });
        return;
      }

      const rawMobile = req.body?.mobileNumber;
      const mobileNumber = normalizeMobile(rawMobile);
      const rawUsername = sanitizeText(req.body?.username, 40).toLowerCase();
      const displayName = sanitizeText(req.body?.displayName, 60) || 'Store Owner';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!mobileNumber) {
        res.status(400).json({
          error: 'Please enter a valid owner mobile number (8 to 15 digits).',
        });
        return;
      }

      const username = rawUsername || mobileNumber.replace(/\D/g, '');
      if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
        res.status(400).json({
          error: 'Username must be 3–32 characters (letters, numbers, dots, underscores, hyphens).',
        });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({
          error: 'Owner password must be at least 6 characters long.',
        });
        return;
      }

      const now = new Date().toISOString();
      const adminDoc: AdminDoc = {
        _id: generateId('adm'),
        username,
        mobileNumber,
        displayName,
        passwordHash: hashPassword(password),
        role: 'admin',
        createdAt: now,
        lastLoginAt: now,
      };

      await db.Admins.insertOne(adminDoc);

      await logAdminActivity({
        action: 'ADMIN_BOOTSTRAP',
        adminId: adminDoc._id,
        adminUsername: adminDoc.username,
        summary: `Store owner "${adminDoc.displayName}" (${adminDoc.mobileNumber}) registered (one-time setup).`,
      });

      const token = signToken(
        { sub: adminDoc._id, role: 'admin', username: adminDoc.username },
        60 * 60 * 12
      );

      res.status(201).json({
        token,
        admin: {
          id: adminDoc._id,
          username: adminDoc.username,
          mobileNumber: adminDoc.mobileNumber,
          displayName: adminDoc.displayName,
        },
      });
    } catch (err) {
      console.error('[admin/bootstrap] Error:', err);
      res.status(500).json({ error: 'Unable to register owner account.' });
    }
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    if (!requireAdminGate(req, res)) return;

    try {
      const rawIdentifier = sanitizeText(
        req.body?.identifier ?? req.body?.mobileNumber ?? req.body?.username,
        64
      );
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!rawIdentifier || !password) {
        res.status(400).json({
          error: 'Enter your registered mobile number (or username) and password.',
        });
        return;
      }

      const normalizedUsername = rawIdentifier.toLowerCase();
      const normalizedPhone = normalizeMobile(rawIdentifier);
      const inputDigits = rawIdentifier.replace(/\D/g, '');

      const envAdmin = getEnvAdminCredentials();
      const envMobile = normalizeMobile(process.env.ADMIN_MOBILE);
      const envMatchesIdentifier =
        envAdmin &&
        (timingSafeStringEqual(normalizedUsername, envAdmin.username) ||
          (envMobile !== null &&
            normalizedPhone !== null &&
            timingSafeStringEqual(normalizedPhone, envMobile)));

      if (
        envAdmin &&
        envMatchesIdentifier &&
        timingSafeStringEqual(password, envAdmin.password)
      ) {
        const token = signToken(
          { sub: 'env_admin', role: 'admin', username: envAdmin.username },
          60 * 60 * 12
        );

        await logAdminActivity({
          action: 'ADMIN_LOGIN',
          adminId: 'env_admin',
          adminUsername: envAdmin.username,
          summary: `Owner "${envAdmin.username}" signed in.`,
        });

        res.json({
          token,
          admin: {
            id: 'env_admin',
            username: envAdmin.username,
            mobileNumber: envMobile ?? undefined,
            displayName: 'Store Owner',
          },
        });
        return;
      }

      const db = await getDatabase();
      let admin = await db.Admins.findOne({ username: normalizedUsername });

      if (!admin && normalizedPhone) {
        admin = await db.Admins.findOne({ mobileNumber: normalizedPhone });
      }

      // Match digits-only fallback (e.g. 8880813223 matching +918880813223)
      if (!admin && inputDigits.length >= 8) {
        const allAdmins = await db.Admins.findAll();
        admin =
          allAdmins.find((a) => {
            if (!a.mobileNumber) return false;
            const storedDigits = a.mobileNumber.replace(/\D/g, '');
            if (storedDigits === inputDigits) return true;
            if (storedDigits.length >= 10 && inputDigits.length >= 10) {
              return storedDigits.slice(-10) === inputDigits.slice(-10);
            }
            return false;
          }) ?? null;
      }

      if (!admin || !verifyPassword(password, admin.passwordHash)) {
        res.status(401).json({
          error: 'Invalid mobile number / username or password.',
        });
        return;
      }

      await db.Admins.updateOne(admin._id, { lastLoginAt: new Date().toISOString() });

      await logAdminActivity({
        action: 'ADMIN_LOGIN',
        adminId: admin._id,
        adminUsername: admin.username,
        summary: `Owner "${admin.displayName}" signed in.`,
      });

      const token = signToken(
        { sub: admin._id, role: 'admin', username: admin.username },
        60 * 60 * 12
      );

      res.json({
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          mobileNumber: admin.mobileNumber,
          displayName: admin.displayName,
        },
      });
    } catch (err) {
      console.error('[admin/login] Error:', err);
      res.status(500).json({ error: 'Owner sign-in failed.' });
    }
  });

  // =========================================================================
  // PROTECTED ADMIN DASHBOARD & STAMP MANAGEMENT ROUTES
  // =========================================================================

  app.get('/api/admin/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    res.json({ admin: req.admin });
  });

  app.get('/api/admin/stream', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    if (isServerless) {
      res.status(204).end();
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const unsubscribe = registerAdminStream(res);
    req.on('close', () => {
      unsubscribe();
      res.end();
    });
  });

  app.get('/api/admin/dashboard', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const db = await getDatabase();
      const [customers, cards, stampHistory, rewards] = await Promise.all([
        db.Customers.findAll(),
        db.StampCards.findAll(),
        db.StampHistory.findAll(),
        db.Rewards.findAll(),
      ]);

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayIso = todayStart.toISOString();

      res.json({
        stats: {
          totalRegisteredCustomers: customers.length,
          totalActiveCards: cards.filter((c) => c.status === 'active').length,
          totalStampsGiven: stampHistory.filter((s) => s.eventType === 'added').length,
          totalCompletedCards: rewards.length,
          totalRewardsRedeemed: rewards.filter((r) => r.status === 'redeemed').length,
          todaysNewCustomers: customers.filter((c) => c.createdAt >= todayIso).length,
        },
      });
    } catch (err) {
      console.error('[admin/dashboard] Error:', err);
      res.status(500).json({ error: 'Failed to load admin statistics.' });
    }
  });

  app.get('/api/admin/customers', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const q = sanitizeText(req.query.q, 80);
      const db = await getDatabase();
      const [customers, cards, rewards] = await Promise.all([
        db.Customers.findAll(undefined, 'createdAt'),
        db.StampCards.findAll(),
        db.Rewards.findAll(),
      ]);

      const cardByCustomer = new Map(cards.map((c) => [c.customerId, c]));
      const rewardsByCustomer = new Map<string, RewardDoc[]>();
      for (const r of rewards) {
        const list = rewardsByCustomer.get(r.customerId) ?? [];
        list.push(r);
        rewardsByCustomer.set(r.customerId, list);
      }

      const regex = q ? new RegExp(escapeRegex(q), 'i') : null;

      const rows = customers
        .filter((c) => {
          if (!regex) return true;
          return (
            regex.test(c.fullName) ||
            regex.test(c.mobileNumber) ||
            regex.test(c.memberCode)
          );
        })
        .map((customer) => {
          const card = cardByCustomer.get(customer._id) ?? null;
          const customerRewards = rewardsByCustomer.get(customer._id) ?? [];
          return {
            customer,
            card,
            completedCardsCount: customerRewards.length,
            redeemedRewardsCount: customerRewards.filter((r) => r.status === 'redeemed').length,
            pendingRewardsCount: customerRewards.filter((r) => r.status === 'ready').length,
          };
        });

      res.json({ customers: rows });
    } catch (err) {
      console.error('[admin/customers] Error:', err);
      res.status(500).json({ error: 'Failed to load customers.' });
    }
  });

  app.get(
    '/api/admin/customers/:id',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const customerId = sanitizeText(req.params.id, 64);
        const snapshot = await buildCustomerSnapshot(customerId);
        if (!snapshot) {
          res.status(404).json({ error: 'Customer not found.' });
          return;
        }
        res.json({ data: snapshot });
      } catch (err) {
        console.error('[admin/customers/:id] Error:', err);
        res.status(500).json({ error: 'Failed to load customer details.' });
      }
    }
  );

  // ADD STAMP (PIN LOCKED ON BACKEND)
  app.post(
    '/api/admin/customers/:id/stamp',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
        if (!verifyStampPin(pin)) {
          res.status(403).json({ error: 'Invalid Stamp Security PIN. Stamp not added.' });
          return;
        }

        const customerId = sanitizeText(req.params.id, 64);
        const note = sanitizeText(req.body?.note, 140) || 'In-store purchase verified';
        const db = await getDatabase();

        const customer = await db.Customers.findOne({ _id: customerId });
        const card = await db.StampCards.findOne({ customerId });
        if (!customer || !card) {
          res.status(404).json({ error: 'Customer stamp card not found.' });
          return;
        }

        if (card.currentStamps >= card.stampLimit) {
          res.status(400).json({
            error:
              'This card is already full. Redeem and start the next cycle, or increase the stamp limit.',
          });
          return;
        }

        const now = new Date().toISOString();
        const nextStamps = card.currentStamps + 1;
        const isNowComplete = nextStamps >= card.stampLimit;

        const updatedCard = await db.StampCards.updateOne(card._id, {
          currentStamps: nextStamps,
          totalLifetimeStamps: card.totalLifetimeStamps + 1,
          status: isNowComplete ? 'completed' : 'active',
          lastStampedAt: now,
          completedAt: isNowComplete ? now : card.completedAt,
          updatedAt: now,
        });

        const historyEntry: StampHistoryDoc = {
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: nextStamps,
          stampLimitAtTime: card.stampLimit,
          eventType: 'added',
          note,
          adminId: req.admin!.id,
          adminName: req.admin!.displayName,
          createdAt: now,
        };
        await db.StampHistory.insertOne(historyEntry);

        let createdReward: RewardDoc | null = null;
        if (isNowComplete) {
          createdReward = {
            _id: generateId('rwd'),
            customerId: customer._id,
            cardId: card._id,
            customerName: customer.fullName,
            mobileNumber: customer.mobileNumber,
            cycleNumber: card.cycleNumber,
            stampsCompleted: card.stampLimit,
            rewardTitle: `Cycle ${card.cycleNumber} YOS Bespoke Privilege`,
            status: 'ready',
            completedAt: now,
          };
          await db.Rewards.insertOne(createdReward);
        }

        await logAdminActivity({
          action: 'ADD_STAMP',
          adminId: req.admin!.id,
          adminUsername: req.admin!.username,
          customer,
          summary: `Added stamp ${nextStamps}/${card.stampLimit} (Cycle ${card.cycleNumber}) for ${customer.fullName}.${
            isNowComplete ? ' Card completed!' : ''
          }`,
          metadata: {
            cycleNumber: card.cycleNumber,
            stampNumber: nextStamps,
            stampLimit: card.stampLimit,
            completed: isNowComplete,
          },
        });

        notifyCustomerCardUpdate(
          customer._id,
          isNowComplete ? 'card_completed' : 'stamp_added',
          isNowComplete
            ? `Congratulations! Stamp ${nextStamps}/${card.stampLimit} unlocked your YOS reward.`
            : `New stamp recorded (${nextStamps}/${card.stampLimit}).`
        );

        const snapshot = await buildCustomerSnapshot(customer._id);
        res.json({
          message: isNowComplete
            ? 'Stamp added — Loyalty Card completed!'
            : `Stamp ${nextStamps}/${card.stampLimit} added successfully.`,
          completed: isNowComplete,
          card: updatedCard,
          reward: createdReward,
          data: snapshot,
        });
      } catch (err) {
        console.error('[admin/stamp] Error:', err);
        res.status(500).json({ error: 'Unable to add stamp.' });
      }
    }
  );

  // INCREASE STAMP LIMIT (PIN LOCKED ON BACKEND)
  app.patch(
    '/api/admin/customers/:id/limit',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
        if (!verifyStampPin(pin)) {
          res.status(403).json({ error: 'Invalid Security PIN. Stamp limit was not changed.' });
          return;
        }

        const customerId = sanitizeText(req.params.id, 64);
        const requestedLimit = Number(req.body?.newLimit);
        if (
          !Number.isInteger(requestedLimit) ||
          requestedLimit < 7 ||
          requestedLimit > 24
        ) {
          res.status(400).json({
            error: 'New stamp limit must be a whole number between 7 and 24.',
          });
          return;
        }

        const db = await getDatabase();
        const customer = await db.Customers.findOne({ _id: customerId });
        const card = await db.StampCards.findOne({ customerId });
        if (!customer || !card) {
          res.status(404).json({ error: 'Customer stamp card not found.' });
          return;
        }

        if (requestedLimit <= card.stampLimit) {
          res.status(400).json({
            error: `New limit must be greater than the current limit (${card.stampLimit}).`,
          });
          return;
        }

        const now = new Date().toISOString();
        const previousLimit = card.stampLimit;
        const nextStatus = card.currentStamps >= requestedLimit ? 'completed' : 'active';

        await db.StampCards.updateOne(card._id, {
          stampLimit: requestedLimit,
          status: nextStatus,
          updatedAt: now,
        });

        await db.StampHistory.insertOne({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: card.currentStamps,
          stampLimitAtTime: requestedLimit,
          eventType: 'limit_increased',
          note: `Stamp limit expanded from ${previousLimit} to ${requestedLimit} slots (${card.currentStamps} existing stamps preserved).`,
          adminId: req.admin!.id,
          adminName: req.admin!.displayName,
          createdAt: now,
        });

        await logAdminActivity({
          action: 'INCREASE_STAMP_LIMIT',
          adminId: req.admin!.id,
          adminUsername: req.admin!.username,
          customer,
          summary: `Increased stamp limit for ${customer.fullName} from ${previousLimit} to ${requestedLimit} (preserved ${card.currentStamps} stamps).`,
          metadata: {
            previousLimit,
            newLimit: requestedLimit,
            preservedStamps: card.currentStamps,
          },
        });

        notifyCustomerCardUpdate(
          customer._id,
          'limit_increased',
          `Your YOS stamp card capacity was expanded to ${requestedLimit} stamps.`
        );

        const snapshot = await buildCustomerSnapshot(customer._id);
        res.json({
          message: `Stamp limit updated to ${requestedLimit} slots.`,
          data: snapshot,
        });
      } catch (err) {
        console.error('[admin/limit] Error:', err);
        res.status(500).json({ error: 'Unable to update stamp limit.' });
      }
    }
  );

  // CLEAR STAMP (PIN LOCKED + EXPLICIT CONFIRMATION + HISTORY PRESERVED)
  app.post(
    '/api/admin/customers/:id/clear',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
        const confirm = req.body?.confirm === true;

        if (!confirm) {
          res.status(400).json({ error: 'Explicit confirmation is required before clearing stamps.' });
          return;
        }
        if (!verifyStampPin(pin)) {
          res.status(403).json({ error: 'Invalid Security PIN. Stamps were not cleared.' });
          return;
        }

        const customerId = sanitizeText(req.params.id, 64);
        const reason = sanitizeText(req.body?.reason, 160) || 'Administrative card reset';

        const db = await getDatabase();
        const customer = await db.Customers.findOne({ _id: customerId });
        const card = await db.StampCards.findOne({ customerId });
        if (!customer || !card) {
          res.status(404).json({ error: 'Customer stamp card not found.' });
          return;
        }

        const now = new Date().toISOString();
        const clearedCount = card.currentStamps;

        await db.StampCards.updateOne(card._id, {
          currentStamps: 0,
          status: 'active',
          updatedAt: now,
        });

        await db.StampHistory.insertOne({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: card.cycleNumber,
          stampNumber: 0,
          stampLimitAtTime: card.stampLimit,
          eventType: 'cleared',
          note: `Cleared ${clearedCount} active stamp${clearedCount === 1 ? '' : 's'} — ${reason}`,
          adminId: req.admin!.id,
          adminName: req.admin!.displayName,
          createdAt: now,
        });

        await logAdminActivity({
          action: 'CLEAR_STAMP',
          adminId: req.admin!.id,
          adminUsername: req.admin!.username,
          customer,
          summary: `Cleared ${clearedCount} active stamp${
            clearedCount === 1 ? '' : 's'
          } on ${customer.fullName}'s card (${reason}). Previous records retained in history.`,
          metadata: {
            clearedCount,
            cycleNumber: card.cycleNumber,
            reason,
          },
        });

        notifyCustomerCardUpdate(
          customer._id,
          'stamps_cleared',
          'Your active stamp card was reset by store staff.'
        );

        const snapshot = await buildCustomerSnapshot(customer._id);
        res.json({
          message: `Cleared ${clearedCount} active stamps. Historical records remain archived.`,
          data: snapshot,
        });
      } catch (err) {
        console.error('[admin/clear] Error:', err);
        res.status(500).json({ error: 'Unable to clear stamps.' });
      }
    }
  );

  // REDEEM REWARD & START NEXT STAMP CYCLE (PIN LOCKED ON BACKEND)
  app.post(
    '/api/admin/customers/:id/next-cycle',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
        if (!verifyStampPin(pin)) {
          res.status(403).json({ error: 'Invalid Security PIN.' });
          return;
        }

        const customerId = sanitizeText(req.params.id, 64);
        const db = await getDatabase();
        const customer = await db.Customers.findOne({ _id: customerId });
        const card = await db.StampCards.findOne({ customerId });

        if (!customer || !card) {
          res.status(404).json({ error: 'Customer stamp card not found.' });
          return;
        }

        if (card.currentStamps < card.stampLimit) {
          res.status(400).json({
            error: 'Card has not reached the required stamps to complete this cycle.',
          });
          return;
        }

        const now = new Date().toISOString();
        const readyRewards = await db.Rewards.findAll({
          customerId: customer._id,
          status: 'ready',
        });

        for (const reward of readyRewards) {
          await db.Rewards.updateOne(reward._id, {
            status: 'redeemed',
            redeemedAt: now,
            redeemedByAdminId: req.admin!.id,
            redeemedByAdminName: req.admin!.displayName,
          });
        }

        const nextCycle = card.cycleNumber + 1;
        await db.StampCards.updateOne(card._id, {
          currentStamps: 0,
          cycleNumber: nextCycle,
          status: 'active',
          completedAt: undefined,
          updatedAt: now,
        });

        await db.StampHistory.insertOne({
          _id: generateId('stmp'),
          customerId: customer._id,
          cardId: card._id,
          cycleNumber: nextCycle,
          stampNumber: 0,
          stampLimitAtTime: card.stampLimit,
          eventType: 'cycle_started',
          note: `Cycle ${card.cycleNumber} reward redeemed. Started Cycle ${nextCycle}.`,
          adminId: req.admin!.id,
          adminName: req.admin!.displayName,
          createdAt: now,
        });

        await logAdminActivity({
          action: 'REDEEM_AND_NEXT_CYCLE',
          adminId: req.admin!.id,
          adminUsername: req.admin!.username,
          customer,
          summary: `Redeemed Cycle ${card.cycleNumber} reward for ${customer.fullName} and opened Cycle ${nextCycle}.`,
          metadata: {
            redeemedCycle: card.cycleNumber,
            nextCycle,
          },
        });

        notifyCustomerCardUpdate(
          customer._id,
          'next_cycle_started',
          `Reward redeemed! Your Cycle ${nextCycle} YOS Stamp Card is now active.`
        );

        const snapshot = await buildCustomerSnapshot(customer._id);
        res.json({
          message: `Reward redeemed and Cycle ${nextCycle} started.`,
          data: snapshot,
        });
      } catch (err) {
        console.error('[admin/next-cycle] Error:', err);
        res.status(500).json({ error: 'Unable to start next cycle.' });
      }
    }
  );

  app.get('/api/admin/rewards', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const db = await getDatabase();
      const rewards = await db.Rewards.findAll(undefined, 'completedAt');
      res.json({ rewards });
    } catch (err) {
      console.error('[admin/rewards] Error:', err);
      res.status(500).json({ error: 'Failed to load rewards.' });
    }
  });

  app.get(
    '/api/admin/activity-logs',
    requireAdmin,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const db = await getDatabase();
        const logs = await db.ActivityLogs.findAll(undefined, 'createdAt');
        res.json({ logs: logs.slice(0, 200) });
      } catch (err) {
        console.error('[admin/activity-logs] Error:', err);
        res.status(500).json({ error: 'Failed to load activity logs.' });
      }
    }
  );

  return app;
}

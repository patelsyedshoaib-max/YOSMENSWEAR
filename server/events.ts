import type { Response } from 'express';

interface StreamClient {
  id: string;
  res: Response;
}

const customerStreams = new Map<string, Set<StreamClient>>();
const adminStreams = new Set<StreamClient>();

let clientSeq = 0;

function writeEvent(res: Response, eventName: string, payload: unknown): void {
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

export function registerCustomerStream(customerId: string, res: Response): () => void {
  const client: StreamClient = { id: `c_${++clientSeq}`, res };
  let set = customerStreams.get(customerId);
  if (!set) {
    set = new Set();
    customerStreams.set(customerId, set);
  }
  set.add(client);

  writeEvent(res, 'connected', { ok: true, timestamp: new Date().toISOString() });

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  return () => {
    clearInterval(heartbeat);
    const current = customerStreams.get(customerId);
    if (current) {
      current.delete(client);
      if (current.size === 0) {
        customerStreams.delete(customerId);
      }
    }
  };
}

export function registerAdminStream(res: Response): () => void {
  const client: StreamClient = { id: `a_${++clientSeq}`, res };
  adminStreams.add(client);

  writeEvent(res, 'connected', { ok: true, timestamp: new Date().toISOString() });

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  return () => {
    clearInterval(heartbeat);
    adminStreams.delete(client);
  };
}

export function notifyCustomerCardUpdate(
  customerId: string,
  eventType: string,
  message: string
): void {
  const payload = {
    customerId,
    eventType,
    message,
    timestamp: new Date().toISOString(),
  };

  const listeners = customerStreams.get(customerId);
  if (listeners) {
    for (const client of listeners) {
      try {
        writeEvent(client.res, 'card_updated', payload);
      } catch {
        listeners.delete(client);
      }
    }
  }

  notifyAdmins('loyalty_changed', payload);
}

export function notifyAdmins(eventType: string, payload: unknown): void {
  for (const client of adminStreams) {
    try {
      writeEvent(client.res, eventType, payload);
    } catch {
      adminStreams.delete(client);
    }
  }
}

export class OrderTransitionError extends Error {
  constructor(message, status = 409, code = 'INVALID_TRANSITION') {
    super(message);
    this.name = 'OrderTransitionError';
    this.status = status;
    this.code = code;
  }
}

export const FLOW = {
  'Menunggu bayar': {
    to: ['Diproses', 'Dibatalkan'],
    by: {
      Diproses: ['system', 'keuangan'],
      Dibatalkan: ['system', 'pembeli']
    }
  },
  'Diproses': {
    to: ['Menunggu Pickup'],
    by: {
      'Menunggu Pickup': ['penjual']
    }
  },
  'Menunggu Pickup': {
    to: ['Dalam Pengiriman'],
    by: {
      'Dalam Pengiriman': ['kurir']
    }
  },
  'Dalam Pengiriman': {
    to: ['Selesai'],
    by: {
      Selesai: ['kurir']
    }
  },
  'Selesai': {
    to: ['Komplain'],
    by: {
      Komplain: ['pembeli']
    }
  }
};

export function assertTransition(order, next, actor) {
  const rule = FLOW[order.status];
  if (!rule || !rule.to.includes(next)) {
    throw new OrderTransitionError(
      `Transisi ${order.status} -> ${next} tidak diizinkan.`,
      409,
      'INVALID_TRANSITION'
    );
  }
  const allowedActors = rule.by[next] || [];
  if (!allowedActors.includes(actor)) {
    throw new OrderTransitionError(
      `Aktor ${actor} tidak diizinkan melakukan transisi ${order.status} -> ${next}.`,
      403,
      'FORBIDDEN_TRANSITION'
    );
  }
}

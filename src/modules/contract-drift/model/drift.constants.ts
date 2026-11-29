import { DriftVariant } from './drift.enums.ts';
import type { TicketField } from './ticket.schema.ts';

/** Поля контракта в порядке показа. */
export const TICKET_FIELDS: readonly TicketField[] = [
  'id',
  'title',
  'status',
  'priority',
  'createdAt',
];

const VALID_TICKET = {
  id: 'TCK-01',
  title: 'Sync failed',
  status: 'open',
  priority: 2,
  createdAt: '2026-01-01T09:30:00Z',
};

/**
 * Синтетические ответы API. Каждый, кроме валидного, расходится с контрактом одним
 * типичным способом: поле пропало, сменился тип, появилось новое значение enum, поле
 * переименовали, добавили ключ.
 */
export const DRIFT_PAYLOADS: Readonly<Record<DriftVariant, unknown>> = {
  [DriftVariant.VALID]: VALID_TICKET,
  [DriftVariant.MISSING_FIELD]: {
    id: VALID_TICKET.id,
    status: VALID_TICKET.status,
    priority: VALID_TICKET.priority,
    createdAt: VALID_TICKET.createdAt,
  },
  [DriftVariant.WRONG_TYPE]: { ...VALID_TICKET, priority: '2' },
  [DriftVariant.ENUM_DRIFT]: { ...VALID_TICKET, status: 'archived' },
  [DriftVariant.RENAMED_FIELD]: {
    id: VALID_TICKET.id,
    title: VALID_TICKET.title,
    status: VALID_TICKET.status,
    priority: VALID_TICKET.priority,
    created_at: VALID_TICKET.createdAt,
  },
  [DriftVariant.EXTRA_FIELD]: { ...VALID_TICKET, assignee: 'team-a' },
};

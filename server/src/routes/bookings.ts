import { FastifyInstance } from 'fastify';
import { z } from 'zod';

export function setupBookingWS(app: FastifyInstance) {
  app.get('/bookings/ws', { websocket: true }, (connection, req) => {
    // simple echo/broadcast on new bookings via server-side emits
  });
}

export default async function routes(app: FastifyInstance) {
  // list
  app.get('/', async (req, reply) => {
    const bookings = await app.prisma.booking.findMany({ include: { resource: true } });
    return bookings;
  });

  // create with overlap prevention
  app.post('/', { preHandler: [app.authenticate] }, async (req:any, reply) => {
    const schema = z.object({
      resourceName: z.string(),
      title: z.string(),
      start: z.string(),
      end: z.string()
    });
    const { resourceName, title, start, end } = schema.parse(req.body);
    const userId = req.user.sub;

    const resource = await app.prisma.resource.findUnique({ where: { name: resourceName } });
    if (!resource) return reply.code(400).send({ error: 'invalid_resource' });

    const startAt = new Date(start);
    const endAt = new Date(end);
    if (endAt <= startAt) return reply.code(400).send({ error: 'invalid_range' });

    // transactional overlap check + insert
    try {
      const result = await app.prisma.$transaction(async (tx) => {
        const overlap = await tx.$queryRawUnsafe<any[]>(`
          SELECT 1 FROM Booking
          WHERE resourceId = ?
            AND NOT( end <= ? OR start >= ? )
          LIMIT 1
        `, resource.id, startAt.toISOString(), endAt.toISOString());

        if (overlap.length) {
          throw new Error('time_conflict');
        }

        const created = await tx.booking.create({
          data: { resourceId: resource.id, userId, title, start: startAt, end: endAt }
        });
        return created;
      });

      // TODO: broadcast via WS (omitted for brevity in MVP)
      return result;
    } catch (e:any) {
      if (e.message === 'time_conflict') {
        return reply.code(409).send({ error: 'time_conflict' });
      }
      return reply.code(400).send({ error: 'cannot_create_booking' });
    }
  });
}

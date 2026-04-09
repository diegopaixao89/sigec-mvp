import { FastifyInstance } from 'fastify';
import { z } from 'zod';

export default async function routes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    return app.prisma.parkingSpot.findMany({ where: { isActive: true } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (req:any, reply) => {
    const schema = z.object({
      number: z.string(),
      contact: z.string().min(5)
    });
    const { number, contact } = schema.parse(req.body);
    const ownerId = req.user.sub;

    const existing = await app.prisma.parkingSpot.findFirst({ where: { number, isActive: true } });
    if (existing) return reply.code(409).send({ error: 'spot_already_listed' });

    const created = await app.prisma.parkingSpot.create({ data: { number, contact, ownerId } });
    return created;
  });
}

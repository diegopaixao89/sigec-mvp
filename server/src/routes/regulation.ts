import { FastifyInstance } from 'fastify';
import { z } from 'zod';

export default async function routes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    const latest = await app.prisma.regulation.findFirst({ orderBy: { updatedAt: 'desc' } , include: { updater: { select: { name: true, email: true }}}});
    return latest || { content: '' };
  });

  app.post('/', { preHandler: [app.authenticate] }, async (req:any, reply) => {
    if (req.user.role !== 'MANAGER') return reply.code(403).send({ error: 'forbidden' });
    const schema = z.object({ content: z.string().min(10) });
    const { content } = schema.parse(req.body);
    const created = await app.prisma.regulation.create({ data: { content, updatedBy: req.user.sub } });
    return created;
  });
}

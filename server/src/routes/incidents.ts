import { FastifyInstance } from 'fastify';
import { z } from 'zod';

export default async function routes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (req:any, reply) => {
    // managers see all, residents see their own
    if (req.user.role === 'MANAGER') {
      return app.prisma.incident.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return app.prisma.incident.findMany({ where: { userId: req.user.sub }, orderBy: { createdAt: 'desc' } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (req:any, reply) => {
    const schema = z.object({ title: z.string().min(3), description: z.string().min(5) });
    const { title, description } = schema.parse(req.body);
    const created = await app.prisma.incident.create({ data: { title, description, userId: req.user.sub } });
    return created;
  });
}

import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

export default async function routes(app: FastifyInstance) {
  app.post('/register', async (req, reply) => {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(6),
      apartment: z.string().optional()
    });
    const body = schema.parse(req.body);

    const hashed = await bcrypt.hash(body.password, 10);
    try {
      const user = await app.prisma.user.create({
        data: { ...body, password: hashed }
      });
      const token = app.jwt.sign({ sub: user.id, role: user.role, email: user.email });
      return { token };
    } catch (e:any) {
      reply.code(400).send({ error: 'email_already_exists' });
    }
  });

  app.post('/login', async (req, reply) => {
    const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
    const { email, password } = schema.parse(req.body);
    const user = await app.prisma.user.findUnique({ where: { email } });
    if (!user) return reply.code(401).send({ error: 'invalid_credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return reply.code(401).send({ error: 'invalid_credentials' });
    const token = app.jwt.sign({ sub: user.id, role: user.role, email: user.email });
    return { token, role: user.role, name: user.name };
  });
}

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwtPlugin from '@fastify/jwt';
import wsPlugin from '@fastify/websocket';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.js';
import bookingRoutes, { setupBookingWS } from './routes/bookings.js';
import parkingRoutes from './routes/parking.js';
import regulationRoutes from './routes/regulation.js';
import incidentRoutes from './routes/incidents.js';

const app = Fastify({ logger: true });
const prisma = new PrismaClient();

await app.register(cors, { origin: true });
await app.register(jwtPlugin, { secret: process.env.JWT_SECRET! });
await app.register(wsPlugin);

app.decorate('prisma', prisma);
app.decorate('authenticate', async function(request:any, reply:any) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'unauthorized' });
  }
});
app.decorate('isManager', async function(request:any, reply:any) {
  if (request.user?.role !== 'MANAGER') {
    reply.code(403).send({ error: 'forbidden' });
  }
});

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
    authenticate: any;
    isManager: any;
  }
  interface FastifyRequest {
    user: any;
  }
}

app.get('/health', async () => ({ ok: true }));

await app.register(authRoutes, { prefix: '/auth' });
await app.register(bookingRoutes, { prefix: '/bookings' });
await app.register(parkingRoutes, { prefix: '/parking' });
await app.register(regulationRoutes, { prefix: '/regulation' });
await app.register(incidentRoutes, { prefix: '/incidents' });

setupBookingWS(app);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen({ port, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});

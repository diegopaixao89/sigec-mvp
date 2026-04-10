import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify from 'fastify';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import authRoutes from '../routes/auth.js';

// ── Setup ──────────────────────────────────────────────────────────────────────
const prisma = new PrismaClient({ datasources: { db: { url: 'file:./test.db' } } });

const buildApp = async () => {
  const app = Fastify();
  await app.register(import('@fastify/jwt'), { secret: 'test-secret' });
  app.decorate('prisma', prisma);
  await app.register(authRoutes);
  await app.ready();
  return app;
};

beforeAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM User WHERE email LIKE '%@test.sigec%'`);
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM User WHERE email LIKE '%@test.sigec%'`);
  await prisma.$disconnect();
});

// ── Testes ────────────────────────────────────────────────────────────────────
describe('POST /register', () => {
  it('cria usuário e retorna token JWT', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/register',
      payload: { name: 'Teste User', email: 'registro@test.sigec', password: 'senha123' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.token).toBeTruthy();
    expect(typeof body.token).toBe('string');
  });

  it('rejeita e-mail já cadastrado com 400', async () => {
    const app = await buildApp();
    const payload = { name: 'Dup User', email: 'duplicado@test.sigec', password: 'senha123' };
    await app.inject({ method: 'POST', url: '/register', payload });
    const res = await app.inject({ method: 'POST', url: '/register', payload });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('email_already_exists');
  });

  it('rejeita senha curta com 400', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/register',
      payload: { name: 'Bad Pass', email: 'badpass@test.sigec', password: '123' },
    });
    expect(res.statusCode).toBe(400);
  });
});

describe('POST /login', () => {
  it('retorna token para credenciais válidas', async () => {
    const app = await buildApp();
    const email = 'login@test.sigec';
    const hashed = await bcrypt.hash('correta123', 10);
    await prisma.user.create({ data: { name: 'Login User', email, password: hashed } });

    const res = await app.inject({
      method: 'POST',
      url: '/login',
      payload: { email, password: 'correta123' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.token).toBeTruthy();
    expect(body.name).toBe('Login User');
  });

  it('rejeita senha errada com 401', async () => {
    const app = await buildApp();
    const email = 'wrongpass@test.sigec';
    const hashed = await bcrypt.hash('correta123', 10);
    await prisma.user.create({ data: { name: 'Wrong User', email, password: hashed } });

    const res = await app.inject({
      method: 'POST',
      url: '/login',
      payload: { email, password: 'errada999' },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json().error).toBe('invalid_credentials');
  });

  it('rejeita e-mail inexistente com 401', async () => {
    const app = await buildApp();
    const res = await app.inject({
      method: 'POST',
      url: '/login',
      payload: { email: 'naoexiste@test.sigec', password: 'qualquer123' },
    });
    expect(res.statusCode).toBe(401);
  });
});

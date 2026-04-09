import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sigec.local' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@sigec.local',
      password,
      role: Role.MANAGER,
      apartment: 'SÍNDICO'
    }
  });

  // create resources
  await prisma.resource.upsert({
    where: { name: 'Salão de Festas' },
    update: {},
    create: { name: 'Salão de Festas' }
  });
  await prisma.resource.upsert({
    where: { name: 'Churrasqueira' },
    update: {},
    create: { name: 'Churrasqueira' }
  });

  // regulation
  await prisma.regulation.create({
    data: {
      content: 'Regulamento inicial do condomínio. (Exemplo)',
      updatedBy: admin.id
    }
  });

  console.log('Seed concluído.');
}

main().finally(async () => prisma.$disconnect());

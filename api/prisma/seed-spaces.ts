import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const spaces = [
  { name: 'Study Room A', capacity: 4 },
  { name: 'Study Room B', capacity: 6 },
  { name: 'Quiet Reading Room', capacity: 20 },
  { name: 'Computer Lab', capacity: 12 },
  { name: 'Meeting Room', capacity: 10 },
];

async function main() {
  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: { capacity: space.capacity },
      create: space,
    });
  }
  console.log(`Seeded ${spaces.length} spaces`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
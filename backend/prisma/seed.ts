import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const email = process.env.RECRUITER_EMAIL?.trim().toLowerCase();
  const password = process.env.RECRUITER_PASSWORD;
  const displayName = process.env.RECRUITER_DISPLAY_NAME;

  if (!email || !password || !displayName) {
    console.error(
      'Seed error: missing required environment variables — ' +
      'RECRUITER_EMAIL, RECRUITER_PASSWORD, and RECRUITER_DISPLAY_NAME must all be set.'
    );
    process.exit(1);
  }

  const password_hash = await bcrypt.hash(password, 12);

  const recruiterUser = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      password_hash,
      role: 'recruiter',
      display_name: displayName
    },
    update: {
      password_hash,
      role: 'recruiter',
      display_name: displayName
    }
  });

  console.log(`Recruiter user seeded: ${recruiterUser.email}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

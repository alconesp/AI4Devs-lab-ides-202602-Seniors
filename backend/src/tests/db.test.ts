import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Database Connection', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should connect to the database', async () => {
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    expect(result).toEqual([{ test: 1 }]);
  });

  it('should have all required tables', async () => {
    const tables = await prisma.$queryRaw`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('users', 'companies', 'candidate_profiles', 'recruiter_profiles', 'work_experience', 'documents', 'jobs', 'applications', 'interviews')
    `;

    const tableNames = (tables as any[]).map(row => row.table_name).sort();
    const expectedTables = ['applications', 'candidate_profiles', 'companies', 'documents', 'interviews', 'jobs', 'recruiter_profiles', 'users', 'work_experience'].sort();

    expect(tableNames).toEqual(expectedTables);
  });
});

describe('Basic CRUD Operations', () => {
  let testUserId: string;
  let testCompanyId: string;

  afterAll(async () => {
    // Clean up test data
    if (testUserId) await prisma.user.delete({ where: { id: testUserId } }).catch(() => {});
    if (testCompanyId) await prisma.company.delete({ where: { id: testCompanyId } }).catch(() => {});
    await prisma.$disconnect();
  });

  it('should create a user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        role: 'candidate',
      },
    });
    testUserId = user.id;
    expect(user.email).toBe('test@example.com');
    expect(user.role).toBe('candidate');
  });

  it('should read a user', async () => {
    const user = await prisma.user.findUnique({
      where: { id: testUserId },
    });
    expect(user?.email).toBe('test@example.com');
  });

  it('should update a user', async () => {
    const updatedUser = await prisma.user.update({
      where: { id: testUserId },
      data: { email: 'updated@example.com' },
    });
    expect(updatedUser.email).toBe('updated@example.com');
  });

  it('should create a company', async () => {
    const company = await prisma.company.create({
      data: {
        name: 'Test Company',
        website: 'https://test.com',
      },
    });
    testCompanyId = company.id;
    expect(company.name).toBe('Test Company');
  });

  it('should handle foreign key relationships', async () => {
    const candidateProfile = await prisma.candidateProfile.create({
      data: {
        id: testUserId, // Same as user id
        first_name: 'John',
        last_name: 'Doe',
      },
    });
    expect(candidateProfile.first_name).toBe('John');
  });
});
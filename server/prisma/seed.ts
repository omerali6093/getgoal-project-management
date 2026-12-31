import { PrismaClient, Department } from '@prisma/client'
import bcrypt from 'bcrypt'

const db = new PrismaClient()
async function main () {
  const password = process.env.SEED_PASSWORD
  if (!password || password.length < 10)
    throw new Error('Set SEED_PASSWORD (10+ characters)')
  const passwordHash = await bcrypt.hash(password, 12)
  const people: [string, string, Department | null][] = [
    ['Manager', 'manager@teamflow.local', null],
    ['Ahsan Khan', 'video@teamflow.local', 'VIDEO'],
    ['Designer', 'design@teamflow.local', 'DESIGN'],
    ['Sales', 'sales@teamflow.local', 'SALES']
  ]
  for (const [name, email, department] of people) {
    await db.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        department,
        passwordHash,
        role: department ? 'EMPLOYEE' : 'MANAGER'
      }
    })
  }
}
main().finally(() => db.$disconnect())

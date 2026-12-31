import { Router } from 'express'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { db } from '../database/db'
import { authenticate, requireRole } from '../middlewares/auth'
import { HttpError } from '../services/auth'

const text = z.string().trim().min(1).max(5000)
const dates = { startDate: z.coerce.date(), deadline: z.coerce.date() }
const ordered = (v: { startDate: Date; deadline: Date }) =>
  v.deadline >= v.startDate
const ids = z.array(z.string()).min(1)
const projectSchema = z
  .object({
    title: text,
    client: text,
    description: text,
    memberIds: ids,
    ...dates
  })
  .refine(ordered)
const taskSchema = z
  .object({
    title: text,
    description: text,
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    assigneeIds: ids,
    ...dates
  })
  .refine(ordered)
const userSchema = z.object({
  name: text,
  email: z.string().email(),
  password: z.string().min(10).max(72),
  department: z.enum(['DESIGN', 'VIDEO', 'SALES'])
})
const safe = {
  id: true,
  name: true,
  email: true,
  role: true,
  department: true
} as const

async function employees (list: string[]) {
  const unique = [...new Set(list)]
  const count = await db.user.count({
    where: { id: { in: unique }, isActive: true, role: 'EMPLOYEE' }
  })
  if (count !== unique.length)
    throw new HttpError(400, 'Choose active employees only')
  return unique
}

export const workRouter = Router()
workRouter.use(authenticate)
const manager = requireRole('MANAGER')

workRouter.get('/users', manager, async (_req, res) => {
  res.json({
    data: await db.user.findMany({ select: safe, orderBy: { name: 'asc' } })
  })
})
workRouter.post('/users', manager, async (req, res) => {
  const { password, ...user } = userSchema.parse(req.body)
  if (await db.user.findUnique({ where: { email: user.email } }))
    throw new HttpError(409, 'That email is already in use')
  res
    .status(201)
    .json({
      data: await db.user.create({
        data: { ...user, passwordHash: await bcrypt.hash(password, 12) },
        select: safe
      })
    })
})
workRouter.get('/projects', async (_req, res) => {
  const { id, role } = res.locals.user
  res.json({
    data: await db.project.findMany({
      where: role === 'MANAGER' ? {} : { members: { some: { userId: id } } },
      orderBy: { deadline: 'asc' },
      take: 100
    })
  })
})
workRouter.post('/projects', manager, async (req, res) => {
  const { memberIds, ...data } = projectSchema.parse(req.body)
  const members = await employees(memberIds)
  res
    .status(201)
    .json({
      data: await db.project.create({
        data: {
          ...data,
          members: { create: members.map(userId => ({ userId })) }
        }
      })
    })
})
workRouter.get('/projects/:id', async (req, res) => {
  const { id, role } = res.locals.user
  const own = role === 'MANAGER' ? {} : { assignees: { some: { userId: id } } }
  const project = await db.project.findFirst({
    where: {
      id: String(req.params.id),
      ...(role === 'MANAGER' ? {} : { members: { some: { userId: id } } })
    },
    include: {
      members: { include: { user: { select: { id: true, name: true } } } },
      tasks: {
        where: own,
        orderBy: { deadline: 'asc' },
        include: {
          assignees: { include: { user: { select: { id: true, name: true } } } }
        }
      }
    }
  })
  if (!project) throw new HttpError(404, 'Project not found')
  res.json({ data: project })
})
workRouter.post('/projects/:id/tasks', manager, async (req, res) => {
  const { assigneeIds, ...data } = taskSchema.parse(req.body)
  const projectId = String(req.params.id)
  const people = await employees(assigneeIds)
  const members = await db.projectMember.count({
    where: { projectId, userId: { in: people } }
  })
  if (members !== people.length)
    throw new HttpError(400, 'Assignees must be project members')
  const task = await db.task.create({
    data: {
      ...data,
      projectId,
      assignees: { create: people.map(userId => ({ userId })) },
      activity: {
        create: {
          actorId: res.locals.user.id,
          action: 'Task created and assigned'
        }
      }
    }
  })
  res.status(201).json({ data: task })
})
workRouter.post('/tasks/:id/start', async (req, res) => {
  const id = String(req.params.id),
    userId: string = res.locals.user.id
  const { count } = await db.task.updateMany({
    where: {
      id,
      status: { in: ['ASSIGNED', 'REVISION_REQUIRED'] },
      assignees: { some: { userId } }
    },
    data: { status: 'IN_PROGRESS' }
  })
  if (!count) throw new HttpError(404, 'Task not found or already started')
  await db.activityLog.create({
    data: { taskId: id, actorId: userId, action: 'Started work' }
  })
  res.json({ data: true })
})

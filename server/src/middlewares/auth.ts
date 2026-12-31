import type { RequestHandler } from 'express'
import type { Role } from '@prisma/client'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { db } from '../database/db'
import { HttpError } from '../services/auth'

export const authenticate: RequestHandler = async (req, res, next) => {
  let id: string
  try {
    const payload = jwt.verify(
      req.headers.authorization?.replace('Bearer ', '') ?? '',
      env.JWT_SECRET,
      { algorithms: ['HS256'] }
    )
    id = String(payload.sub)
  } catch {
    throw new HttpError(401, 'Sign in again')
  }
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, role: true, isActive: true }
  })
  if (!user?.isActive) throw new HttpError(401, 'Sign in again')
  res.locals.user = user
  next()
}

export const requireRole =
  (role: Role): RequestHandler =>
  (_req, res, next) => {
    if (res.locals.user?.role !== role)
      throw new HttpError(403, 'You don’t have access')
    next()
  }

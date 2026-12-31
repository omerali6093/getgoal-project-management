import { Router, type Response, type CookieOptions } from 'express'
import rateLimit from 'express-rate-limit'
import { env } from '../config/env'
import { authenticate } from '../middlewares/auth'
import * as auth from '../services/auth'
import { loginSchema, registerSchema } from '../validators/auth'

const cookie: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.NODE_ENV === 'production',
  path: '/api/auth'
}
const send = (
  res: Response,
  { refreshToken, ...data }: Awaited<ReturnType<typeof auth.login>>
) =>
  res
    .cookie('refresh', refreshToken, { ...cookie, maxAge: auth.REFRESH_MS })
    .json({ success: true, data })

export const authRouter = Router()
authRouter.post(
  '/login',
  rateLimit({ windowMs: 15 * 60_000, limit: 10 }),
  async (req, res) => {
    const { email, password } = loginSchema.parse(req.body)
    send(res, await auth.login(email, password))
  }
)
authRouter.post(
  '/register',
  rateLimit({ windowMs: 15 * 60_000, limit: 5 }),
  async (req, res) => {
    const { name, email, password } = registerSchema.parse(req.body)
    send(res.status(201), await auth.register(name, email, password))
  }
)
authRouter.post('/refresh', async (req, res) => {
  send(res, await auth.refresh(req.cookies.refresh ?? ''))
})
authRouter.post('/logout', async (req, res) => {
  await auth.logout(req.cookies.refresh ?? '')
  res.clearCookie('refresh', cookie).json({ success: true })
})
authRouter.get('/me', authenticate, (_req, res) => {
  res.json({ success: true, data: res.locals.user })
})

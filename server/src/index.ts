<<<<<<< HEAD
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "./config/env";
import { authRouter } from "./routes/auth";
import { HttpError } from "./services/auth";

const app = express();
app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }), express.json(), cookieParser());
app.use("/api/auth", authRouter);
=======
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { env } from './config/env'
import { authRouter } from './routes/auth'
import { workRouter } from './routes/work'
import { HttpError } from './services/auth'

const app = express()
app.use(
  cors({ origin: env.WEB_ORIGIN, credentials: true }),
  express.json(),
  cookieParser()
)
app.use('/api/auth', authRouter)
app.use('/api', workRouter)
>>>>>>> bc0ad42 (mm)

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status =
    err instanceof ZodError ? 400 : err instanceof HttpError ? err.status : 500
  if (status === 500) console.error(err)
  const message =
    err instanceof HttpError
      ? err.message
      : status === 400
      ? 'Check the details and try again'
      : 'Something went wrong'
  res.status(status).json({ success: false, error: message })
}
app.use(onError)
app.listen(env.PORT, () => console.log(`API is working on PORT :${env.PORT}`))

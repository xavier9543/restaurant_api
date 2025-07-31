import { z } from 'zod';
import 'dotenv/config';

interface Envs {
  PORT: number;
  JWT_SECRET: string;
  DATABASE_URL: string;
}

const envSchema = z.object({
  PORT: z.coerce.number({
    message: 'PORT es requerido'
  }).positive({ message: 'PORT debe ser un número positivo' }),

  JWT_SECRET: z.string({
    message: 'JWT_SECRET es requerido',
  }).min(1, 'JWT_SECRET no puede estar vacío'),

  DB_USER: z.string({ message: 'DB_USER es requerido' }),
  DB_PASS: z.string({ message: 'DB_PASS es requerido' }),
  DB_HOST: z.string({ message: 'DB_HOST es requerido' }),
  DB_PORT: z.coerce.number({ message: 'DB_PORT es requerido' }),
  DB_NAME: z.string({ message: 'DB_NAME es requerido' }),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Error en la validación de variables de entorno:\n');

  const formatted = parsed.error.format();

  Object.entries(formatted).forEach(([key, value]) => {
    if (key !== "_errors") {
      console.error(`🔸 ${key}: ${(value as z.ZodFormattedError<any>)._errors?.join(', ')}`);
    } else {
      console.error(`🔸 ${key}: ${(value as z.ZodFormattedError<any>)._errors?.join(', ')}`);
    }
  });

  process.exit(1);
}

const {
  PORT,
  JWT_SECRET,
  DB_USER,
  DB_PASS,
  DB_HOST,
  DB_PORT,
  DB_NAME
} = parsed.data;

// Construir la DATABASE_URL dinámicamente
const DATABASE_URL = `postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

export const envs: Envs = {
  PORT,
  JWT_SECRET,
  DATABASE_URL,
};

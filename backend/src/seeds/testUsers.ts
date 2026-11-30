import { ADMIN_ROLE, DEFAULT_ROLE, type Role } from '@coleradar/shared';
import { database } from '../config/db.js';
import { env } from '../config/env.js';

interface TestUser {
  name: string;
  email: string;
  password: string | undefined;
  passwordVariable: string;
  role: Role;
}

const TEST_ADMIN: TestUser = {
  name: 'Admin de prueba',
  email: 'admin@coleradar.com',
  password: env.SEED_ADMIN_PASSWORD,
  passwordVariable: 'SEED_ADMIN_PASSWORD',
  role: ADMIN_ROLE,
};

const TEST_USER: TestUser = {
  name: 'Usuario de prueba',
  email: 'usuario@coleradar.com',
  password: env.SEED_USER_PASSWORD,
  passwordVariable: 'SEED_USER_PASSWORD',
  role: DEFAULT_ROLE,
};

async function createUser(name: string, email: string, password: string): Promise<string> {
  // Better Auth crea sus índices en segundo plano al cargarse. Se importa solo cuando hace falta
  // para que el seed no cierre la conexión con esa tarea a medias.
  const { auth } = await import('../config/auth.js');
  const { user } = await auth.api.signUpEmail({ body: { name, email, password } });
  return user.id;
}

/** Crea el usuario si no existe y le asigna el rol. Devuelve su id. */
async function ensureUser({ name, email, password, passwordVariable, role }: TestUser): Promise<string> {
  if (!password) throw new Error(`Falta ${passwordVariable} en el .env`);

  const users = database.collection('user');
  const existing = await users.findOne({ email });
  const id = existing ? existing._id.toString() : await createUser(name, email, password);

  // Better Auth no deja elegir el rol al registrarse, así que se asigna directo en la base.
  await users.updateOne({ email }, { $set: { role } });
  console.log(`${existing ? 'Ya existía' : 'Creado'}: ${email} (${role})`);
  return id;
}

/** Usuarios de prueba para la corrección: uno admin y uno user. */
export async function seedTestUsers(): Promise<{ adminId: string }> {
  const adminId = await ensureUser(TEST_ADMIN);
  await ensureUser(TEST_USER);
  return { adminId };
}

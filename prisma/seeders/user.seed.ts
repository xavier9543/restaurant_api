// prisma/seeders/user.seed.ts

import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding users...');

  // Obtener todas las opciones y permisos
  const options = await prisma.option.findMany({
    include: {
      permissions: true,
    },
  });

  if (options.length === 0) {
    console.log('⚠️ No hay opciones ni permisos en la base de datos. Ejecute primero el seeder de opciones.');
    return;
  }

  // Verificar si ya existe un usuario admin
  const existingAdmin = await prisma.user.findFirst({
    where: {
      email: 'admin@restaurant.com',
    },
    include: {
      options: true,
    },
  });

  let adminUser;
  if (!existingAdmin) {
    // Crear usuario admin
    adminUser = await prisma.user.create({
      data: {
        fullName: 'Carlos Administrador',
        email: 'admin@restaurant.com',
        password: await bcrypt.hash('Admin123', 10),
        role: Role.ADMIN,
        isActive: true,
      },
    });
    console.log('✅ Usuario admin creado');
  } else {
    adminUser = existingAdmin;
    console.log('ℹ️ El usuario admin ya existe');
  }

  // Asignar todas las opciones con todos los permisos al admin
  for (const option of options) {
    // Verificar si el usuario ya tiene esta opción asignada
    const existingUserOption = existingAdmin?.options.find(
      (uo) => uo.optionId === option.id
    );

    if (!existingUserOption) {
      // Obtener todos los permisos disponibles para esta opción
      const permissionActions = option.permissions.map((p) => p.action);

      await prisma.userOption.create({
        data: {
          userId: adminUser.id,
          optionId: option.id,
          permissions: permissionActions,
        },
      });
      console.log(`✅ Opción ${option.name} asignada al admin con todos los permisos`);
    }
  }

  // Verificar si ya existe un usuario mesero
  const existingWaiter = await prisma.user.findFirst({
    where: {
      email: 'mesero@restaurant.com',
    },
    include: {
      options: true,
    },
  });

  let waiterUser;
  if (!existingWaiter) {
    // Crear usuario mesero
    waiterUser = await prisma.user.create({
      data: {
        fullName: 'Pedro Mesero',
        email: 'mesero@restaurant.com',
        password: await bcrypt.hash('Mesero123', 10),
        role: Role.WAITER,
        isActive: true,
      },
    });
    console.log('✅ Usuario mesero creado');
  } else {
    waiterUser = existingWaiter;
    console.log('ℹ️ El usuario mesero ya existe');
  }

  // Asignar opciones con permisos específicos al mesero
  // Productos: solo lectura
  const productsOption = options.find(option => option.name === 'Productos');
  if (productsOption) {
    // Verificar si el usuario ya tiene esta opción asignada
    const existingUserOption = existingWaiter?.options.find(
      (uo) => uo.optionId === productsOption.id
    );

    if (!existingUserOption) {
      await prisma.userOption.create({
        data: {
          userId: waiterUser.id,
          optionId: productsOption.id,
          permissions: ['READ'],
        },
      });
      console.log(`✅ Opción ${productsOption.name} asignada al mesero con permisos de lectura`);
    }
  }

  // Órdenes: lectura, creación y actualización
  const ordersOption = options.find(option => option.name === 'Órdenes');
  if (ordersOption) {
    // Verificar si el usuario ya tiene esta opción asignada
    const existingUserOption = existingWaiter?.options.find(
      (uo) => uo.optionId === ordersOption.id
    );

    if (!existingUserOption) {
      await prisma.userOption.create({
        data: {
          userId: waiterUser.id,
          optionId: ordersOption.id,
          permissions: ['READ', 'CREATE', 'UPDATE'],
        },
      });
      console.log(`✅ Opción ${ordersOption.name} asignada al mesero con permisos de lectura, creación y actualización`);
    }
  }

  console.log('✅ Seeding users completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
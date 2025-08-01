// prisma/seeders/option.seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding options and permissions...');

  // Crear opciones de menú
  const productsOption = await createOptionIfNotExists({
    name: 'Productos',
    path: '/products',
    icon: 'Package', // Material icon name
  });

  const ordersOption = await createOptionIfNotExists({
    name: 'Órdenes',
    path: '/orders',
    icon: 'ShoppingCart', // Material icon name
  });

  const usersOption = await createOptionIfNotExists({
    name: 'Usuarios',
    path: '/users',
    icon: 'Users', // Material icon name
  });

  const dashboard = await createOptionIfNotExists({
    name: 'Dashboard',
    path: '/dashboard',
    icon: 'BarChart3'
  })

  // Crear permisos para cada opción
  const actions = ['CREATE', 'READ', 'UPDATE', 'DELETE'];
  
  for (const option of [productsOption, ordersOption, usersOption, dashboard]) {
    for (const action of actions) {
      await createPermissionIfNotExists({
        action,
        optionId: option.id,
      });
    }
  }

  console.log('✅ Seeding options and permissions completed!');
}

async function createOptionIfNotExists(optionData: { name: string; path: string; icon: string }) {
  const existingOption = await prisma.option.findUnique({
    where: { name: optionData.name },
  });

  if (existingOption) {
    console.log(`ℹ️ Option ${optionData.name} already exists`);
    return existingOption;
  }

  const newOption = await prisma.option.create({
    data: optionData,
  });

  console.log(`✅ Option ${optionData.name} created`);
  return newOption;
}

async function createPermissionIfNotExists(permissionData: { action: string; optionId: string }) {
  const existingPermission = await prisma.permission.findFirst({
    where: {
      action: permissionData.action,
      optionId: permissionData.optionId,
    },
  });

  if (existingPermission) {
    console.log(`ℹ️ Permission ${permissionData.action} already exists for option ${permissionData.optionId}`);
    return existingPermission;
  }

  const newPermission = await prisma.permission.create({
    data: permissionData,
  });

  console.log(`✅ Permission ${permissionData.action} created for option ${permissionData.optionId}`);
  return newPermission;
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
// prisma/seed.ts

import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando proceso de seeding...');

  try {
    // Ejecutar el seeder de opciones primero
    console.log('🔄 Ejecutando seeder de opciones...');
    await execPromise('npx ts-node prisma/seeders/option.seed.ts');

    // Luego ejecutar el seeder de usuarios
    console.log('🔄 Ejecutando seeder de usuarios...');
    await execPromise('npx ts-node prisma/seeders/user.seed.ts');

    // Finalmente ejecutar el seeder de productos si existe
    console.log('🔄 Ejecutando seeder de productos...');
    await execPromise('npx ts-node prisma/seeders/product.seed.ts');

    console.log('✅ Proceso de seeding completado con éxito!');
  } catch (error) {
    console.error('❌ Error durante el proceso de seeding:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error('❌ Error general durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
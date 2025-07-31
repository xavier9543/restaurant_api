# restaurant_api node 20.x

1. Clonar proyecto
2. ```npm install```
3. Clonar el archivo ```.env.template``` y renombrarlo a ```.env```
4. Cambiar las variables de entorno
5. Levantar la base de datos
```
docker-compose up -d
```
6. Levantar Prisma
```
npm run prisma:push
```
7. Generar Prisma Client
```
npm run prisma:generate
```
8. Seedear la base de datos
```
npm run prisma:seed:product
```
9. Levantar: ```npm run start:dev```


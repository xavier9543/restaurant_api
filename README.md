# restaurant_api node 20.x



1. Clonar proyecto
nota.

todos estos pasos que siguen los podemos ahorrar con este comando de docker 
 ```
 docker-compose up --build
 
 ```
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
npm run prisma:seed
```
9. Levantar: 
```npm run start:dev```

10. informacion del usuario administrador inicial 
correo: admin@restaurant.com
contraseña:Admin123



import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DbService } from '../db/db.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { MenuItem } from './interfaces/menu-item.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly dbService: DbService,
    private readonly jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const { password, ...userData } = createUserDto;

    // Verificar si el usuario ya existe
    const existingUser = await this.dbService.user.findUnique({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new UnauthorizedException('El correo ya está registrado');
    }

    // Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear el usuario
    const user = await this.dbService.user.create({
      data: {
        ...userData,
        password: hashedPassword,
      },
    });

    // Asignar opciones y permisos según el rol
    await this.assignOptionsToUser(user.id, user.role);

    // Generar el JWT
    const token = this.getJwtToken({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });

    // Obtener el menú y permisos desde la base de datos
    const userWithOptions = await this.dbService.user.findUnique({
      where: { id: user.id },
      include: {
        options: {
          include: {
            option: true,
          },
        },
      },
    });

    // Transformar las opciones de usuario a formato MenuItem
    const menu: MenuItem[] = userWithOptions?.options ? userWithOptions.options.map(userOption => ({
      name: userOption.option.name,
      path: userOption.option.path,
      permissions: userOption.permissions,
    })) : [];

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      token,
      menu,
    };
  }

  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Buscar el usuario
    const user = await this.dbService.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar que el usuario esté activo
    if (!user.isActive) {
      throw new UnauthorizedException('Usuario inactivo. Contacte al administrador.');
    }

    // Verificar la contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Generar el JWT
    const token = this.getJwtToken({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });

    // Obtener el menú y permisos desde la base de datos
    const userWithOptions = await this.dbService.user.findUnique({
      where: { id: user.id },
      include: {
        options: {
          include: {
            option: true,
          },
        },
      },
    });

    // Transformar las opciones de usuario a formato MenuItem
    const menu: MenuItem[] = userWithOptions?.options ? userWithOptions.options.map(userOption => ({
      name: userOption.option.name,
      path: userOption.option.path,
      icon: userOption.option.icon,
      permissions: userOption.permissions,
    })) : [];

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      token,
      menu,
    };
  }

  async validateUser(payload: JwtPayload) {
    const { id } = payload;

    const user = await this.dbService.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new UnauthorizedException('Token no válido');
    }

    return user;
  }

  private getJwtToken(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }

  private async assignOptionsToUser(userId: string, role: string) {
    // Obtener todas las opciones disponibles
    const options = await this.dbService.option.findMany({
      include: {
        permissions: true,
      },
    });

    if (role === 'ADMIN') {
      // Asignar todas las opciones con todos los permisos al admin
      for (const option of options) {
        const permissionActions = option.permissions.map(p => p.action);
        await this.dbService.userOption.create({
          data: {
            userId,
            optionId: option.id,
            permissions: permissionActions,
          },
        });
      }
    } else if (role === 'WAITER') {
      // Asignar opciones específicas al mesero
      // Productos: solo lectura
      const productsOption = options.find(option => option.name === 'Productos');
      if (productsOption) {
        await this.dbService.userOption.create({
          data: {
            userId,
            optionId: productsOption.id,
            permissions: ['READ'],
          },
        });
      }

      // Órdenes: lectura, creación y actualización
      const ordersOption = options.find(option => option.name === 'Órdenes');
      if (ordersOption) {
        await this.dbService.userOption.create({
          data: {
            userId,
            optionId: ordersOption.id,
            permissions: ['READ', 'CREATE', 'UPDATE'],
          },
        });
      }
    }
  }

  async findAllUsers() {


    // Obtener los usuarios con paginación
    const users = await this.dbService.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Obtener el total de usuarios para la paginación
    const total = await this.dbService.user.count();

    return {
      data: users,
    };
  }

  async updateUserStatus(userId: string, isActive: boolean) {
    // Verificar si el usuario existe
    const user = await this.dbService.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, email: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    // Actualizar el estado del usuario
    const updatedUser = await this.dbService.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }
}
import { Role } from '@prisma/client';

export interface MenuItem {
  name: string;
  path: string;
  permissions: string[];
}

export interface MenuConfig {
  [key: string]: MenuItem[];
}

export const menuConfig: MenuConfig = {
  [Role.ADMIN]: [
    {
      name: 'Productos',
      path: '/products',
      permissions: ['READ', 'CREATE', 'UPDATE', 'DELETE'],
    },
    {
      name: 'Órdenes',
      path: '/orders',
      permissions: ['READ', 'CREATE', 'UPDATE', 'DELETE'],
    },
    {
      name: 'Usuarios',
      path: '/users',
      permissions: ['READ', 'CREATE', 'UPDATE', 'DELETE'],
    },
  ],
  [Role.WAITER]: [
    {
      name: 'Productos',
      path: '/products',
      permissions: ['READ'],
    },
    {
      name: 'Órdenes',
      path: '/orders',
      permissions: ['READ', 'CREATE', 'UPDATE'],
    },
  ],
};

export const getMenuByRole = (role: Role): MenuItem[] => {
  return menuConfig[role] || [];
};
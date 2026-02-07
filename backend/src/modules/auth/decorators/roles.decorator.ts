import { SetMetadata } from '@nestjs/common';
import { ROLES_KEY, RoleType } from '../guards/roles.guard';

export const Roles = (...roles: RoleType[]) => SetMetadata(ROLES_KEY, roles);

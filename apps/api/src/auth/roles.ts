import { SetMetadata } from "@nestjs/common";

// SUPER_ADMIN is always allowed. Any other role must be listed. No decorator = SUPER_ADMIN only (deny by default).
export const Roles = (...roles: string[]) => SetMetadata("roles", roles);

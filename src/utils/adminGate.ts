import { isEmpty } from "lodash-es";

/** 与 AuthGuard / SSO 中 privileger 字段一致 */
export type Privileger = {
  tower?: number;
  dev?: number;
  [key: string]: unknown;
};

export type AccessInfo = {
  privileger?: Privileger | null;
  permissions?: string[] | null;
  roles?: string[] | null;
};

function permissionList(info: AccessInfo | Privileger | null | undefined): string[] {
  if (!info || typeof info !== "object") return [];
  const permissions = (info as AccessInfo).permissions;
  return Array.isArray(permissions) ? permissions : [];
}

export function hasPermission(
  info: AccessInfo | Privileger | null | undefined,
  permission: string
): boolean {
  return permissionList(info).includes(permission);
}

/** 参考 router：!isEmpty(privilege) 才视为可进管理端 */
export function isPrivilegerEmpty(privileger: unknown): boolean {
  if (privileger == null) return true;
  if (typeof privileger !== "object") return true;
  return isEmpty(privileger);
}

export function getTowerPrivilege(privileger: unknown): number {
  const t = (privileger as Privileger)?.tower;
  return typeof t === "number" ? t : 0;
}

export function canEnterAdmin(privileger: unknown, access?: AccessInfo | null): boolean {
  return !isPrivilegerEmpty(privileger) || permissionList(access).length > 0;
}

/** 发塔：全站发塔员 tower >= 2，或自助发塔员 */
export function canEnterAddTower(privileger: unknown, access?: AccessInfo | null): boolean {
  return getTowerPrivilege(privileger) >= 2 || hasPermission(access ?? (privileger as AccessInfo), "tower.publish_own") || hasPermission(access ?? (privileger as AccessInfo), "tower.publish_any");
}

export function canPublishAnyTower(privileger: unknown, access?: AccessInfo | null): boolean {
  return getTowerPrivilege(privileger) >= 2 || hasPermission(access ?? (privileger as AccessInfo), "tower.publish_any");
}

/** 管理端：自助更新审核需 tower >= 1 */
export function canEnterAuditUpdate(privileger: unknown): boolean {
  return getTowerPrivilege(privileger) >= 1;
}

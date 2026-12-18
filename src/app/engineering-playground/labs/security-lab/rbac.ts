export const ROLES = ['admin', 'analyst', 'operator', 'user'] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = ['dashboard.view', 'request.view', 'request.create', 'request.approve', 'report.export', 'user.manage', 'settings.edit', 'audit.view'] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type Matrix = Record<Role, Permission[]>;

export const DEFAULT_MATRIX: Matrix = {
  admin: [...PERMISSIONS],
  analyst: ['dashboard.view', 'request.view', 'request.approve', 'report.export'],
  operator: ['dashboard.view', 'request.view', 'request.create'],
  user: ['request.create'],
};

// #region snippet:rbac
export const can = (matrix: Matrix, role: Role, permission: Permission): boolean => matrix[role].includes(permission);

export function setPermission(matrix: Matrix, role: Role, permission: Permission, allowed: boolean): Matrix {
  const rest = matrix[role].filter((p) => p !== permission);
  return { ...matrix, [role]: allowed ? PERMISSIONS.filter((p) => p === permission || rest.includes(p)) : rest };
}

export interface Attempt {
  /** A tela mostrou o botão? */
  visible: boolean;
  /** Código que o servidor simulado devolve */
  status: 200 | 403;
  /** Executou sem ter permissão: falha de controle de acesso */
  breach: boolean;
}

/** Esconder o botão não protege nada: quem decide é a verificação no servidor */
export function attempt(matrix: Matrix, role: Role, permission: Permission, backendChecks: boolean): Attempt {
  const allowed = can(matrix, role, permission);
  const status = allowed || !backendChecks ? 200 : 403;
  return { visible: allowed, status, breach: !allowed && status === 200 };
}
// #endregion

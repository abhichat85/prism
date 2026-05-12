export const OPERATOR_ROLES = ['admin', 'editor'] as const;
export type OperatorRole = (typeof OPERATOR_ROLES)[number];

export function isOperator(role: string | undefined | null): role is OperatorRole {
  return typeof role === 'string' && (OPERATOR_ROLES as readonly string[]).includes(role);
}

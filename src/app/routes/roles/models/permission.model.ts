
export interface Permission {
  type: string;
  value: boolean;
}

export interface RolePermissionData {
  id: number;
  resultPermissions: Permission[];
}

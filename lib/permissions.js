
export const ROLE_PERMISSIONS = {
  admin: [
    "dashboard.view",

    "members.view",
    "members.create",
    "members.update",
    "members.delete",

    "users.view",
    "users.create",
    "users.update",
    "users.delete",

    "trainers.view",
    "trainers.create",
    "trainers.update",
    "trainers.delete",

    "memberships.view",
    "memberships.create",
    "memberships.update",
    "memberships.delete",

    

    "settings.view",
    "settings.update",
  ],

  trainer: [
    "dashboard.view",
    "trainers.view",
    "memberships.view",
  ],

  member: [
    "dashboard.view",
    "trainers.view",
    "memberships.view",
  ],
};

export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

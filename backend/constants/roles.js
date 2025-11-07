export const ROLES = {
  STUDENT: "student",
  OWNER: "owner",
  ADMIN: "admin",
};

export const isValidRole = (role) => {
  return Object.values(ROLES).includes(role);
};


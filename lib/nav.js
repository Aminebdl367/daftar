// Pages each role can open, in menu order. On phones the first four sit in the bottom bar.
export const NAV = {
  owner: ["dashboard", "students", "attendance", "payments", "groups", "teachers", "expenses", "staff", "settings"],
  receptionist: ["dashboard", "students", "attendance", "payments", "groups", "settings"],
  teacher: ["dashboard", "attendance", "settings"],
};
// Pages reached from a button inside another page, not from the menu.
export const EXTRA = {
  owner: ["cards"],
  receptionist: ["cards"],
  teacher: [],
};

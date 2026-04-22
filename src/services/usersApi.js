import apiClient from "@/lib/apiClient";
import { mockUsers } from "@/data/mockData";
import { DEMO_ACCOUNTS, isDemoAuthActive } from "@/services/authApiAxios";

function cloneUser(user) {
  return { ...user };
}

const demoUserSeed = [
  {
    id: "demo-admin",
    name: DEMO_ACCOUNTS.admin.name,
    email: DEMO_ACCOUNTS.admin.email,
    role: "admin",
    active: true,
    lastLogin: "2026-04-22 09:00",
  },
  {
    id: "demo-journaliste",
    name: DEMO_ACCOUNTS.journaliste.name,
    email: DEMO_ACCOUNTS.journaliste.email,
    role: "journaliste",
    active: true,
    lastLogin: "2026-04-22 09:05",
  },
  ...mockUsers.map((user) => ({
    ...user,
    role: normalizeRole(user.role),
  })),
];

let demoUsers = demoUserSeed.map(cloneUser);

function getDemoUsers() {
  return demoUsers.map(cloneUser);
}

function upsertDemoUser(nextUser) {
  demoUsers = [
    ...demoUsers.filter((user) => user.id !== nextUser.id),
    cloneUser(nextUser),
  ];
}

function normalizeUser(item) {
  return {
    id: item.id ?? item.user_id ?? item.uuid ?? crypto.randomUUID(),
    name: item.name ?? item.full_name ?? item.username ?? "-",
    email: item.email ?? "-",
    role: item.role ?? "journaliste",
    active: typeof item.active === "boolean" ? item.active : true,
    lastLogin: item.last_login ?? item.lastLogin ?? "—",
  };
}

function normalizeRole(roleValue) {
  const value = String(roleValue ?? "").trim().toLowerCase();
  if (value === "admin") return "admin";
  if (value === "journaliste") return "journaliste";
  if (value === "editor") return "journaliste";
  if (value === "viewer") return "journaliste";
  return "journaliste";
}

function extractEmailSent(data) {
  if (typeof data?.email_sent === "boolean") return data.email_sent;
  if (typeof data?.emailSent === "boolean") return data.emailSent;
  if (typeof data?.mail_sent === "boolean") return data.mail_sent;
  if (typeof data?.mailSent === "boolean") return data.mailSent;
  return null;
}

export async function getUsers() {
  if (isDemoAuthActive()) {
    return getDemoUsers();
  }

  const { data } = await apiClient.get("/users");
  const list = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
  return list.map(normalizeUser);
}

export async function createUser(payload) {
  if (isDemoAuthActive()) {
    const nextUser = normalizeUser({
      id: `demo-${crypto.randomUUID()}`,
      name: payload.name,
      email: payload.email,
      role: normalizeRole(payload.role),
      active: true,
      lastLogin: "—",
    });

    upsertDemoUser(nextUser);

    return {
      data: nextUser,
      emailSent: true,
    };
  }

  const { data } = await apiClient.post("/users", {
    ...payload,
    role: normalizeRole(payload.role),
  });

  return {
    data,
    emailSent: extractEmailSent(data),
  };
}

export async function deleteUser(userId) {
  if (isDemoAuthActive()) {
    demoUsers = demoUsers.filter((user) => user.id !== userId);
    return { deleted: true, userId };
  }

  const { data } = await apiClient.delete(`/users/${userId}`);
  return data;
}

export async function setUserActive(userId, active) {
  if (isDemoAuthActive()) {
    demoUsers = demoUsers.map((user) => (user.id === userId ? { ...user, active } : user));
    return { id: userId, active };
  }

  const { data } = await apiClient.patch(`/users/${userId}/status`, { active });
  return data;
}

export async function changeUserPassword(userId, password) {
  if (isDemoAuthActive()) {
    return { id: userId, passwordUpdated: true, passwordLength: password?.length ?? 0 };
  }

  const { data } = await apiClient.patch(`/users/${userId}/password`, { password });
  return data;
}

export async function createUsersFromExcel(users) {
  const results = [];

  for (const user of users) {
    try {
      const result = await createUser(user);
      results.push({ status: "fulfilled", value: result });
    } catch (error) {
      results.push({ status: "rejected", reason: error });
    }
  }

  const success = results.filter((entry) => entry.status === "fulfilled").map((entry) => entry.value);
  const failed = results.filter((entry) => entry.status === "rejected");
  const emailSentCount = success.filter((entry) => entry?.emailSent === true).length;

  return {
    total: users.length,
    successCount: success.length,
    failedCount: failed.length,
    emailSentCount,
    results,
  };
}

export async function importUsersExcel(file) {
  if (isDemoAuthActive()) {
    return {
      data: { imported_count: 0, email_sent: false },
      emailSent: null,
      importedCount: 0,
    };
  }

  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post("/users/import-excel", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  const emailSent = extractEmailSent(data);
  const importedCount =
    data?.imported_count ?? data?.created_count ?? data?.success_count ?? data?.count ?? null;

  return {
    data,
    emailSent,
    importedCount,
  };
}

export { normalizeRole, normalizeUser, extractEmailSent };

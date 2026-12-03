import { PrismaClient } from "@prisma/client";

export const GOOGLE_SHEETS_SETTING_KEY = "googleSheetsWebhookUrl";

export interface SheetCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
  lastLoginAt: string;
  loginCount: number;
  ordersCount: number;
  totalSpent: number;
  city: string;
  address: string;
  lastEvent?: string;
}

export async function getGoogleSheetsWebhookUrl(prisma: PrismaClient): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: GOOGLE_SHEETS_SETTING_KEY },
    });
    if (setting?.value) {
      const parsed = (() => {
        try {
          return JSON.parse(setting.value);
        } catch {
          return setting.value;
        }
      })();
      if (typeof parsed === "string" && parsed.trim()) {
        return parsed.trim();
      }
    }
  } catch {
    // Ignore DB lookup errors and fall back to env var
  }
  return (process.env.GOOGLE_SHEETS_WEBHOOK_URL || "").trim();
}

function formatCustomerRow(user: any, lastEvent?: string): SheetCustomerRow {
  const paidOrders = Array.isArray(user.orders)
    ? user.orders.filter((o: any) => o.status === "paid")
    : [];
  const totalSpent = paidOrders.reduce(
    (sum: number, o: any) => sum + (Number(o.amount) || 0),
    0
  );
  const latestOrderPhone =
    Array.isArray(user.orders) && user.orders.length > 0
      ? user.orders.find((o: any) => o.customerPhone)?.customerPhone || ""
      : "";
  const addresses = Array.isArray(user.addresses) ? user.addresses : [];
  const defaultAddr = addresses.find((a: any) => a.isDefault) || addresses[0];
  const cityParts = [defaultAddr?.city, defaultAddr?.state].filter(Boolean);
  const addrParts = [
    defaultAddr?.line1,
    defaultAddr?.line2,
    defaultAddr?.city,
    defaultAddr?.state,
    defaultAddr?.zip,
  ].filter(Boolean);

  return {
    id: user.id,
    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
    email: user.email,
    phone: user.phone || latestOrderPhone || "",
    joinedAt: (user.createdAt instanceof Date ? user.createdAt : new Date(user.createdAt)).toISOString(),
    lastLoginAt: (
      user.lastLoginAt
        ? user.lastLoginAt instanceof Date
          ? user.lastLoginAt
          : new Date(user.lastLoginAt)
        : user.updatedAt instanceof Date
          ? user.updatedAt
          : new Date(user.updatedAt)
    ).toISOString(),
    loginCount: typeof user.loginCount === "number" ? user.loginCount : 1,
    ordersCount: paidOrders.length,
    totalSpent: Math.round(totalSpent * 100) / 100,
    city: cityParts.join(", "),
    address: addrParts.join(", "),
    ...(lastEvent ? { lastEvent } : {}),
  };
}

async function postToWebhook(webhookUrl: string, payload: unknown): Promise<void> {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Google Sheets webhook HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
}

export async function syncCustomerToSheet(
  prisma: PrismaClient,
  identifier: { userId?: string | null; email?: string | null },
  event: "signup" | "login" | "profile_update" | "order"
): Promise<void> {
  try {
    const webhookUrl = await getGoogleSheetsWebhookUrl(prisma);
    if (!webhookUrl) return;

    let user = null;
    if (identifier.userId) {
      user = await prisma.user.findUnique({
        where: { id: identifier.userId },
        include: {
          addresses: true,
          orders: { orderBy: { createdAt: "desc" } },
        },
      });
    }
    if (!user && identifier.email) {
      user = await prisma.user.findUnique({
        where: { email: identifier.email.trim().toLowerCase() },
        include: {
          addresses: true,
          orders: { orderBy: { createdAt: "desc" } },
        },
      });
    }
    if (!user) return;

    const row = formatCustomerRow(user, event);
    await postToWebhook(webhookUrl, {
      mode: "upsert",
      event,
      customer: row,
    });
  } catch (err) {
    console.error("Google Sheets single customer sync failed (non-blocking):", err);
  }
}

export async function syncAllCustomersToSheet(
  prisma: PrismaClient
): Promise<{ synced: number }> {
  const webhookUrl = await getGoogleSheetsWebhookUrl(prisma);
  if (!webhookUrl) {
    throw new Error("Google Sheets Webhook URL is not configured yet.");
  }

  const users = await prisma.user.findMany({
    include: {
      addresses: true,
      orders: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "asc" },
  });

  const rows = users.map((u) => formatCustomerRow(u, "manual_sync"));
  await postToWebhook(webhookUrl, {
    mode: "sync_all",
    customers: rows,
  });
  return { synced: rows.length };
}

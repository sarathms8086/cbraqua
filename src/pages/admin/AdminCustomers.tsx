import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAdmin } from "@/contexts/AdminContext";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/price";
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  FileDown,
  Sheet,
  RefreshCw,
  CheckCircle2,
  Copy,
  ChevronDown,
  ChevronUp,
  Clock,
  LogIn,
} from "lucide-react";

const APPS_SCRIPT_CODE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var headers = [
    "Customer ID",
    "Name",
    "Email",
    "Phone",
    "Joined Date",
    "Last Login",
    "Login Count",
    "Paid Orders",
    "Total Spent (INR)",
    "City / State",
    "Full Address",
    "Last Event"
  ];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }

  var data = JSON.parse(e.postData.contents);
  var rowsToUpsert = data.mode === "sync_all" && Array.isArray(data.customers)
    ? data.customers
    : data.customer
      ? [data.customer]
      : [];

  var existingValues = sheet.getDataRange().getValues();
  var emailRowMap = {};
  for (var i = 1; i < existingValues.length; i++) {
    var rowEmail = String(existingValues[i][2] || "").trim().toLowerCase();
    if (rowEmail) emailRowMap[rowEmail] = i + 1;
  }

  rowsToUpsert.forEach(function (c) {
    var row = [
      c.id || "",
      c.name || "",
      c.email || "",
      c.phone || "",
      c.joinedAt || "",
      c.lastLoginAt || "",
      c.loginCount || 1,
      c.ordersCount || 0,
      c.totalSpent || 0,
      c.city || "",
      c.address || "",
      c.lastEvent || data.event || ""
    ];
    var key = String(c.email || "").trim().toLowerCase();
    var existingRowIndex = emailRowMap[key];
    if (existingRowIndex) {
      sheet.getRange(existingRowIndex, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
      emailRowMap[key] = sheet.getLastRow();
    }
  });

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, count: rowsToUpsert.length }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export default function AdminCustomers() {
  const { adminCustomers } = useAdmin();

  const [webhookUrl, setWebhookUrl] = useState("");
  const [configured, setConfigured] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    api.customers
      .getSheetConfig()
      .then((res) => {
        setWebhookUrl(res.webhookUrl || "");
        setConfigured(Boolean(res.configured));
      })
      .catch(() => {});
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setStatusMessage(null);
    try {
      const res = await api.customers.saveSheetConfig(webhookUrl.trim());
      setWebhookUrl(res.webhookUrl);
      setConfigured(res.configured);
      setStatusMessage({
        type: "ok",
        text: res.configured
          ? "Google Sheets webhook saved. New signups, logins, and orders will now sync automatically."
          : "Google Sheets auto-sync disabled.",
      });
    } catch (err: any) {
      setStatusMessage({
        type: "err",
        text: err?.message || "Failed to save webhook URL.",
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSyncAll = async () => {
    setSyncingSheet(true);
    setStatusMessage(null);
    try {
      const res = await api.customers.syncSheet();
      setStatusMessage({
        type: "ok",
        text: `Synced ${res.synced} customer record(s) to Google Sheets successfully.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: "err",
        text: err?.message || "Sync failed. Please verify your Apps Script Web App URL.",
      });
    } finally {
      setSyncingSheet(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Joined Date",
      "Last Login",
      "Login Count",
      "Paid Orders",
      "Total Orders",
      "Total Spent (INR)",
      "City / State",
      "Address",
    ];

    const rows = adminCustomers.map((c: any) => {
      const defaultAddr =
        c.addresses?.find((a: any) => a.isDefault) || c.addresses?.[0];
      const city = defaultAddr
        ? [defaultAddr.city, defaultAddr.state].filter(Boolean).join(", ")
        : "";
      const addr = defaultAddr
        ? [
            defaultAddr.line1,
            defaultAddr.line2,
            defaultAddr.city,
            defaultAddr.state,
            defaultAddr.zip,
          ]
            .filter(Boolean)
            .join(", ")
        : "";

      return [
        c.id,
        `${c.firstName || ""} ${c.lastName || ""}`.trim(),
        c.email,
        c.phone || "",
        c.createdAt ? new Date(c.createdAt).toISOString() : "",
        c.lastLoginAt ? new Date(c.lastLoginAt).toISOString() : "",
        c.loginCount ?? 1,
        c.paidOrdersCount ?? c._count?.orders ?? 0,
        c._count?.orders ?? 0,
        c.totalSpent ?? 0,
        city,
        addr,
      ];
    });

    const csvContent = [headers, ...rows]
      .map((r) => r.map(escapeCsv).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cbr-aqua-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading tracking-tight">Customers</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track registered Firebase accounts, login frequency, order count, and sync to Google Sheets.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">
            Total: {adminCustomers.length}
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={adminCustomers.length === 0}
            className="flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold tracking-widest uppercase hover:bg-secondary transition-colors disabled:opacity-50"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Google Sheets Auto-Sync Card */}
      <div className="mb-8 bg-background border border-border rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <Sheet className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-semibold">Google Sheets Real-Time Auto-Sync</h3>
              <p className="text-xs text-muted-foreground">
                Automatically adds or updates rows when customers sign up, log in, or place orders.
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
              configured
                ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                : "bg-secondary text-muted-foreground"
            }`}
          >
            {configured ? "Connected" : "Not Connected"}
          </span>
        </div>

        <form onSubmit={handleSaveConfig} className="flex flex-col sm:flex-row gap-2.5 mt-4">
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="flex-1 border border-border bg-transparent rounded-md px-3 py-2 text-xs font-mono focus:outline-none focus:border-foreground"
          />
          <button
            type="submit"
            disabled={savingConfig}
            className="bg-foreground text-background px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
          >
            {savingConfig ? "Saving..." : "Save URL"}
          </button>
          <button
            type="button"
            disabled={!configured || syncingSheet}
            onClick={handleSyncAll}
            className="flex items-center justify-center gap-1.5 border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-secondary disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncingSheet ? "animate-spin" : ""}`} />
            <span>{syncingSheet ? "Syncing..." : "Sync All Now"}</span>
          </button>
        </form>

        {statusMessage && (
          <div
            className={`mt-3 text-xs p-2.5 rounded-md flex items-center gap-2 ${
              statusMessage.type === "ok"
                ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            }`}
          >
            {statusMessage.type === "ok" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>Setup guide &amp; Apps Script code</span>
          {showGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {showGuide && (
          <div className="mt-3 pt-3 border-t border-border text-xs space-y-2.5 text-muted-foreground">
            <ol className="list-decimal list-inside space-y-1">
              <li>Create a new Google Sheet in your Google Drive.</li>
              <li>
                Open <strong className="text-foreground">Extensions → Apps Script</strong> and replace the editor code with the script below.
              </li>
              <li>
                Click <strong className="text-foreground">Deploy → New deployment → Web app</strong>, set <em>Execute as</em> to <strong className="text-foreground">Me</strong>, and <em>Who has access</em> to <strong className="text-foreground">Anyone</strong>.
              </li>
              <li>Copy the generated <code className="text-foreground">/exec</code> URL, paste it above, and click <strong className="text-foreground">Save URL</strong> &amp; <strong className="text-foreground">Sync All Now</strong>.</li>
            </ol>
            <div className="relative">
              <button
                type="button"
                onClick={handleCopyScript}
                className="absolute right-2 top-2 inline-flex items-center gap-1 bg-background border border-border px-2.5 py-1 rounded text-[11px] font-medium hover:bg-secondary"
              >
                <Copy className="h-3 w-3" />
                <span>{copiedScript ? "Copied!" : "Copy Script"}</span>
              </button>
              <pre className="p-3 rounded-md bg-secondary/60 border border-border overflow-x-auto text-[11px] font-mono text-foreground max-h-56">
                {APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminCustomers.map((customer: any) => {
          const orderCount = customer.paidOrdersCount ?? customer._count?.orders ?? 0;
          return (
            <div
              key={customer.id}
              className="bg-background border border-border rounded-lg p-6 hover:border-foreground/20 transition-colors"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-lg font-heading tracking-tight">
                    {customer.firstName} {customer.lastName}
                  </h3>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
                    {customer.id.split("-")[0]}
                  </p>
                </div>
                <div className="bg-secondary p-2 rounded-full">
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{customer.email}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>Joined {new Date(customer.createdAt).toLocaleDateString()}</span>
                </div>
                {customer.lastLoginAt && (
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>Last login {new Date(customer.lastLoginAt).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span>{customer.loginCount ?? 1} sign-in(s)</span>
                </div>
              </div>

              <div className="pt-5 border-t border-border flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Paid Orders
                  </span>
                  <span className="text-xl font-heading">{orderCount}</span>
                </div>
                <div className="flex flex-col text-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Total Spent
                  </span>
                  <span className="text-base font-heading">
                    {formatPrice(customer.totalSpent ?? 0)}
                  </span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Addresses
                  </span>
                  <span className="text-xl font-heading">{customer.addresses?.length ?? 0}</span>
                </div>
              </div>

              {customer.addresses?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-dashed border-border">
                  <div className="flex items-start gap-2 text-[10px] text-muted-foreground">
                    <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span className="uppercase">
                      {customer.addresses[0].city}, {customer.addresses[0].country}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {adminCustomers.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed border-border rounded-lg bg-secondary/10">
            <p className="text-muted-foreground italic">No customers registered yet.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

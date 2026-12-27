import {
  parseCustomerInfo,
  parseServiceInfo,
  xmlTag,
  type UmailCustomer,
  type UmailService,
} from "@/lib/umail-xml";

const UMAIL_ORIGIN = "https://api.bestedm.net";
const MAX_BODY_BYTES = 64_000;
const TIMEOUT_MS = 8_000;

export type UmailCheck =
  | { state: "unconfigured" }
  | { state: "error"; message: string }
  | { state: "ok"; customer: UmailCustomer; service: UmailService };

function credentials(): { username: string; password: string } | null {
  const username = process.env.UMAIL_USERNAME?.trim() ?? "";
  const password = process.env.UMAIL_PASSWORD ?? "";
  if (!username || !password) return null;
  return { username, password };
}

async function readLimited(response: Response): Promise<string> {
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) {
    throw new Error("response too large");
  }
  return new TextDecoder("utf-8").decode(buffer);
}

async function umailGet(path: string, username: string, password: string): Promise<{ status: number; body: string }> {
  const url = new URL(path, UMAIL_ORIGIN);
  if (url.origin !== UMAIL_ORIGIN || url.protocol !== "https:") {
    throw new Error("unexpected host");
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${username}:${password}`, "utf8").toString("base64")}`,
      Accept: "application/xml, text/xml",
    },
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });

  if (response.status >= 300 && response.status < 400) {
    throw new Error("unexpected redirect");
  }

  return { status: response.status, body: await readLimited(response) };
}

function authFailed(status: number, body: string): boolean {
  if (status === 401 || status === 403) return true;
  const resultStatus = xmlTag(body, "status");
  return resultStatus === "user_verify_error" || resultStatus === "param_error";
}

export async function readUmailAccount(): Promise<UmailCheck> {
  const auth = credentials();
  if (!auth) return { state: "unconfigured" };

  try {
    const [customerResponse, serviceResponse] = await Promise.all([
      umailGet("/mm-ms/apinew/account.php?do=customer-info", auth.username, auth.password),
      umailGet("/mm-ms/apinew/account.php?do=service-info", auth.username, auth.password),
    ]);

    if (authFailed(customerResponse.status, customerResponse.body) || authFailed(serviceResponse.status, serviceResponse.body)) {
      return { state: "error", message: "U-MAIL 没有接受这个账号或密码。" };
    }
    if (customerResponse.status !== 200 || serviceResponse.status !== 200) {
      return { state: "error", message: "U-MAIL 暂时没有返回账号信息。" };
    }

    const customer = parseCustomerInfo(customerResponse.body);
    const service = parseServiceInfo(serviceResponse.body);
    if (!customer || !service) {
      return { state: "error", message: "U-MAIL 返回的账号信息无法读取。" };
    }

    return { state: "ok", customer, service };
  } catch {
    return { state: "error", message: "现在连不上 U-MAIL，稍后再核对一次。" };
  }
}

import { env } from "@/env";
import { browserWriteHeaders, isSessionTerminal } from "@/lib/security";

export const SESSION_TERMINAL_EVENT = "telegram-files:session-terminal";

const CSRF_EXEMPT_PATHS = new Set(["/auth/bootstrap", "/auth/login"]);

export function getApiUrl(): string {
  const url = env.NEXT_PUBLIC_API_URL;
  if (url.startsWith("http")) {
    return alignConfiguredLoopbackHost(url);
  }
  if (typeof window === "undefined") {
    return url;
  }
  return `${window.location.protocol}//${window.location.host}${url}`;
}

export function getWsUrl(): string {
  const url = env.NEXT_PUBLIC_WS_URL;
  if (url.startsWith("ws")) {
    return alignConfiguredLoopbackHost(url);
  }
  if (typeof window === "undefined") {
    return url;
  }
  return `${window.location.protocol === "https:" ? "wss" : "ws"}://${
    window.location.host
  }${url}`;
}

export function alignConfiguredLoopbackHost(
  configuredUrl: string,
  browserUrl?: string,
): string {
  const currentUrl =
    browserUrl ?? (typeof window === "undefined" ? undefined : window.location.href);
  if (!currentUrl) return configuredUrl;

  try {
    const configured = new URL(configuredUrl);
    if (!isLoopbackHost(configured.hostname)) return configuredUrl;

    const current = new URL(currentUrl);
    if (!current.hostname || configured.hostname === current.hostname) {
      return configuredUrl;
    }

    configured.hostname = current.hostname;
    const normalized = configured.toString();
    return configuredUrl.endsWith("/") ? normalized : normalized.replace(/\/$/, "");
  } catch {
    return configuredUrl;
  }
}

function isLoopbackHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname === "::1"
  );
}

/* eslint-disable */
export async function request<T = any>(
  api: string,
  requestInit?: RequestInit,
): Promise<T> {
  // --- MOCK DATA PARA VISUALIZAR TODAS AS TELAS ---
  if (api.startsWith("/telegrams/change")) return { code: "200" } as T;
  if (api.startsWith("/telegrams")) {
    return [
      {
        id: "1001",
        name: "Matheus (Conta Principal)",
        phoneNumber: "+55 11 99999-9999",
        status: "active",
        rootPath: "/downloads/1001",
      },
      {
        id: "1002",
        name: "Conta Secundária",
        phoneNumber: "+55 11 98888-8888",
        status: "inactive",
        rootPath: "/downloads/1002",
      },
    ] as T;
  }

if (api.includes("auto") || api.includes("overview")) {
    return [
      {
        telegramId: "1001",
        accountName: "Matheus (Conta Principal)",
        chatId: "-100123456",
        chatName: "Canal Filmes & Séries 4K",
        chatType: "channel",
        unreadCount: 12,
        auto: {
          state: 1,
          preload: { enabled: true },
          download: {
            enabled: true,
            rule: {
              query: "",
              fileTypes: ["video"],
              downloadHistory: false,
              downloadCommentFiles: false,
              filterExpr: "",
            },
          },
          transfer: {
            enabled: false,
            rule: {
              transferHistory: false,
              destination: "/media/movies",
              transferPolicy: "GROUP_BY_CHAT",
              duplicationPolicy: "SKIP",
              extra: {},
            },
          },
        },
      },
      {
        telegramId: "1001",
        accountName: "Matheus (Conta Principal)",
        chatId: "-100987654",
        chatName: "Grupo Cursos & Tech",
        chatType: "group",
        unreadCount: 3,
        auto: {
          state: 0,
          preload: { enabled: false },
          download: {
            enabled: false,
            rule: {
              query: "",
              fileTypes: ["file"],
              downloadHistory: false,
              downloadCommentFiles: false,
              filterExpr: "",
            },
          },
          transfer: {
            enabled: false,
            rule: {
              transferHistory: false,
              destination: "/media/courses",
              transferPolicy: "GROUP_BY_CHAT",
              duplicationPolicy: "SKIP",
              extra: {},
            },
          },
        },
      },
    ] as T;
  }

  if (api.includes("/chats")) {
    return [
      {
        id: "-100123456",
        name: "Canal Filmes & Séries 4K",
        type: "channel",
        unreadCount: 12,
        lastMessage: "Novo episódio disponível!",
      },
      {
        id: "-100987654",
        name: "Grupo Cursos & Tech",
        type: "group",
        unreadCount: 3,
        lastMessage: "Material da aula 04",
      },
    ] as T;
  }

  if (api.includes("/files/count")) {
    return { downloading: 1, completed: 2, downloadedSize: 1610612736 } as T;
  }

  if (api.includes("/files")) {
    return {
      total: 3,
      files: [
        {
          id: 1,
          telegramId: 1001,
          uniqueId: "file_01",
          messageId: 501,
          chatId: -100123456,
          fileName: "Documentario_Natureza_4K.mp4",
          type: "video",
          mimeType: "video/mp4",
          size: 1073741824,
          downloadedSize: 1073741824,
          downloadStatus: "completed",
          date: Math.floor(Date.now() / 1000) - 7200,
          formatDate: "2026-11-23 10:30",
          caption: "Episódio 01 - Planeta Terra",
          localPath: "/downloads/Documentario_Natureza_4K.mp4",
          hasSensitiveContent: false,
          startDate: Date.now() - 7200000,
          completionDate: Date.now() - 3600000,
          originalDeleted: false,
          transferStatus: "completed",
          loaded: true,
          threadChatId: 0,
          messageThreadId: 0,
          reactionCount: 15,
          tags: "4k,documentario",
        },
        {
          id: 2,
          telegramId: 1001,
          uniqueId: "file_02",
          messageId: 502,
          chatId: -100987654,
          fileName: "Apostila_Arquitetura_NextJS.pdf",
          type: "file",
          mimeType: "application/pdf",
          size: 52428800,
          downloadedSize: 26214400,
          downloadStatus: "downloading",
          date: Math.floor(Date.now() / 1000) - 1800,
          formatDate: "2026-11-23 12:00",
          caption: "Guia completo de refatoração front-end",
          localPath: "",
          hasSensitiveContent: false,
          startDate: Date.now() - 1800000,
          completionDate: 0,
          originalDeleted: false,
          transferStatus: "idle",
          loaded: true,
          threadChatId: 0,
          messageThreadId: 0,
          reactionCount: 4,
          tags: "estudo,pdf",
        },
        {
          id: 3,
          telegramId: 1001,
          uniqueId: "file_03",
          messageId: 503,
          chatId: -100123456,
          fileName: "Wallpaper_Setup_Minimal.png",
          type: "photo",
          mimeType: "image/png",
          size: 8388608,
          downloadedSize: 8388608,
          downloadStatus: "completed",
          date: Math.floor(Date.now() / 1000) - 86400,
          formatDate: "2026-11-22 14:15",
          caption: "Wallpaper 4K",
          localPath: "/downloads/Wallpaper_Setup_Minimal.png",
          hasSensitiveContent: false,
          startDate: Date.now() - 86400000,
          completionDate: Date.now() - 86390000,
          originalDeleted: false,
          transferStatus: "idle",
          loaded: true,
          threadChatId: 0,
          messageThreadId: 0,
          reactionCount: 9,
        },
      ],
    } as T;
  }

  if (api.includes("/statistics") || api.includes("/download-statistics")) {
    return {
      speedStats: [],
      completedStats: [],
    } as T;
  }

  if (api.includes("/speed")) {
    return { avgSpeed: 0, speed: 0 } as T;
  }

  if (api.includes("/threads") || api.includes("/topics") || api.includes("/messages")) {
    return [] as T;
  }

  if (api.includes("/tags")) {
    return ["4k", "documentario", "estudo", "pdf"] as T;
  }

  if (api.startsWith("/automations")) {
    return [
      {
        telegramId: "1001",
        accountName: "Matheus (Conta Principal)",
        chatId: "-100123456",
        chatName: "Canal Filmes & Séries 4K",
        chatType: "channel",
        unreadCount: 12,
        auto: {
          state: 1,
          preload: { enabled: true },
          download: {
            enabled: true,
            rule: {
              query: "",
              fileTypes: ["video"],
              downloadHistory: false,
              downloadCommentFiles: false,
              filterExpr: "",
            },
          },
          transfer: {
            enabled: false,
            rule: {
              transferHistory: false,
              destination: "/media/movies",
              transferPolicy: "GROUP_BY_CHAT",
              duplicationPolicy: "SKIP",
              extra: {},
            },
          },
        },
      },
    ] as T;
  }

  if (api.startsWith("/settings")) {
    return {
      shareEnabled: "true",
      speedUnits: "MB/s",
      tags: "4k,documentario,estudo,pdf",
    } as T;
  }

  return {} as T;
  // --- FIM DO MOCK ---

  const method = requestInit?.method ?? "GET";
  const csrfToken = readCookie("tf_csrf");
  const csrfHeaders = CSRF_EXEMPT_PATHS.has(api)
    ? {}
    : browserWriteHeaders(method, csrfToken);
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const response = await fetch(`${getApiUrl()}${api}`, {
    ...requestInit,
    credentials: "include",
    headers: {
      ...defaultHeaders,
      ...csrfHeaders,
      ...requestInit?.headers,
    },
  });
  const responseText = await response.text();
  if (isSessionTerminal(response.status) && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(SESSION_TERMINAL_EVENT, {
        detail: { status: response.status },
      }),
    );
  }
  if (!responseText) {
    if (!response.ok) {
      throw new HttpError(response.status, "Request failed");
    }
    return undefined as T;
  }
  let data;
  try {
    data = JSON.parse(responseText);
  } catch (e) {
    throw new RequestParsedError(responseText);
  }
  if (!response.ok) {
    const error = data.error;
    throw new HttpError(
      response.status,
      typeof error === "string"
        ? error
        : (error?.message ?? `Request failed with status ${response.status}`),
      typeof error === "object" ? error?.code : undefined,
    );
  }

  return data as T;
}

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function readCookie(name: string): string | undefined {
  if (name === "tf_csrf") return "dev-csrf-token";
  if (typeof document === "undefined") return undefined;
  const prefix = `${encodeURIComponent(name)}=`;
  const entry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : undefined;
}

export class RequestParsedError extends Error {
  responseText: string;

  constructor(responseText: string) {
    super("Parse JSON Error");
    this.responseText = responseText;
  }
}

export function localStorageProvider() {
  const map = new Map<string, any>(
    JSON.parse(localStorage.getItem("telegram-files") ?? "[]"),
  );

  window.addEventListener("beforeunload", () => {
    const appCache = JSON.stringify(Array.from(map.entries()));
    localStorage.setItem("telegram-files", appCache);
  });

  return map;
}

export async function POST(api: string, data?: any): Promise<any> {
  return await request(api, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export type TelegramApiArg = {
  data: any;
  method: string;
};

export async function telegramApi(
  api: string,
  {
    arg,
  }: {
    arg: TelegramApiArg;
  },
): Promise<any> {
  return await request(`${api}/${arg.method}`, {
    method: "POST",
    body: arg.data ? JSON.stringify(arg.data) : undefined,
  });
}
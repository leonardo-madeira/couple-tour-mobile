export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;
  constructor(
    message: string,
    status = 0,
    fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}
export function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Não foi possível concluir. Tente novamente.";
}
export function apiRoot(value: string | undefined): string {
  if (!value)
    throw new ApiError(
      "Configure EXPO_PUBLIC_API_URL com o endereço da API Java.",
    );
  try {
    const url = new URL(value);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error();
    return value.replace(/\/+$/, "");
  } catch {
    throw new ApiError(
      "O endereço da API deve ser uma URL http:// ou https:// válida.",
    );
  }
}
export async function request<T>(
  path: string,
  options: {
    token?: string;
    method?: string;
    body?: unknown;
    signal?: AbortSignal;
    baseUrl?: string;
  } = {},
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort(options.signal?.reason);
  if (options.signal?.aborted) abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const multipart = options.body instanceof FormData;
    const response = await fetch(
      apiRoot(options.baseUrl ?? process.env.EXPO_PUBLIC_API_URL) + path,
      {
        method: options.method ?? "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...(options.token
            ? { Authorization: `Bearer ${options.token}` }
            : {}),
          ...(!multipart && options.body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
        },
        ...(options.body !== undefined
          ? {
              body: multipart
                ? (options.body as FormData)
                : JSON.stringify(options.body),
            }
          : {}),
      },
    );
    if (response.status === 204) return undefined as T;
    const raw = await response.text();
    let data: unknown;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      throw new ApiError(
        "A API não retornou JSON. Confira se o endereço aponta para a versão REST Java.",
        response.status,
      );
    }
    if (!response.ok) {
      const payload =
        data && typeof data === "object"
          ? (data as Record<string, unknown>)
          : {};
      const fields =
        payload.campos && typeof payload.campos === "object"
          ? Object.fromEntries(
              Object.entries(payload.campos).filter(
                (entry): entry is [string, string] =>
                  typeof entry[1] === "string",
              ),
            )
          : {};
      const detail = Object.values(fields).join("\n");
      const message =
        response.status >= 500
          ? "O servidor encontrou um problema. Tente novamente."
          : typeof payload.mensagem === "string"
            ? payload.mensagem
            : "Não foi possível concluir a solicitação.";
      throw new ApiError(
        detail ? `${message}\n${detail}` : message,
        response.status,
        fields,
      );
    }
    return data as T;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      controller.signal.aborted
        ? "O servidor demorou para responder. Tente novamente."
        : "Não foi possível acessar a API Java. Confira o endereço e a conexão.",
    );
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}

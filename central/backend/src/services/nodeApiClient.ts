export type WarehouseNode = 'HN' | 'DN' | 'HCM';

const nodeUrls: Record<WarehouseNode, () => string | undefined> = {
  HN: () => process.env.HANOI_API_URL,
  DN: () => process.env.DANANG_API_URL,
  HCM: () => process.env.HOCHIMINH_API_URL,
};

export class NodeApiError extends Error {
  constructor(
    public readonly node: WarehouseNode,
    public readonly status: number | undefined,
    message: string
  ) {
    super(message);
    this.name = 'NodeApiError';
  }
}

export async function requestNode<T>(
  node: WarehouseNode,
  path: string,
  options: {
    authorization?: string;
    method?: 'GET' | 'POST';
    body?: unknown;
    idempotencyKey?: string;
  } = {}
): Promise<T> {
  const baseUrl = nodeUrls[node]();
  if (!baseUrl) throw new NodeApiError(node, undefined, `${node} API URL is not configured`);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.authorization) headers.Authorization = options.authorization;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

  const timeoutMs = Number(process.env.INTERNAL_API_TIMEOUT_MS || 5000);
  let response: globalThis.Response;
  try {
    response = await fetch(new URL(path.replace(/^\/+/, ''), `${baseUrl.replace(/\/+$/, '')}/`), {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new NodeApiError(node, undefined, error instanceof Error ? error.message : String(error));
  }

  const text = await response.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new NodeApiError(node, response.status, 'Node API returned invalid JSON');
  }
  if (!response.ok) {
    const message = typeof data === 'object' && data !== null && 'message' in data
      ? String(data.message)
      : `Node API returned HTTP ${response.status}`;
    throw new NodeApiError(node, response.status, message);
  }
  return data as T;
}

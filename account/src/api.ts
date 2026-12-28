import type { PublicUser } from '../shared/auth-input';

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T = { user?: PublicUser; success?: boolean }>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  if (!path.startsWith('/api/') || path.includes('\\') || path.includes('#')) throw new ApiError('Destino de API inválido.', 0);
  if(new URL(path,location.origin).origin!==location.origin||!new URL(path,location.origin).pathname.startsWith('/api/')) throw new ApiError('Destino de API inválido.', 0);
  if(location.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(location.hostname)) throw new ApiError('É necessária uma conexão segura.', 0);
  let response: Response;
  try {
    response = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new ApiError('Sem conexão. Verifique a internet e tente novamente.', 0);
  }
  if(!response.headers.get('content-type')?.includes('application/json')) throw new ApiError('Serviço indisponível neste ambiente.', response.status || 503);
  const data = await response.json() as T & { message?: string };
  if (!response.ok) throw new ApiError(data.message ?? 'Não foi possível concluir.', response.status);
  return data;
}

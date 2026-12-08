export async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? "Der Dienst ist zurzeit nicht erreichbar."
        : "Die Anfrage ist fehlgeschlagen.",
    );
  }
  return response.json() as Promise<T>;
}

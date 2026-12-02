export type PublicResource = "home" | "team" | "care" | "contact" | "faq";

export async function getData<T>(
  resource: PublicResource,
  signal: AbortSignal,
  id?: number,
): Promise<T> {
  const path = id === undefined ? resource : `${resource}/${id}`;

  const response = await fetch(`/api/public/${path}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur /api/public/${path}`);
  }

  return response.json();
}

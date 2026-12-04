export type PublicResource = "homes" | "teams" | "care_publics" | "contact_infos" | "faqs";

export async function getPublicData<T>(
  resource: PublicResource,
  signal: AbortSignal,
  id?: number,
): Promise<T> {
  const path = id === undefined ? resource : `${resource}/${id}`;

  const response = await fetch(`/api/${path}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur /api/public/${path}`);
  }

const data = await response.json();

if (id !== undefined) {
  return data;
}

if (!Array.isArray(data?.member)) {
  throw new Error(`Collection inattendue sur /api/${path}`);
}

return data.member;
}

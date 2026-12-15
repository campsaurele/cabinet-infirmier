export type Address = {
  id: number;
  addressLine: string;
  zipCode: string;
  city: string;
};

export type Patient = {
  id: number;
  firstName: string;
  lastName: string;
};

export type PatientDetails = Patient & { addresses: Address[] };

export const patientPath = "/admin/activity/patient";

export function addressLabel(address: Address) {
  return `${address.addressLine}, ${address.zipCode} ${address.city}`;
}

export async function patientRequest(path: string, options?: RequestInit) {
  const response = await fetch(`/api/admin/${path}`, options);
  if (!response.ok) {
    switch (response.status) {
      case 401:
      case 403:
        throw new Error("Vous n'avez pas accès à cette opération.");
      case 404:
        throw new Error("Patient ou adresse introuvable.");
      case 409:
        throw new Error("Le patient doit conserver au moins une adresse.");
      case 422:
        throw new Error(
          "Vérifiez les champs saisis ou l'adresse sélectionnée.",
        );
      default:
        throw new Error("Impossible de terminer l'opération.");
    }
  }

  return response;
}

export function patientJson(method: string, body: object): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function readPatientAddress(formData: FormData) {
  if (formData.get("addressMode") === "existing") {
    return { addressId: Number(formData.get("addressId")) };
  }

  return {
    address: {
      addressLine: formData.get("addressLine"),
      zipCode: formData.get("zipCode"),
      city: formData.get("city"),
    },
  };
}

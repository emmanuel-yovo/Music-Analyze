const API_URL = (import.meta as any).env.VITE_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  status?: number;
  code?: string;
  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function analyzeAudio(file: File, signal?: AbortSignal) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_URL}/api/v1/analyze`, {
        method: "POST",
        body: formData,
        signal
    });

    if (!response.ok) {
        let errorMessage = `HTTP Error ${response.status}`;
        let errorCode = "UNKNOWN_ERROR";
        try {
            const errorData = await response.json();
            if (errorData?.error?.message) {
                errorMessage = errorData.error.message;
                errorCode = errorData.error.code;
            }
        } catch (e) {
            // Pas de JSON dans la réponse d'erreur
        }
        throw new ApiError(errorMessage, response.status, errorCode);
    }

    return await response.json();
}

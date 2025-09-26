import { FormDataRecord, FileMetadata } from './indexedDB';
interface SubmitResponse {
  success: boolean;
  message: string;
  folderName?: string;
}
export async function submitRegistration(userId: string, formValues: Record<string, any>, fileMetadata: Record<string, FileMetadata>, files: Record<string, File>): Promise<SubmitResponse> {
  // Create a FormData object to send files
  const formData = new FormData();
  // Add form values as JSON
  formData.append('data', JSON.stringify({
    userId,
    formValues,
    fileMetadata
  }));
  // Add files
  Object.entries(files).forEach(([key, file]) => {
    formData.append(`file_${key}`, file);
  });
  try {
    // Implement retry with backoff
    const response = await fetchWithRetry('/api/submit', {
      method: 'POST',
      body: formData
    });
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error submitting registration:', error);
    throw error;
  }
}
async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3, baseDelay = 1000): Promise<Response> {
  let retries = 0;
  while (true) {
    try {
      return await fetch(url, options);
    } catch (error) {
      if (retries >= maxRetries) {
        throw error;
      }
      // Calculate backoff delay
      const delay = baseDelay * Math.pow(2, retries);
      await new Promise(resolve => setTimeout(resolve, delay));
      retries++;
    }
  }
}
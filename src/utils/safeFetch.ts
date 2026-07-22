/**
 * Safe fetch wrapper that prevents JSON syntax errors when server returns HTML/text error pages.
 */
export async function safeFetchJson<T>(
  url: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null; status: number }> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      const text = await res.text();
      let errorMessage = `HTTP ${res.status}: ${res.statusText}`;
      try {
        const jsonErr = JSON.parse(text);
        if (jsonErr.error) errorMessage = jsonErr.error;
      } catch {
        if (text && text.length < 120 && !text.includes('<!DOCTYPE')) {
          errorMessage = text;
        }
      }
      return { data: null, error: errorMessage, status: res.status };
    }

    if (contentType.includes('application/json')) {
      const data = await res.json();
      return { data, error: null, status: res.status };
    } else {
      // Returned HTML fallback page or non-JSON
      return {
        data: null,
        error: `Endpoint returned non-JSON content-type: ${contentType || 'text/html'}.`,
        status: res.status
      };
    }
  } catch (err: any) {
    return {
      data: null,
      error: err.message || 'Network request failed',
      status: 0
    };
  }
}

/**
 * Form submission service layer.
 *
 * Production: set VITE_API_BASE_URL (e.g. https://api.example.com). Requests are sent as JSON to
 *   POST {base}/api/test-drive-bookings | /api/vehicle-reservations | /api/dealer-enquiries | /api/enquiries
 * The shape is Laravel-friendly: `Accept: application/json`, 422 responses with an `errors` object
 * are mapped back to field errors.
 *
 * Without a backend the service runs in DEMO mode and NEVER reports a successful submission.
 */
export type FormKind = 'test-drive' | 'reservation' | 'dealer' | 'enquiry'

const ENDPOINTS: Record<FormKind, string> = {
  'test-drive': '/api/test-drive-bookings',
  reservation: '/api/vehicle-reservations',
  dealer: '/api/dealer-enquiries',
  enquiry: '/api/enquiries',
}

export type SubmitResult =
  | { status: 'success'; reference?: string; message?: string }
  | { status: 'demo' }
  | { status: 'validation'; errors: Record<string, string> }
  | { status: 'error'; message: string }

export const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').replace(/\/$/, '')
export const isDemoMode = !API_BASE

export async function submitForm(kind: FormKind, payload: Record<string, unknown>): Promise<SubmitResult> {
  if (isDemoMode) {
    await new Promise((r) => setTimeout(r, 900))
    return { status: 'demo' }
  }
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(`${API_BASE}${ENDPOINTS[kind]}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...payload, source: 'website', submitted_at: new Date().toISOString() }),
      signal: controller.signal,
    })
    const data = (await res.json().catch(() => ({}))) as { reference?: string; message?: string; errors?: Record<string, string[] | string> }
    if (res.status === 422 && data.errors) {
      const errors: Record<string, string> = {}
      Object.entries(data.errors).forEach(([k, v]) => (errors[k] = Array.isArray(v) ? v[0] : String(v)))
      return { status: 'validation', errors }
    }
    if (!res.ok) return { status: 'error', message: data.message || `The server responded with ${res.status}. Please try again.` }
    return { status: 'success', reference: data.reference, message: data.message }
  } catch (e) {
    return { status: 'error', message: (e as Error).name === 'AbortError' ? 'The request timed out. Please try again.' : 'Network error — please check your connection and try again.' }
  } finally {
    window.clearTimeout(timeout)
  }
}

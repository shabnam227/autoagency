/** Validated enquiry forms with loading / validation / error / demo / success states. */
import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react'
import { isDemoMode, submitForm, type FormKind } from '../../services/api'

type FieldType = 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'checkbox'
export interface FieldDef {
  name: string
  label: string
  type: FieldType
  required?: boolean
  options?: string[]
  placeholder?: string
  autoComplete?: string
  half?: boolean
}

const PHONE = /^[+]?[\d\s-]{8,16}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(fields: FieldDef[], v: Record<string, string | boolean>) {
  const e: Record<string, string> = {}
  for (const f of fields) {
    const val = v[f.name]
    if (f.type === 'checkbox') {
      if (f.required && !val) e[f.name] = 'Please confirm to continue.'
      continue
    }
    const s = String(val ?? '').trim()
    if (f.required && !s) e[f.name] = `${f.label} is required.`
    else if (s && f.type === 'email' && !EMAIL.test(s)) e[f.name] = 'Enter a valid email address.'
    else if (s && f.type === 'tel' && !PHONE.test(s)) e[f.name] = 'Enter a valid phone number.'
    else if (s && f.type === 'date') {
      const d = new Date(s)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (isNaN(d.getTime()) || d < today) e[f.name] = 'Choose today or a future date.'
    }
  }
  return e
}

type Status = 'idle' | 'submitting' | 'success' | 'demo' | 'error'

export function EnquiryForm({ kind, fields, submitLabel, onDone }: { kind: FormKind; fields: FieldDef[]; submitLabel: string; onDone?: () => void }) {
  const uid = useId()
  const [values, setValues] = useState<Record<string, string | boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  const update = (name: string, v: string | boolean) => {
    setValues((s) => ({ ...s, [name]: v }))
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }))
  }

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate(fields, values)
    setErrors(e)
    const first = Object.keys(e).find((k) => e[k])
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    setStatus('submitting')
    const res = await submitForm(kind, values)
    if (res.status === 'success') {
      setStatus('success')
      setMessage(res.reference ? `Reference: ${res.reference}` : res.message || '')
      setValues({})
    } else if (res.status === 'demo') setStatus('demo')
    else if (res.status === 'validation') {
      setErrors(res.errors)
      setStatus('idle')
    } else {
      setStatus('error')
      setMessage(res.message)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="interactive" aria-describedby={isDemoMode ? `${uid}-demo` : undefined}>
      {isDemoMode && (
        <p id={`${uid}-demo`} className="chip chip-warn mb-5 !normal-case !tracking-normal">
          <Info size={12} /> Demo mode: no backend is connected, so submissions are not sent.
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `${uid}-${f.name}`
          const err = errors[f.name]
          const common = {
            id,
            name: f.name,
            'aria-invalid': err ? true : undefined,
            'aria-describedby': err ? `${id}-err` : undefined,
            required: f.required,
          }
          if (f.type === 'checkbox')
            return (
              <div key={f.name} className="field sm:col-span-2">
                <label className="!flex !normal-case !tracking-normal items-start gap-3 text-sm !text-fg-2">
                  <input {...common} type="checkbox" className="mt-1 !w-4 accent-[#00E890]" checked={!!values[f.name]} onChange={(e) => update(f.name, e.target.checked)} />
                  <span>{f.label}</span>
                </label>
                {err && <p id={`${id}-err`} className="err">{err}</p>}
              </div>
            )
          return (
            <div key={f.name} className={`field ${f.half ? '' : 'sm:col-span-2'}`}>
              <label htmlFor={id}>
                {f.label}
                {f.required && <span aria-hidden="true" className="text-volt"> *</span>}
              </label>
              {f.type === 'select' ? (
                <select {...common} value={String(values[f.name] ?? '')} onChange={(e) => update(f.name, e.target.value)}>
                  <option value="">Select…</option>
                  {f.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea {...common} rows={4} placeholder={f.placeholder} value={String(values[f.name] ?? '')} onChange={(e) => update(f.name, e.target.value)} />
              ) : (
                <input {...common} type={f.type} placeholder={f.placeholder} autoComplete={f.autoComplete} value={String(values[f.name] ?? '')} onChange={(e) => update(f.name, e.target.value)} />
              )}
              {err && <p id={`${id}-err`} className="err">{err}</p>}
            </div>
          )
        })}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
          {status === 'submitting' ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Sending…
            </>
          ) : (
            submitLabel
          )}
        </button>
        <p className="text-xs text-fg-2">We'll only use your details to respond to this request.</p>
      </div>
      <div aria-live="polite" className="mt-5">
        <AnimatePresence mode="wait">
          {status === 'success' && (
            <motion.div key="s" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-xl border border-volt/40 bg-volt/10 p-4 text-sm">
              <CheckCircle2 size={18} className="shrink-0 text-volt" />
              <div>
                <strong>Request received.</strong> Our team will contact you to confirm. {message}
                {onDone && (
                  <button type="button" className="ml-2 underline" onClick={onDone}>
                    Close
                  </button>
                )}
              </div>
            </motion.div>
          )}
          {status === 'demo' && (
            <motion.div key="d" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm">
              <Info size={18} className="shrink-0 text-amber-300" />
              <div>
                <strong>Demo only. Nothing was submitted.</strong> Your form passed validation, but no booking or enquiry was created because this site isn't connected to a backend yet (set <code>VITE_API_BASE_URL</code>). Please contact us directly in the meantime.
              </div>
            </motion.div>
          )}
          {status === 'error' && (
            <motion.div key="e" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-xl border border-red-400/40 bg-red-400/10 p-4 text-sm">
              <AlertTriangle size={18} className="shrink-0 text-red-300" />
              <div>
                <strong>Couldn't send your request.</strong> {message}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}

const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Other']

export const bookingFields: FieldDef[] = [
  { name: 'name', label: 'Full name', type: 'text', required: true, autoComplete: 'name', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel', half: true, placeholder: '+91 …' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', half: true },
  { name: 'city', label: 'City', type: 'select', required: true, options: CITIES, half: true },
  { name: 'date', label: 'Preferred date', type: 'date', required: true, half: true },
  { name: 'slot', label: 'Preferred time', type: 'select', options: ['Morning (9–12)', 'Afternoon (12–3)', 'Evening (3–6)'], half: true },
  { name: 'usage', label: 'Intended use', type: 'select', options: ['Passenger auto (own)', 'Fleet operator', 'Personal / family', 'Other'] },
  { name: 'consent', label: 'I agree to be contacted about my test drive by phone, SMS or WhatsApp.', type: 'checkbox', required: true },
]

export const reservationFields: FieldDef[] = [
  { name: 'name', label: 'Full name', type: 'text', required: true, autoComplete: 'name', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel', half: true },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', half: true },
  { name: 'city', label: 'City', type: 'select', required: true, options: CITIES, half: true },
  { name: 'colour', label: 'Preferred colour', type: 'select', options: ['Electric Green', 'Midnight Black', 'Pearl White', 'Ocean Blue', 'Metallic Silver', 'Ruby Red'], half: true },
  { name: 'finance', label: 'Financing', type: 'select', options: ['Interested in financing', 'Paying in full', 'Not sure yet'], half: true },
  { name: 'consent', label: 'I understand this is a reservation request; pricing and availability will be confirmed by a dealer.', type: 'checkbox', required: true },
]

export const dealerFields: FieldDef[] = [
  { name: 'name', label: 'Full name', type: 'text', required: true, autoComplete: 'name', half: true },
  { name: 'company', label: 'Company / firm', type: 'text', required: true, autoComplete: 'organization', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel', half: true },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', half: true },
  { name: 'city', label: 'City / district', type: 'text', required: true, half: true },
  { name: 'experience', label: 'Automotive experience', type: 'select', options: ['None', '< 3 years', '3–10 years', '10+ years'], half: true },
  { name: 'space', label: 'Showroom space available', type: 'select', options: ['< 500 sq ft', '500–1500 sq ft', '1500+ sq ft', 'Not yet'] },
  { name: 'message', label: 'Tell us about your business', type: 'textarea' },
  { name: 'consent', label: 'I agree to be contacted about dealership opportunities.', type: 'checkbox', required: true },
]

export const contactFields: FieldDef[] = [
  { name: 'name', label: 'Name', type: 'text', required: true, autoComplete: 'name', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel', half: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'topic', label: 'Topic', type: 'select', required: true, options: ['Product information', 'Pricing & financing', 'Fleet enquiry', 'Service & support', 'Media', 'Other'] },
  { name: 'message', label: 'Message', type: 'textarea', required: true },
]

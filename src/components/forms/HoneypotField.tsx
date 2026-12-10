import { HONEYPOT_FIELD } from '@/lib/form-guard'

export default function HoneypotField() {
  return (
    <div className="form-honeypot" aria-hidden="true">
      <label htmlFor={HONEYPOT_FIELD}>Company website</label>
      <input
        id={HONEYPOT_FIELD}
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  )
}

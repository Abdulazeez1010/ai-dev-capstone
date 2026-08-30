import React, { useState, useMemo } from "react";
import {
  User,
  Phone,
  ShieldCheck,
  HeartPulse,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
} from "lucide-react";

/* ------------------------------------------------------------------
   TOKENS — color / type system for this form
   (kept as JS constants + inline styles since arbitrary Tailwind
   color classes aren't available in this environment)
------------------------------------------------------------------ */
const COLORS = {
  paper: "#EEF2F0",
  card: "#FFFFFF",
  ink: "#1F3A3D",
  inkSoft: "#4B615F",
  border: "#D7DDD9",
  accent: "#B5502F", // required / error
  complete: "#4C7A6D", // sage — done state
  trackMuted: "#C7D1CC",
};

const FONT_IMPORT_URL =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap";

/* ------------------------------------------------------------------
   SECTION DEFINITIONS
   Each section owns its own fields + validation rule. Keeping this
   declarative makes the sidebar, progress ECG, and validation all
   derive from one source of truth instead of drifting apart.
------------------------------------------------------------------ */
const SECTIONS = [
  { id: "personal", label: "Personal Info", icon: User },
  { id: "contact", label: "Contact & Address", icon: Phone },
  { id: "insurance", label: "Insurance", icon: ShieldCheck },
  { id: "emergency", label: "Emergency Contact", icon: HeartPulse },
  { id: "history", label: "Medical History", icon: ClipboardList },
];

const INITIAL_FORM = {
  personal: { firstName: "", lastName: "", dob: "", sex: "", ssn: "" },
  contact: { phone: "", email: "", address: "", city: "", state: "", zip: "" },
  insurance: { provider: "", policyNumber: "", groupNumber: "" },
  emergency: { name: "", relationship: "", phone: "" },
  history: { allergies: "", conditions: "", medications: "", notes: "" },
};

/* ------------------------------------------------------------------
   VALIDATION
   Returns an { field: message } map for a single section. Only
   fields that matter clinically/administratively are required —
   things like insurance group number or extra notes stay optional.
------------------------------------------------------------------ */
function validateSection(sectionId, data) {
  const errors = {};
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^[0-9()\-.\s]{7,}$/;

  if (sectionId === "personal") {
    if (!data.firstName.trim()) errors.firstName = "First name is required.";
    if (!data.lastName.trim()) errors.lastName = "Last name is required.";
    if (!data.dob) errors.dob = "Date of birth is required.";
    if (!data.sex) errors.sex = "Please select a value.";
  }
  if (sectionId === "contact") {
    if (!phoneRe.test(data.phone)) errors.phone = "Enter a valid phone number.";
    if (!emailRe.test(data.email)) errors.email = "Enter a valid email address.";
    if (!data.address.trim()) errors.address = "Street address is required.";
    if (!data.city.trim()) errors.city = "City is required.";
    if (!data.state.trim()) errors.state = "State is required.";
    if (!/^\d{5}(-\d{4})?$/.test(data.zip)) errors.zip = "Enter a valid ZIP code.";
  }
  if (sectionId === "insurance") {
    if (!data.provider.trim()) errors.provider = "Insurance provider is required.";
    if (!data.policyNumber.trim()) errors.policyNumber = "Policy number is required.";
  }
  if (sectionId === "emergency") {
    if (!data.name.trim()) errors.name = "Contact name is required.";
    if (!data.relationship.trim()) errors.relationship = "Relationship is required.";
    if (!phoneRe.test(data.phone)) errors.phone = "Enter a valid phone number.";
  }
  // "history" has no hard-required fields — patients may have none of these.
  return errors;
}

/* ------------------------------------------------------------------
   SMALL FIELD PRIMITIVES
   A label + input + inline error, styled once and reused everywhere
   so every section looks identical.
------------------------------------------------------------------ */
function Field({ label, error, required, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span
        className="text-sm font-medium flex items-center gap-1"
        style={{ color: COLORS.ink, fontFamily: "Inter, sans-serif" }}
      >
        {label}
        {required && <span style={{ color: COLORS.accent }}>*</span>}
      </span>
      {children}
      {error && (
        <span
          className="text-xs flex items-center gap-1 mt-0.5"
          style={{ color: COLORS.accent, fontFamily: "Inter, sans-serif" }}
        >
          <AlertCircle size={12} strokeWidth={2.5} />
          {error}
        </span>
      )}
    </label>
  );
}

function inputStyle(hasError) {
  return {
    fontFamily: "Inter, sans-serif",
    color: COLORS.ink,
    border: `1px solid ${hasError ? COLORS.accent : COLORS.border}`,
    background: COLORS.card,
  };
}

function TextInput({ value, onChange, error, ...rest }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md px-3 py-2 text-sm outline-none focus:ring-2"
      style={{ ...inputStyle(!!error), "--tw-ring-color": COLORS.complete }}
      {...rest}
    />
  );
}

function TextArea({ value, onChange, error, ...rest }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      className="rounded-md px-3 py-2 text-sm outline-none focus:ring-2 resize-none"
      style={{ ...inputStyle(!!error), "--tw-ring-color": COLORS.complete }}
      {...rest}
    />
  );
}

function Select({ value, onChange, options, error, placeholder }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md px-3 py-2 text-sm outline-none focus:ring-2"
      style={{ ...inputStyle(!!error), "--tw-ring-color": COLORS.complete }}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

/* ------------------------------------------------------------------
   ECG PROGRESS BAR — the signature element.
   Two stacked identical waveform paths: a muted "unfilled" track and
   a colored "filled" copy revealed left-to-right with a clip-path,
   so the line never rescales/squishes as progress changes.
------------------------------------------------------------------ */
function EcgProgress({ progress }) {
  const path =
    "M0,20 L40,20 L52,20 L60,4 L70,36 L80,20 L92,20 L100,20 L110,8 L118,20 L160,20 " +
    "L200,20 L212,20 L220,4 L230,36 L240,20 L252,20 L260,20 L270,8 L278,20 L320,20 " +
    "L360,20 L372,20 L380,4 L390,36 L400,20 L412,20 L420,20 L430,8 L438,20 L480,20";

  return (
    <div className="relative h-10 w-full" aria-hidden="true">
      <svg viewBox="0 0 480 40" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <path d={path} fill="none" stroke={COLORS.trackMuted} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <div
        className="absolute inset-0 transition-[clip-path] duration-500 ease-out"
        style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}
      >
        <svg viewBox="0 0 480 40" preserveAspectRatio="none" className="w-full h-full">
          <path d={path} fill="none" stroke={COLORS.complete} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------------------ */
export default function PatientRegistrationForm() {
  const [current, setCurrent] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errorsBySection, setErrorsBySection] = useState({});
  const [completed, setCompleted] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [patientId, setPatientId] = useState("");

  const sectionId = SECTIONS[current].id;
  const sectionErrors = errorsBySection[sectionId] || {};

  const progress = useMemo(() => {
    const done = SECTIONS.filter((s) => completed[s.id]).length;
    return Math.round((done / SECTIONS.length) * 100);
  }, [completed]);

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], [field]: value },
    }));
  }

  function goTo(index) {
    // Only allow jumping ahead if every section in between is complete —
    // keeps the chart honest instead of letting people skip intake steps.
    const canJump = index <= current || SECTIONS.slice(0, index).every((s) => completed[s.id]);
    if (canJump) setCurrent(index);
  }

  function handleContinue() {
    const errs = validateSection(sectionId, form[sectionId]);
    if (Object.keys(errs).length > 0) {
      setErrorsBySection((prev) => ({ ...prev, [sectionId]: errs }));
      return;
    }
    setErrorsBySection((prev) => ({ ...prev, [sectionId]: {} }));
    setCompleted((prev) => ({ ...prev, [sectionId]: true }));
    if (current < SECTIONS.length - 1) setCurrent(current + 1);
  }

  function handleSubmit() {
    const errs = validateSection(sectionId, form[sectionId]);
    if (Object.keys(errs).length > 0) {
      setErrorsBySection((prev) => ({ ...prev, [sectionId]: errs }));
      return;
    }
    setCompleted((prev) => ({ ...prev, [sectionId]: true }));
    const id = "PT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    setPatientId(id);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: COLORS.paper }}
      >
        <style>{`@import url('${FONT_IMPORT_URL}');`}</style>
        <div
          className="max-w-md w-full rounded-xl p-8 text-center"
          style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}
        >
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: COLORS.complete }}
          >
            <Check color="white" size={24} strokeWidth={3} />
          </div>
          <h1
            className="text-2xl mb-2"
            style={{ fontFamily: "Fraunces, serif", color: COLORS.ink, fontWeight: 600 }}
          >
            Registration complete
          </h1>
          <p className="text-sm mb-6" style={{ color: COLORS.inkSoft, fontFamily: "Inter, sans-serif" }}>
            {form.personal.firstName} {form.personal.lastName} has been added to the system.
          </p>
          <div
            className="rounded-md py-3 px-4 inline-block"
            style={{ background: COLORS.paper, border: `1px solid ${COLORS.border}` }}
          >
            <span
              className="text-xs block mb-1"
              style={{ color: COLORS.inkSoft, fontFamily: "Inter, sans-serif" }}
            >
              Patient ID
            </span>
            <span
              className="text-lg tracking-wide"
              style={{ fontFamily: "'IBM Plex Mono', monospace", color: COLORS.ink, fontWeight: 500 }}
            >
              {patientId}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ background: COLORS.paper }}>
      <style>{`@import url('${FONT_IMPORT_URL}');`}</style>

      <div className="max-w-4xl mx-auto">
        {/* Header + ECG progress */}
        <div className="mb-6">
          <h1
            className="text-2xl md:text-3xl mb-1"
            style={{ fontFamily: "Fraunces, serif", color: COLORS.ink, fontWeight: 600 }}
          >
            Patient Registration
          </h1>
          <p className="text-sm mb-4" style={{ color: COLORS.inkSoft, fontFamily: "Inter, sans-serif" }}>
            Complete each section of the chart to finish intake.
          </p>
          <EcgProgress progress={progress} />
        </div>

        <div className="grid md:grid-cols-[220px_1fr] gap-6">
          {/* Sidebar chart-tab navigation */}
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1">
            {SECTIONS.map((s, i) => {
              const Icon = s.icon;
              const isActive = i === current;
              const isDone = completed[s.id];
              return (
                <button
                  key={s.id}
                  onClick={() => goTo(i)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-left whitespace-nowrap md:whitespace-normal transition-colors"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "white" : COLORS.ink,
                    background: isActive ? COLORS.ink : "transparent",
                  }}
                >
                  {isDone ? (
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: COLORS.complete }}
                    >
                      <Check color="white" size={10} strokeWidth={3} />
                    </span>
                  ) : (
                    <Icon size={16} className="shrink-0" />
                  )}
                  {s.label}
                </button>
              );
            })}
          </nav>

          {/* Active section card */}
          <div
            className="rounded-xl p-5 md:p-7"
            style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}
          >
            {sectionId === "personal" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="First name" required error={sectionErrors.firstName}>
                  <TextInput
                    value={form.personal.firstName}
                    onChange={(v) => updateField("firstName", v)}
                    error={sectionErrors.firstName}
                    placeholder="Jordan"
                  />
                </Field>
                <Field label="Last name" required error={sectionErrors.lastName}>
                  <TextInput
                    value={form.personal.lastName}
                    onChange={(v) => updateField("lastName", v)}
                    error={sectionErrors.lastName}
                    placeholder="Rivera"
                  />
                </Field>
                <Field label="Date of birth" required error={sectionErrors.dob}>
                  <TextInput
                    type="date"
                    value={form.personal.dob}
                    onChange={(v) => updateField("dob", v)}
                    error={sectionErrors.dob}
                  />
                </Field>
                <Field label="Sex" required error={sectionErrors.sex}>
                  <Select
                    value={form.personal.sex}
                    onChange={(v) => updateField("sex", v)}
                    options={["Female", "Male", "Other", "Prefer not to say"]}
                    placeholder="Select"
                    error={sectionErrors.sex}
                  />
                </Field>
                <Field label="SSN (last 4 digits)" error={sectionErrors.ssn}>
                  <TextInput
                    value={form.personal.ssn}
                    onChange={(v) => updateField("ssn", v)}
                    placeholder="1234"
                    maxLength={4}
                  />
                </Field>
              </div>
            )}

            {sectionId === "contact" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Phone number" required error={sectionErrors.phone}>
                  <TextInput
                    value={form.contact.phone}
                    onChange={(v) => updateField("phone", v)}
                    error={sectionErrors.phone}
                    placeholder="(555) 123-4567"
                  />
                </Field>
                <Field label="Email address" required error={sectionErrors.email}>
                  <TextInput
                    type="email"
                    value={form.contact.email}
                    onChange={(v) => updateField("email", v)}
                    error={sectionErrors.email}
                    placeholder="jordan@email.com"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Street address" required error={sectionErrors.address}>
                    <TextInput
                      value={form.contact.address}
                      onChange={(v) => updateField("address", v)}
                      error={sectionErrors.address}
                      placeholder="123 Maple Street, Apt 4B"
                    />
                  </Field>
                </div>
                <Field label="City" required error={sectionErrors.city}>
                  <TextInput
                    value={form.contact.city}
                    onChange={(v) => updateField("city", v)}
                    error={sectionErrors.city}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="State" required error={sectionErrors.state}>
                    <TextInput
                      value={form.contact.state}
                      onChange={(v) => updateField("state", v)}
                      error={sectionErrors.state}
                      placeholder="NY"
                    />
                  </Field>
                  <Field label="ZIP code" required error={sectionErrors.zip}>
                    <TextInput
                      value={form.contact.zip}
                      onChange={(v) => updateField("zip", v)}
                      error={sectionErrors.zip}
                      placeholder="10001"
                    />
                  </Field>
                </div>
              </div>
            )}

            {sectionId === "insurance" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Insurance provider" required error={sectionErrors.provider}>
                  <TextInput
                    value={form.insurance.provider}
                    onChange={(v) => updateField("provider", v)}
                    error={sectionErrors.provider}
                    placeholder="Blue Shield"
                  />
                </Field>
                <Field label="Policy number" required error={sectionErrors.policyNumber}>
                  <TextInput
                    value={form.insurance.policyNumber}
                    onChange={(v) => updateField("policyNumber", v)}
                    error={sectionErrors.policyNumber}
                  />
                </Field>
                <Field label="Group number">
                  <TextInput
                    value={form.insurance.groupNumber}
                    onChange={(v) => updateField("groupNumber", v)}
                  />
                </Field>
              </div>
            )}

            {sectionId === "emergency" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Contact name" required error={sectionErrors.name}>
                  <TextInput
                    value={form.emergency.name}
                    onChange={(v) => updateField("name", v)}
                    error={sectionErrors.name}
                  />
                </Field>
                <Field label="Relationship" required error={sectionErrors.relationship}>
                  <TextInput
                    value={form.emergency.relationship}
                    onChange={(v) => updateField("relationship", v)}
                    placeholder="Spouse, parent, sibling..."
                    error={sectionErrors.relationship}
                  />
                </Field>
                <Field label="Phone number" required error={sectionErrors.phone}>
                  <TextInput
                    value={form.emergency.phone}
                    onChange={(v) => updateField("phone", v)}
                    error={sectionErrors.phone}
                    placeholder="(555) 123-4567"
                  />
                </Field>
              </div>
            )}

            {sectionId === "history" && (
              <div className="grid gap-4">
                <Field label="Known allergies">
                  <TextArea
                    value={form.history.allergies}
                    onChange={(v) => updateField("allergies", v)}
                    placeholder="Penicillin, peanuts, latex..."
                  />
                </Field>
                <Field label="Existing conditions">
                  <TextArea
                    value={form.history.conditions}
                    onChange={(v) => updateField("conditions", v)}
                    placeholder="Asthma, diabetes, hypertension..."
                  />
                </Field>
                <Field label="Current medications">
                  <TextArea
                    value={form.history.medications}
                    onChange={(v) => updateField("medications", v)}
                    placeholder="Name, dosage, frequency..."
                  />
                </Field>
                <Field label="Additional notes">
                  <TextArea
                    value={form.history.notes}
                    onChange={(v) => updateField("notes", v)}
                  />
                </Field>
              </div>
            )}

            {/* Nav buttons */}
            <div className="flex items-center justify-between mt-7 pt-5" style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-md disabled:opacity-0"
                style={{ fontFamily: "Inter, sans-serif", color: COLORS.inkSoft }}
              >
                <ChevronLeft size={16} /> Back
              </button>

              {current < SECTIONS.length - 1 ? (
                <button
                  onClick={handleContinue}
                  className="flex items-center gap-1 text-sm font-medium px-4 py-2.5 rounded-md text-white"
                  style={{ fontFamily: "Inter, sans-serif", background: COLORS.ink }}
                >
                  Continue <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="flex items-center gap-1 text-sm font-medium px-4 py-2.5 rounded-md text-white"
                  style={{ fontFamily: "Inter, sans-serif", background: COLORS.complete }}
                >
                  Submit registration <Check size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

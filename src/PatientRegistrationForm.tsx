import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Validation schema
// ---------------------------------------------------------------------------
// Nigerian phone numbers: either local format (0XXXXXXXXXX, 11 digits total)
// or international format (+234XXXXXXXXXX, +234 followed by 10 digits).
const NIGERIAN_PHONE_REGEX = /^(0\d{10}|\+234\d{10})$/;

const NIGERIAN_PHONE_MESSAGE =
  "Enter a valid Nigerian phone number (e.g. 08012345678 or +2348012345678)";

function isNotFutureDate(value: string): boolean {
  if (!value) return false;
  const entered = new Date(value);
  if (Number.isNaN(entered.getTime())) return false;

  // Compare at day granularity so "today" always passes regardless of time.
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  return entered.getTime() <= today.getTime();
}

const patientRegistrationSchema = z.object({
  // --- Personal info ---
  firstName: z.string().trim().min(1, "First name is required"),
  middleName: z.string().trim().optional(),
  lastName: z.string().trim().min(1, "Last name is required"),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine(isNotFutureDate, "Date of birth cannot be in the future"),
  sex: z.enum(["male", "female", "prefer_not_to_say"], {
    errorMap: () => ({ message: "Please select a sex" }),
  }),

  // --- Contact address ---
  phoneNumber: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(NIGERIAN_PHONE_REGEX, NIGERIAN_PHONE_MESSAGE),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  streetAddress: z.string().trim().min(1, "Street address is required"),
  city: z.string().trim().min(1, "City is required"),
  lga: z.string().trim().min(1, "LGA is required"),
  state: z.string().trim().min(1, "State is required"),

  // --- Emergency contact ---
  emergencyContactName: z
    .string()
    .trim()
    .min(1, "Emergency contact name is required"),
  emergencyContactPhone: z
    .string()
    .trim()
    .min(1, "Emergency contact phone number is required")
    .regex(NIGERIAN_PHONE_REGEX, NIGERIAN_PHONE_MESSAGE),
  emergencyContactRelationship: z
    .string()
    .trim()
    .min(1, "Relationship is required"),

  // --- Medical history (all optional) ---
  knownAllergies: z.string().trim().optional(),
  existingConditions: z.string().trim().optional(),
  currentMedications: z.string().trim().optional(),
  additionalNotes: z.string().trim().optional(),
});

export type PatientRegistrationFormData = z.infer<
  typeof patientRegistrationSchema
>;

// ---------------------------------------------------------------------------
// Small presentational helpers
// ---------------------------------------------------------------------------
// Every field renders its own <label htmlFor>, and any validation error is
// rendered in a role="alert" element wired to the input via aria-describedby,
// so assistive tech announces the error and associates it with the field.

interface FieldErrorProps {
  id: string;
  message?: string;
}

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <span id={id} role="alert" className="field-error">
      {message}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export interface PatientRegistrationFormProps {
  onSubmit: (data: PatientRegistrationFormData) => void;
}

export default function PatientRegistrationForm({
  onSubmit,
}: PatientRegistrationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientRegistrationFormData>({
    resolver: zodResolver(patientRegistrationSchema),
    mode: "onBlur",
  });

  const submitHandler: SubmitHandler<PatientRegistrationFormData> = (data) => {
    onSubmit(data);
  };

  return (
    <form
      onSubmit={handleSubmit(submitHandler)}
      noValidate
      aria-label="Patient registration form"
      className="patient-registration-form"
    >
      {/* ------------------------------------------------------------- */}
      {/* Personal info                                                  */}
      {/* ------------------------------------------------------------- */}
      <fieldset>
        <legend>Personal information</legend>

        <div className="form-field">
          <label htmlFor="firstName">First name</label>
          <input
            id="firstName"
            type="text"
            aria-invalid={!!errors.firstName}
            aria-describedby={
              errors.firstName ? "firstName-error" : undefined
            }
            {...register("firstName")}
          />
          <FieldError id="firstName-error" message={errors.firstName?.message} />
        </div>

        <div className="form-field">
          <label htmlFor="middleName">Middle name</label>
          <input id="middleName" type="text" {...register("middleName")} />
        </div>

        <div className="form-field">
          <label htmlFor="lastName">Last name</label>
          <input
            id="lastName"
            type="text"
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName ? "lastName-error" : undefined}
            {...register("lastName")}
          />
          <FieldError id="lastName-error" message={errors.lastName?.message} />
        </div>

        <div className="form-field">
          <label htmlFor="dateOfBirth">Date of birth</label>
          <input
            id="dateOfBirth"
            type="date"
            aria-invalid={!!errors.dateOfBirth}
            aria-describedby={
              errors.dateOfBirth ? "dateOfBirth-error" : undefined
            }
            {...register("dateOfBirth")}
          />
          <FieldError
            id="dateOfBirth-error"
            message={errors.dateOfBirth?.message}
          />
        </div>

        <div className="form-field">
          <label htmlFor="sex">Sex</label>
          <select
            id="sex"
            defaultValue=""
            aria-invalid={!!errors.sex}
            aria-describedby={errors.sex ? "sex-error" : undefined}
            {...register("sex")}
          >
            <option value="" disabled>
              Select sex
            </option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
          <FieldError id="sex-error" message={errors.sex?.message} />
        </div>
      </fieldset>

      {/* ------------------------------------------------------------- */}
      {/* Contact address                                                */}
      {/* ------------------------------------------------------------- */}
      <fieldset>
        <legend>Contact address</legend>

        <div className="form-field">
          <label htmlFor="phoneNumber">Phone number</label>
          <input
            id="phoneNumber"
            type="tel"
            placeholder="08012345678 or +2348012345678"
            aria-invalid={!!errors.phoneNumber}
            aria-describedby={
              errors.phoneNumber ? "phoneNumber-error" : undefined
            }
            {...register("phoneNumber")}
          />
          <FieldError
            id="phoneNumber-error"
            message={errors.phoneNumber?.message}
          />
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="email-error" message={errors.email?.message} />
        </div>

        <div className="form-field">
          <label htmlFor="streetAddress">Street address</label>
          <input
            id="streetAddress"
            type="text"
            aria-invalid={!!errors.streetAddress}
            aria-describedby={
              errors.streetAddress ? "streetAddress-error" : undefined
            }
            {...register("streetAddress")}
          />
          <FieldError
            id="streetAddress-error"
            message={errors.streetAddress?.message}
          />
        </div>

        <div className="form-field">
          <label htmlFor="city">City</label>
          <input
            id="city"
            type="text"
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? "city-error" : undefined}
            {...register("city")}
          />
          <FieldError id="city-error" message={errors.city?.message} />
        </div>

        <div className="form-field">
          <label htmlFor="lga">LGA</label>
          <input
            id="lga"
            type="text"
            aria-invalid={!!errors.lga}
            aria-describedby={errors.lga ? "lga-error" : undefined}
            {...register("lga")}
          />
          <FieldError id="lga-error" message={errors.lga?.message} />
        </div>

        <div className="form-field">
          <label htmlFor="state">State</label>
          <input
            id="state"
            type="text"
            aria-invalid={!!errors.state}
            aria-describedby={errors.state ? "state-error" : undefined}
            {...register("state")}
          />
          <FieldError id="state-error" message={errors.state?.message} />
        </div>
      </fieldset>

      {/* ------------------------------------------------------------- */}
      {/* Emergency contact                                              */}
      {/* ------------------------------------------------------------- */}
      <fieldset>
        <legend>Emergency contact</legend>

        <div className="form-field">
          <label htmlFor="emergencyContactName">Contact name</label>
          <input
            id="emergencyContactName"
            type="text"
            aria-invalid={!!errors.emergencyContactName}
            aria-describedby={
              errors.emergencyContactName
                ? "emergencyContactName-error"
                : undefined
            }
            {...register("emergencyContactName")}
          />
          <FieldError
            id="emergencyContactName-error"
            message={errors.emergencyContactName?.message}
          />
        </div>

        <div className="form-field">
          <label htmlFor="emergencyContactPhone">Phone number</label>
          <input
            id="emergencyContactPhone"
            type="tel"
            placeholder="08012345678 or +2348012345678"
            aria-invalid={!!errors.emergencyContactPhone}
            aria-describedby={
              errors.emergencyContactPhone
                ? "emergencyContactPhone-error"
                : undefined
            }
            {...register("emergencyContactPhone")}
          />
          <FieldError
            id="emergencyContactPhone-error"
            message={errors.emergencyContactPhone?.message}
          />
        </div>

        <div className="form-field">
          <label htmlFor="emergencyContactRelationship">Relationship</label>
          <input
            id="emergencyContactRelationship"
            type="text"
            placeholder="e.g. Spouse, Parent, Sibling"
            aria-invalid={!!errors.emergencyContactRelationship}
            aria-describedby={
              errors.emergencyContactRelationship
                ? "emergencyContactRelationship-error"
                : undefined
            }
            {...register("emergencyContactRelationship")}
          />
          <FieldError
            id="emergencyContactRelationship-error"
            message={errors.emergencyContactRelationship?.message}
          />
        </div>
      </fieldset>

      {/* ------------------------------------------------------------- */}
      {/* Medical history (all optional)                                 */}
      {/* ------------------------------------------------------------- */}
      <fieldset>
        <legend>Medical history</legend>

        <div className="form-field">
          <label htmlFor="knownAllergies">Known allergies</label>
          <textarea id="knownAllergies" {...register("knownAllergies")} />
        </div>

        <div className="form-field">
          <label htmlFor="existingConditions">Existing conditions</label>
          <textarea
            id="existingConditions"
            {...register("existingConditions")}
          />
        </div>

        <div className="form-field">
          <label htmlFor="currentMedications">Current medications</label>
          <textarea
            id="currentMedications"
            {...register("currentMedications")}
          />
        </div>

        <div className="form-field">
          <label htmlFor="additionalNotes">Additional notes</label>
          <textarea id="additionalNotes" {...register("additionalNotes")} />
        </div>
      </fieldset>

      <button type="submit">Register patient</button>
    </form>
  );
}
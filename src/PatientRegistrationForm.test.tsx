import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PatientRegistrationForm from "./PatientRegistrationForm";

// Helper: fills in every required field with valid data, except any
// overrides passed in `skip`/`overrides`, so individual tests can isolate
// one invalid/missing field at a time.
async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<{
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    sex: string;
    phoneNumber: string;
    email: string;
    streetAddress: string;
    city: string;
    lga: string;
    state: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelationship: string;
  }> = {},
  skip: string[] = []
) {
  const values = {
    firstName: "Ada",
    lastName: "Okafor",
    dateOfBirth: "1990-05-20",
    sex: "female",
    phoneNumber: "08012345678",
    email: "ada.okafor@example.com",
    streetAddress: "12 Ogunlana Drive",
    city: "Ibadan",
    lga: "Ibadan North",
    state: "Oyo",
    emergencyContactName: "Chinedu Okafor",
    emergencyContactPhone: "08087654321",
    emergencyContactRelationship: "Spouse",
    ...overrides,
  };

  if (!skip.includes("firstName")) {
    await user.type(screen.getByLabelText(/first name/i), values.firstName);
  }
  if (!skip.includes("lastName")) {
    await user.type(screen.getByLabelText(/last name/i), values.lastName);
  }
  if (!skip.includes("dateOfBirth")) {
    await user.type(
      screen.getByLabelText(/date of birth/i),
      values.dateOfBirth
    );
  }
  if (!skip.includes("sex")) {
    await user.selectOptions(screen.getByLabelText(/sex/i), values.sex);
  }
  if (!skip.includes("phoneNumber")) {
    const phoneInputs = screen.getAllByLabelText(/^phone number$/i);
    // Contact phone number is the first "Phone number" field on the form.
    await user.type(phoneInputs[0], values.phoneNumber);
  }
  if (!skip.includes("email")) {
    await user.type(screen.getByLabelText(/email/i), values.email);
  }
  if (!skip.includes("streetAddress")) {
    await user.type(
      screen.getByLabelText(/street address/i),
      values.streetAddress
    );
  }
  if (!skip.includes("city")) {
    await user.type(screen.getByLabelText(/^city$/i), values.city);
  }
  if (!skip.includes("lga")) {
    await user.type(screen.getByLabelText(/^lga$/i), values.lga);
  }
  if (!skip.includes("state")) {
    await user.type(screen.getByLabelText(/^state$/i), values.state);
  }
  if (!skip.includes("emergencyContactName")) {
    await user.type(
      screen.getByLabelText(/contact name/i),
      values.emergencyContactName
    );
  }
  if (!skip.includes("emergencyContactPhone")) {
    const phoneInputs = screen.getAllByLabelText(/^phone number$/i);
    // Emergency contact phone is the second "Phone number" field on the form.
    await user.type(phoneInputs[1], values.emergencyContactPhone);
  }
  if (!skip.includes("emergencyContactRelationship")) {
    await user.type(
      screen.getByLabelText(/relationship/i),
      values.emergencyContactRelationship
    );
  }
}

describe("PatientRegistrationForm", () => {
  it("shows required-field errors and does not call onSubmit when required fields are missing", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/last name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/date of birth is required/i)).toBeInTheDocument();
    expect(screen.getAllByText(/phone number is required/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/street address is required/i)).toBeInTheDocument();

    // Errors are exposed as alerts wired via aria-describedby.
    const firstNameInput = screen.getByLabelText(/first name/i);
    const describedBy = firstNameInput.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const errorEl = document.getElementById(describedBy as string);
    expect(errorEl).toHaveAttribute("role", "alert");

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a future date of birth", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await fillValidForm(user, { dateOfBirth: "2099-01-01" });
    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    expect(
      await screen.findByText(/date of birth cannot be in the future/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects an invalid Nigerian phone number", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await fillValidForm(user, { phoneNumber: "123" });
    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    expect(
      await screen.findByText(/valid nigerian phone number/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await fillValidForm(user, { email: "not-an-email" });
    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    expect(
      await screen.findByText(/valid email address/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with parsed data when all required fields are valid", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await fillValidForm(user);
    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    const submitted = onSubmit.mock.calls[0][0];
    expect(submitted).toMatchObject({
      firstName: "Ada",
      lastName: "Okafor",
      dateOfBirth: "1990-05-20",
      sex: "female",
      phoneNumber: "08012345678",
      email: "ada.okafor@example.com",
      streetAddress: "12 Ogunlana Drive",
      city: "Ibadan",
      lga: "Ibadan North",
      state: "Oyo",
      emergencyContactName: "Chinedu Okafor",
      emergencyContactPhone: "08087654321",
      emergencyContactRelationship: "Spouse",
    });
  });

  it("accepts an international-format Nigerian phone number", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PatientRegistrationForm onSubmit={onSubmit} />);

    await fillValidForm(user, {
      phoneNumber: "+2348012345678",
      emergencyContactPhone: "+2348087654321",
    });
    await user.click(
      screen.getByRole("button", { name: /register patient/i })
    );

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});

export type ValidationResult<T> =
  | {
      valid: true;
      value: T;
    }
  | {
      valid: false;
      error: string;
    };

export type TrackingCredentials = {
  reference: string;
  email: string;
};

// Validate staff name
export function validateStaffName(
  input: unknown
): ValidationResult<string> {
  if (typeof input !== "string") {
    return {
      valid: false,
      error: "Staff name is required",
    };
  }

  const name = input.trim();

  if (!name) {
    return {
      valid: false,
      error: "Staff name is required",
    };
  }

  if (name.length > 80) {
    return {
      valid: false,
      error: "Staff name cannot exceed 80 characters",
    };
  }

  return {
    valid: true,
    value: name,
  };
}

// Validate hold reason
export function validateHoldReason(
  input: unknown
): ValidationResult<string> {
  if (typeof input !== "string" || !input.trim()) {
    return {
      valid: false,
      error: "Hold reason is required",
    };
  }

  const reason = input.trim();

  if (reason.length > 500) {
    return {
      valid: false,
      error: "Hold reason cannot exceed 500 characters",
    };
  }

  return {
    valid: true,
    value: reason,
  };
}

// Validate customer tracking credentials
export function validateTrackingCredentials(
  referenceInput: unknown,
  emailInput: unknown
): ValidationResult<TrackingCredentials> {
  if (
    typeof referenceInput !== "string" ||
    typeof emailInput !== "string"
  ) {
    return {
      valid: false,
      error: "Reference and email are required",
    };
  }

  const reference = referenceInput.trim();
  const email = emailInput.trim().toLowerCase();

  if (!reference || !email) {
    return {
      valid: false,
      error: "Reference and email are required",
    };
  }

  if (reference.length > 80) {
    return {
      valid: false,
      error: "Invalid order reference",
    };
  }

  if (email.length > 254) {
    return {
      valid: false,
      error: "Invalid email address",
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return {
      valid: false,
      error: "Please provide a valid email address",
    };
  }

  return {
    valid: true,
    value: {
      reference,
      email,
    },
  };
}
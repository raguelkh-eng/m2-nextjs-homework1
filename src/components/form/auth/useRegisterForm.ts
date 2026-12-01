"use client";

import * as React from "react";

export interface RegisterFormData {
  username: string;
  phoneNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  countryCode: string;
}

/**
 * Optional result passed to the onSubmit callback.
 */
export interface RegisterSubmitData extends RegisterFormData {
  /** Full international phone number (e.g. "+85512345678") */
  fullPhone: string;
}

/** Parsed backend error with field-level mapping. */
export interface BackendError {
  message: string;
  fieldErrors?: Record<string, string>;
  status?: number;
}

export interface UseRegisterFormOptions {
  /** Called when the form is submitted successfully. Receives the form data. */
  onSubmit?: (data: RegisterSubmitData) => Promise<void> | void;
}

/**
 * Encapsulates all registration form state and handlers so the component
 * stays focused on rendering. Provides a reusable `handleRegisterForm`
 * submit handler with validation, loading and error states.
 */
export function useRegisterForm(options: UseRegisterFormOptions = {}) {
  const [formData, setFormData] = React.useState<RegisterFormData>({
    username: "",
    phoneNumber: "",
    email: "",
    password: "",
    confirmPassword: "",
    // Default to Cambodia (+855) as requested.
    countryCode: "+855",
  });

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [backendError, setBackendError] = React.useState<BackendError | null>(null);

  const setCountryCode = React.useCallback(
    (code: string) =>
      setFormData((prev) => ({ ...prev, countryCode: code })),
    []
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof RegisterFormData
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear the field-level error as soon as the user starts typing again.
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) {
      setServerError(null);
    }
    if (backendError?.fieldErrors?.[field]) {
      setBackendError((prev) =>
        prev
          ? {
              ...prev,
              fieldErrors: Object.fromEntries(
                Object.entries(prev.fieldErrors ?? {}).filter(
                  ([k]) => k !== field,
                ),
              ),
            }
          : null,
      );
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const {
      username,
      phoneNumber,
      email,
      password,
      confirmPassword,
    } = formData;

    if (!username.trim()) {
      newErrors.username = "Username is required";
    } else if (username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^[\d\s\-\(\)]{6,}$/.test(phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * handleRegisterForm — registration form submission handler.
   * Prevents multiple submissions via the isLoading flag, validates all
   * required fields, and delegates the actual submission to onSubmit.
   */
  const handleRegisterForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setBackendError(null);
    setErrors({});

    if (!validate()) return;

    setIsLoading(true);
    try {
      await options.onSubmit?.({
        ...formData,
        fullPhone: `${formData.countryCode}${formData.phoneNumber}`,
      });
    } catch (err) {
      const status =
        err instanceof Error &&
        typeof (err as unknown as { status?: number }).status === "number"
          ? (err as unknown as { status: number }).status
          : 500;
      const backendData =
        err instanceof Error &&
        typeof (err as unknown as { data?: unknown }).data !== "undefined"
          ? (err as unknown as { data: unknown }).data
          : undefined;

      const parsed = parseBackendError(status, backendData);
      setBackendError(parsed);

      // Apply field-level errors to the form errors state for inline display.
      if (parsed.fieldErrors) {
        setErrors(parsed.fieldErrors);
      } else {
        setServerError(parsed.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const parseBackendError = (
    status: number,
    data: unknown,
  ): BackendError => {
    const obj = data as Record<string, unknown> | null;

    if (process.env.NODE_ENV === "development") {
      console.debug("[Registration] Backend error:", { status, data });
    }

    if (obj?.error && typeof obj.error === "object") {
      const errObj = obj.error as Record<string, unknown>;
      const description = errObj.description as string | undefined;
      const message = errObj.message as string | undefined;

      const fieldErrors: Record<string, string> = {};

      if (description && typeof description === "string") {
        try {
          const parsed = JSON.parse(description);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            for (const [key, val] of Object.entries(parsed)) {
              if (typeof val === "string") {
                fieldErrors[key] = val;
              }
            }
          }
        } catch {
          // Not JSON, treat as plain text
        }
      }

      let userMessage = "";
      if (description) {
        userMessage = description;
      } else if (message) {
        userMessage = message;
      } else {
        userMessage = "Registration failed. Please try again.";
      }

      return {
        message: mapToFriendlyMessage(userMessage, status),
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
        status,
      };
    }

    // Handle error as a plain string message
    if (typeof obj?.error === "string") {
      return {
        message: mapToFriendlyMessage(obj.error, status),
        status,
      };
    }

    if (obj?.message) {
      const fieldErrors: Record<string, string> = {};
      if (obj.fieldErrors && typeof obj.fieldErrors === "object") {
        const fe = obj.fieldErrors as Record<string, unknown>;
        for (const [key, val] of Object.entries(fe)) {
          if (typeof val === "string") {
            fieldErrors[key] = val;
          }
        }
      }
      return {
        message: mapToFriendlyMessage(obj.message as string, status),
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
        status,
      };
    }

    const fieldErrorsFromFlat: Record<string, string> = {};
    const knownFields = ["username", "email", "phoneNumber", "password", "confirmPassword"];
    for (const field of knownFields) {
      if (obj?.[field] && typeof obj[field] === "string") {
        fieldErrorsFromFlat[field] = obj[field] as string;
      }
    }
    if (Object.keys(fieldErrorsFromFlat).length > 0) {
      return {
        message: "Please fix the errors below and try again.",
        fieldErrors: fieldErrorsFromFlat,
        status,
      };
    }

    return {
      message: getStatusCodeMessage(status),
      status,
    };
  };

  const mapToFriendlyMessage = (rawMessage: string, status: number): string => {
    const lower = rawMessage.toLowerCase();

    if (
      lower.includes("email") &&
      (lower.includes("already") || lower.includes("exists") || lower.includes("taken") || status === 409)
    ) {
      return "This email is already registered. Please use another email.";
    }

    if (
      lower.includes("username") &&
      (lower.includes("already") || lower.includes("exists") || lower.includes("taken") || status === 409)
    ) {
      return "This username is already taken. Please choose another username.";
    }

    if (lower.includes("invalid email") || lower.includes("email format")) {
      return "Please enter a valid email address.";
    }

    if (lower.includes("phone") && (lower.includes("invalid") || lower.includes("format"))) {
      return "Please enter a valid phone number.";
    }

    if (
      lower.includes("password") &&
      (lower.includes("short") || lower.includes("length") || lower.includes("weak") || lower.includes("between 8"))
    ) {
      return "Your password does not meet the minimum length requirement.";
    }

    if (
      lower.includes("required") ||
      lower.includes("missing") ||
      lower.includes("blank") ||
      status === 422
    ) {
      return "Please complete all required fields.";
    }

    if (lower.includes("match") || lower.includes("same")) {
      return "Your passwords do not match.";
    }

    if (status === 401 || status === 403) {
      return "Authentication failed. Please check your credentials and try again.";
    }

    if (status === 409) {
      return "This information is already in use. Please try different values.";
    }

    if (status === 422) {
      return "Please review the entered information and try again.";
    }

    if (status >= 500) {
      return "The server encountered an error. Please try again later.";
    }

    return rawMessage || "Registration failed. Please try again.";
  };

  const getStatusCodeMessage = (status: number): string => {
    switch (status) {
      case 400:
        return "Invalid request. Please check your information and try again.";
      case 401:
        return "Authentication failed. Please try again.";
      case 403:
        return "Access denied. Please try again.";
      case 404:
        return "The requested resource was not found.";
      case 409:
        return "This information is already in use. Please try different values.";
      case 422:
        return "Please review the entered information and try again.";
      case 500:
      case 502:
      case 503:
        return "The server encountered an error. Please try again later.";
      default:
        return "Registration failed. Please try again.";
    }
  };

  const togglePassword = () => setShowPassword((prev) => !prev);
  const toggleConfirmPassword = () =>
    setShowConfirmPassword((prev) => !prev);

  return {
    formData,
    errors,
    isLoading,
    showPassword,
    showConfirmPassword,
    serverError,
    backendError,
    handleChange,
    handleRegisterForm,
    setCountryCode,
    togglePassword,
    toggleConfirmPassword,
  };
}

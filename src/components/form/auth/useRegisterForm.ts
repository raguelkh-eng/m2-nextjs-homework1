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

    if (!validate()) return;

    setIsLoading(true);
    try {
      await options.onSubmit?.({
        ...formData,
        fullPhone: `${formData.countryCode}${formData.phoneNumber}`,
      });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Registration failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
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
    handleChange,
    handleRegisterForm,
    setCountryCode,
    togglePassword,
    toggleConfirmPassword,
  };
}

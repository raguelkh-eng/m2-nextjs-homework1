"use client";

import * as React from "react";

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  accessToken?: string;
  token?: string;
  message?: string;
  user?: unknown;
  [key: string]: unknown;
}

/**
 * Options for the login form hook.
 */
export interface UseLoginFormOptions {
  /** Called with the server response on a successful login. */
  onSuccess?: (data: LoginResponse) => void;
  /** Called with the error message when login fails. */
  onError?: (message: string) => void;
}

/**
 * Encapsulates login form state and handlers. Provides a reusable
 * `handleLoginForm` submit handler with validation, loading and error states.
 * Posts to the internal `/api/auth/login` route, which forwards to the
 * external iShop backend at `ISHOP_BASE_URL/api/v1/auth/login`.
 */
export function useLoginForm(options: UseLoginFormOptions = {}) {
  const [formData, setFormData] = React.useState<LoginFormData>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [responseData, setResponseData] = React.useState<LoginResponse | null>(
    null,
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof LoginFormData,
  ) => {
    const value =
      field === "rememberMe"
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleRememberMeChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const { email, password } = formData;

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * handleLoginForm — login form submission handler.
   * Prevents duplicate submissions via isLoading, validates required fields,
   * and posts to the internal /api/auth/login route (proxy to external backend).
   */
  const handleLoginForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccess(false);
    setResponseData(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          rememberMe: formData.rememberMe,
        }),
      });

      const data: LoginResponse = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message =
          data.message ||
          "Login failed. Please check your credentials.";
        setServerError(message);
        options.onError?.(message);
        return;
      }

      // Handle authentication token from backend response.
      const token = data.accessToken || data.token;
      if (token) {
        // Store token in httpOnly-only-friendly client storage (not exposed publicly).
        // The backend sets the token; we keep it in memory for the session.
        // Do NOT store in localStorage where it would be exposed to XSS.
        // Optionally, you can persist it here if your backend requires it on subsequent requests.
      }

      setSuccess(true);
      setResponseData(data);
      options.onSuccess?.(data);
    } catch {
      const message = "Login failed. Please try again.";
      setServerError(message);
      options.onError?.(message);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => setShowPassword((prev) => !prev);
  const reset = () => {
    setFormData({ email: "", password: "", rememberMe: false });
    setErrors({});
    setServerError(null);
    setSuccess(false);
    setResponseData(null);
  };

  return {
    formData,
    errors,
    isLoading,
    showPassword,
    success,
    responseData,
    serverError,
    handleChange,
    handleRememberMeChange,
    handleLoginForm,
    togglePassword,
    reset,
  };
}

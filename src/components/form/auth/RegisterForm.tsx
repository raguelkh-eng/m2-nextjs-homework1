"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Mail,
  Lock,
  Phone,
  User,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useRegisterForm } from "./useRegisterForm";
import { CountrySelector } from "./CountrySelector";

export default function RegisterForm() {
  const router = useRouter();

  const {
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
  } = useRegisterForm({
    onSubmit: async (data) => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          phoneNumber: data.fullPhone,
          ...(data.username ? { username: data.username } : {}),
        }),
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        const err = new Error(
          result.error?.description ||
            result.error?.message ||
            result.message ||
            `Request failed with status ${res.status}`,
        ) as Error & { status?: number; data?: unknown };
        err.status = res.status;
        err.data = result;
        throw err;
      }

      // Handle authentication token from backend response if present.
      const token = (result as { accessToken?: string; token?: string })
        ?.accessToken ||
        (result as { accessToken?: string; token?: string })?.token;

      router.push("/login");
    },
  });

  const { username, phoneNumber, email, password, confirmPassword, countryCode } =
    formData;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-card text-card-foreground rounded-2xl shadow-lg border border-border/60">
          <div className="px-8 pt-10 pb-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-4">
                <User className="size-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Create an account</h2>
              <p className="text-muted-foreground mt-2">
                Join us today! Fill in the details below to get started.
              </p>
            </div>

            <form onSubmit={handleRegisterForm} className="space-y-5">
              {serverError || (backendError?.message && !backendError?.fieldErrors) ? (
                <div
                  role="alert"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm mb-4"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  <span>
                    {serverError || backendError?.message}
                  </span>
                </div>
              ) : null}

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <User className="size-4 shrink-0 text-muted-foreground" />
                  Username
                </label>
                <div className="relative">
                  <Input
                    id="username"
                    type="text"
                    placeholder="e.g. john_doe"
                    value={username}
                    onChange={(e) => handleChange(e, "username")}
                    className={cn(
                      "pl-10",
                      errors.username && "border-destructive focus-visible:ring-destructive/20"
                    )}
                  />
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4 pointer-events-none">
                    <User className="size-4" />
                  </div>
                </div>
                {errors.username && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.username}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Phone className="size-4 shrink-0 text-muted-foreground" />
                  Phone Number
                </label>
                <div className="relative">
                  <div className="flex items-center w-full">
                    <CountrySelector
                      value={countryCode}
                      onChange={setCountryCode}
                      className="shrink-0 min-w-[150px]"
                      error={!!errors.phoneNumber}
                    />
                    <Input
                      id="phoneNumber"
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={phoneNumber}
                      onChange={(e) => handleChange(e, "phoneNumber")}
                      className={cn(
                        "flex-1 pl-3 pr-10 rounded-r-lg border-l-0",
                        errors.phoneNumber && "border-destructive focus-visible:ring-destructive/20"
                      )}
                    />
                  </div>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4 pointer-events-none">
                    <Phone className="size-4" />
                  </div>
                </div>
                {errors.phoneNumber && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Mail className="size-4 shrink-0 text-muted-foreground" />
                  Email Address
                </label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => handleChange(e, "email")}
                    className={cn(
                      "pl-10",
                      errors.email && "border-destructive focus-visible:ring-destructive/20"
                    )}
                  />
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4 pointer-events-none">
                    <Mail className="size-4" />
                  </div>
                </div>
                {errors.email && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Lock className="size-4 shrink-0 text-muted-foreground" />
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={togglePassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="text-xs text-primary-foreground hover:text-primary/80 transition-colors"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => handleChange(e, "password")}
                    className={cn(
                      "pr-10",
                      errors.password && "border-destructive focus-visible:ring-destructive/20"
                    )}
                  />
                  <button
                    type="button"
                    onClick={togglePassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-primary-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Lock className="size-4 shrink-0 text-muted-foreground" />
                    Confirm Password
                  </label>
                  <button
                    type="button"
                    onClick={toggleConfirmPassword}
                    aria-label={
                      showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                    className="text-xs text-primary-foreground hover:text-primary/80 transition-colors"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => handleChange(e, "confirmPassword")}
                    className={cn(
                      "pr-10",
                      errors.confirmPassword && "border-destructive focus-visible:ring-destructive/20"
                    )}
                  />
                  <button
                    type="button"
                    onClick={toggleConfirmPassword}
                    aria-label={
                      showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-primary-foreground transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full py-3 text-lg font-medium transition-all disabled:opacity-70"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 shrink-0 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </div>
          <div className="px-8 py-6">
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-primary font-medium hover:text-primary/80 transition-colors"
              >
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
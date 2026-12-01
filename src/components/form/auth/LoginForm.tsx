"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLoginForm } from "./useLoginForm";

export default function LoginForm() {
  const router = useRouter();

  const {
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
  } = useLoginForm({
    onSuccess: (data) => {
      console.log("Login successful:", data);
      router.push("/");
    },
    onError: (message) => {
      console.error("Login error:", message);
    },
  });

  const { usernameOrEmail, password, rememberMe } = formData;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-card text-card-foreground rounded-2xl shadow-lg border border-border/60">
          <div className="px-8 pt-10 pb-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-4">
                <User className="size-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
              <p className="text-muted-foreground mt-2">
                Enter your details below to sign in to your account.
              </p>
            </div>

            {/* Success feedback */}
            {success && responseData && (
              <div
                role="status"
                className="flex items-center gap-3 px-4 py-3 rounded-lg bg-green/50 border border-green/20 text-green-foreground text-sm mb-5"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  {responseData.message ?? "Login successful!"}
                </span>
              </div>
            )}

            {/* Error feedback */}
            {serverError && (
              <div
                role="alert"
                className="flex items-center gap-3 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
              >
                <AlertCircle className="size-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleLoginForm} className="space-y-5">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <User className="size-4 shrink-0 text-muted-foreground" />
                  Email or Username
                </label>
                <div className="relative">
                  <Input
                    id="usernameOrEmail"
                    type="text"
                    placeholder="e.g. john_doe or you@example.com"
                    value={usernameOrEmail}
                    onChange={(e) => handleChange(e, "usernameOrEmail")}
                    className={cn(
                      "pl-10",
                      errors.usernameOrEmail &&
                        "border-destructive focus-visible:ring-destructive/20",
                    )}
                  />
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4 pointer-events-none">
                    <User className="size-4" />
                  </div>
                </div>
                {errors.usernameOrEmail && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1">
                    <AlertCircle className="size-3" />
                    {errors.usernameOrEmail}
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
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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
                      errors.password &&
                        "border-destructive focus-visible:ring-destructive/20",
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

              {/* Remember me + Forgot password row */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={handleRememberMeChange}
                    className="rounded border-input text-primary bg-background focus:ring-ring focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <span className="text-foreground">Remember me</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-primary text-sm font-medium hover:text-primary/80 transition-colors"
                >
                  Forgot password?
                </Link>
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
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </div>
          <div className="px-8 py-6">
            <p className="text-sm text-center text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-primary font-medium hover:text-primary/80 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

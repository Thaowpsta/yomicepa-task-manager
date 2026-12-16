import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordChecklist } from "../components/PasswordChecklist";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../auth/useAuth";
import type { ApiErrorResponse } from "../types/auth";
import { capitalizeWords } from "../utils/nameFormatting";
import { isPasswordValid } from "../utils/passwordValidation";

export const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fullNameTouched, setFullNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const normalizedEmail = email.trim();
  const fullNameError = (submitted || fullNameTouched) && !fullName.trim()
    ? "Full name is required."
    : "";
  const emailError = (submitted || emailTouched)
    ? !normalizedEmail
      ? "Email address is required."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ? "Enter a valid email address, such as name@example.com."
        : ""
    : "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitted(true);
    setPasswordTouched(true);
    setErrorMessage("");
    setSuccessMessage("");
    const formattedFullName = capitalizeWords(fullName);
    setFullName(formattedFullName);
    const hasInvalidFields = !formattedFullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    if (hasInvalidFields || !isPasswordValid(password)) {
      if (!isPasswordValid(password)) {
        setErrorMessage("Please complete the password requirements shown above.");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await signup({ email: normalizedEmail, fullName: formattedFullName, password });
      setSuccessMessage(`${message} You can now sign in.`);
      window.setTimeout(() => navigate("/signin", { replace: true, state: { email } }), 1200);
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        setErrorMessage(error.response?.data.error?.message ?? "We couldn't create your account. Please try again.");
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Your next chapter"
      title="Start with a little space."
      description="Create your account and give your ideas somewhere to land."
      footer={<>Already have an account? <Link to="/signin" className="font-semibold text-moss hover:text-ink">Sign in</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-ink">Full name</label>
          <input id="fullName" name="fullName" autoComplete="name" required maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} onBlur={() => { setFullNameTouched(true); setFullName((value) => capitalizeWords(value)); }} aria-invalid={Boolean(fullNameError)} aria-describedby={fullNameError ? "fullName-error" : undefined} className={`form-input capitalize ${fullNameError ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`} placeholder="Alex Morgan" />
          {fullNameError && <p id="fullName-error" className="mt-1.5 text-xs text-red-600" role="alert">{fullNameError}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-ink">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} onBlur={() => setEmailTouched(true)} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "email-error" : undefined} className={`form-input ${emailError ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`} placeholder="you@example.com" />
          {emailError && <p id="email-error" className="mt-1.5 text-xs text-red-600" role="alert">{emailError}</p>}
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-ink">Password</label>
          <PasswordInput id="password" name="password" autoComplete="new-password" required value={password} onChange={(event) => { setPassword(event.target.value); setPasswordTouched(true); }} onBlur={() => setPasswordTouched(true)} aria-describedby="password-rules" aria-invalid={passwordTouched && !isPasswordValid(password)} placeholder="Create a strong password" />
          <div id="password-rules"><PasswordChecklist password={password} visible={passwordTouched} /></div>
        </div>

        {errorMessage && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}
        {successMessage && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{successMessage}</p>}

        <button type="submit" disabled={isSubmitting} className="primary-button">
          {isSubmitting ? <><span className="spinner" aria-hidden="true" />Creating your account…</> : <>Create account <span aria-hidden="true">→</span></>}
        </button>
        <p className="text-center text-xs leading-5 text-slate-400">By continuing, you agree to keep things kind and your password private.</p>
      </form>
    </AuthLayout>
  );
};
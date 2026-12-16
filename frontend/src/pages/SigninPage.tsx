import { useState, type FormEvent } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate, type Location } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";
import type { ApiErrorResponse } from "../types/auth";

interface SigninLocationState {
  from?: Location;
  email?: string;
}

export const SigninPage = () => {
  const { signin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as SigninLocationState | null;
  const [email, setEmail] = useState(locationState?.email ?? "");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await signin({ email, password });
      const destination = locationState?.from?.pathname ?? "/dashboard";
      navigate(destination, { replace: true });
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const statusCode = error.response?.status;
        setErrorMessage(statusCode === 401
          ? "That email and password don't match. Please try again."
          : error.response?.data.error?.message ?? "We couldn't reach the server. Check your connection and try again.");
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Pick up where you left off."
      description="Sign in to find your plans right where you left them."
      footer={<>New to TickWise? <Link to="/signup" className="font-semibold text-moss hover:text-ink">Create an account</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-ink">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="form-input" placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-ink">Password</label>
          <PasswordInput id="password" name="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
        </div>
        {errorMessage && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}
        <button type="submit" disabled={isSubmitting} className="primary-button">
          {isSubmitting ? <><span className="spinner" aria-hidden="true" />Signing in…</> : <>Sign in <span aria-hidden="true">→</span></>}
        </button>
      </form>
    </AuthLayout>
  );
};
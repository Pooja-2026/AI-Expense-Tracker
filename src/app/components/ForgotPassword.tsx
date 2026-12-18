import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Wallet, Mail, AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

export function ForgotPassword({ onBackToLogin }: ForgotPasswordProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [touched, setTouched] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validateEmail = (value: string): string | undefined => {
    if (!value) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return "Please enter a valid email address";
    }
    return undefined;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (touched) {
      setError(validateEmail(value));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateEmail(email));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    setTouched(true);
    setError(emailError);

    if (!emailError) {
      try {
        const response = await fetch("http://127.0.0.1:5000/api/forgot-password", {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await response.json();

        if (response.ok) {
          setIsSubmitted(true);
        } else {
          setError(data.error || "Failed to process request");
        }
      } catch (err) {
        setError("Error connecting to server");
      }
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Left Side - Success Message */}
        <div className="flex items-center justify-center p-8 bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
          <div className="w-full max-w-md">
            {/* Logo & Title */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl mb-4">
                <Wallet className="size-10 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                AI Expense Tracker
              </h1>
            </div>

            {/* Success Message */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-green-100 rounded-full mb-4">
                  <CheckCircle className="size-12 text-green-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-3">Check Your Email</h2>
                <p className="text-gray-600 mb-6">
                  We've sent password reset instructions to <strong>{email}</strong>
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> This is a demo app. In a real application, you would receive an email with a password reset link.
                  </p>
                </div>
                <Button
                  onClick={onBackToLogin}
                  className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-base font-semibold"
                >
                  <ArrowLeft className="size-4 mr-2" />
                  Back to Login
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="hidden lg:block relative overflow-hidden bg-gradient-to-br from-purple-600 to-blue-600">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&q=80"
              alt="Finance and Savings"
              className="w-full h-full object-cover opacity-40"
            />
          </div>
          <div className="relative h-full flex items-center justify-center p-12 text-white">
            <div className="max-w-lg text-center">
              <h2 className="text-5xl font-bold mb-6 leading-tight">
                We've Got You Covered
              </h2>
              <p className="text-xl text-purple-100 leading-relaxed">
                Forgot your password? No worries! We'll help you get back to managing your finances in no time.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side - Forgot Password Form */}
      <div className="flex items-center justify-center p-8 bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
        <div className="w-full max-w-md">
          {/* Logo & Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl mb-4">
              <Wallet className="size-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
              AI Expense Tracker
            </h1>
            <p className="text-gray-600">Reset your password</p>
          </div>

          {/* Forgot Password Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <button
              onClick={onBackToLogin}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 text-sm"
            >
              <ArrowLeft className="size-4" />
              Back to login
            </button>

            <h2 className="text-2xl font-semibold text-gray-900 mb-3">Forgot Password?</h2>
            <p className="text-gray-600 mb-6">
              No worries! Enter your email address and we'll send you instructions to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={handleBlur}
                    className={`pl-11 h-12 ${error && touched ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                  />
                </div>
                {error && touched && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle className="size-4" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-base font-semibold"
              >
                Send Reset Link
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block relative overflow-hidden bg-gradient-to-br from-purple-600 to-blue-600">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&q=80"
            alt="Finance and Savings"
            className="w-full h-full object-cover opacity-40"
          />
        </div>
        <div className="relative h-full flex items-center justify-center p-12 text-white">
          <div className="max-w-lg text-center">
            <h2 className="text-5xl font-bold mb-6 leading-tight">
              We've Got You Covered
            </h2>
            <p className="text-xl text-purple-100 leading-relaxed">
              Forgot your password? No worries! We'll help you get back to managing your finances in no time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

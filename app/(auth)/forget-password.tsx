import React, { FC, useState } from 'react';
import AuthLayout from './_layout';
import { useAuth } from '../../src/utils/auth-utilities';

const ForgotPasswordForm: FC = () => {
    const { handlePasswordReset, setCurrentView } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        await handlePasswordReset(email);
        setIsLoading(false);
    };

    return (
        <AuthLayout title="Reset Password">
            <form className="space-y-6" onSubmit={handleSubmit}>
                <p className="text-sm text-gray-500 text-center">
                    Enter the email address associated with your account to receive a password reset link.
                </p>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email Address
                    </label>
                    <div className="mt-1">
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                            placeholder="you@example.com"
                        />
                    </div>
                </div>

                <div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 transition-colors duration-200"
                    >
                        {isLoading ? (
                             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            'Send Reset Link'
                        )}
                    </button>
                </div>
            </form>
            
            {/* Back to Login Button */}
            <div className="mt-4">
                <button
                    type="button"
                    onClick={() => setCurrentView('login')}
                    className="w-full flex justify-center py-2 px-4 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
                >
                    &larr; Back to Sign In
                </button>
            </div>
        </AuthLayout>
    );
};

export default ForgotPasswordForm;
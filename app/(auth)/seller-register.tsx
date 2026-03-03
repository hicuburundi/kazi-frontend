import React, { FC, useState } from 'react';
import AuthLayout from './_layout';
import { useAuth } from '../../src/utils/auth-utilities';

const SellerRegisterForm: FC = () => {
    const { handleSellerRegister, setCurrentView } = useAuth();
    const [shopName, setShopName] = useState('');
    const [taxId, setTaxId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        await handleSellerRegister(email, password, shopName, taxId);
        setIsLoading(false);
    };

    return (
        <AuthLayout title="Seller Sign Up">
            <form className="space-y-6" onSubmit={handleSubmit}>
                <p className="text-sm text-gray-500 text-center">
                    Register your shop. Verification will be completed by an admin after sign up.
                </p>
                <div>
                    <label htmlFor="shopName" className="block text-sm font-medium text-gray-700">
                        Shop Name
                    </label>
                    <div className="mt-1">
                        <input
                            id="shopName"
                            name="shopName"
                            type="text"
                            required
                            value={shopName}
                            onChange={(e) => setShopName(e.target.value)}
                            className="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                            placeholder="The Kazi Store"
                        />
                    </div>
                </div>
                
                <div>
                    <label htmlFor="taxId" className="block text-sm font-medium text-gray-700">
                        Tax ID / Business Registration Number
                    </label>
                    <div className="mt-1">
                        <input
                            id="taxId"
                            name="taxId"
                            type="text"
                            required
                            value={taxId}
                            onChange={(e) => setTaxId(e.target.value)}
                            className="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                            placeholder="TRN-123456789"
                        />
                    </div>
                </div>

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
                            className="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                            placeholder="shop.contact@example.com"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Password (min 6 characters)
                    </label>
                    <div className="mt-1">
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                <div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 transition-colors duration-200"
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            'Register Shop & Sign Up'
                        )}
                    </button>
                </div>
            </form>
        </AuthLayout>
    );
};

export default SellerRegisterForm;
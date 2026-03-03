import React, { FC } from 'react';
// Corrected path/hook name assumption: useAuth from a general auth utility file
import { useAuth } from '../src/utils/auth-utilities'; 
import { useConfirmConnection } from '../src/utils/function-utilities';
import { getAuth, signOut } from 'firebase/auth';

// Define the assumed structure of the function response data for type safety
interface FunctionResponseData {
  message: string;
  role: string;
  timestamp: number;
}


const App: FC = () => {
  // Assuming 'useAuth' provides user, authReady, and possibly role, handleSignOut
  const { user, authReady, role, handleSignOut } = useAuth(); 
  
  const { status, data, error, callFunction } = useConfirmConnection();
  const functionData = data as FunctionResponseData | null;

  // The handleLogout function is handled by handleSignOut provided by the context
  const handleLogout = handleSignOut; 

  if (!authReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <p className="text-xl font-semibold text-gray-700">Loading user session...</p>
      </div>
    );
  }

  const statusColor = {
    idle: 'bg-gray-100 border-gray-300',
    loading: 'bg-yellow-100 border-yellow-500',
    success: 'bg-green-100 border-green-500',
    error: 'bg-red-100 border-red-500',
  };

  const getDisplayName = () => {
    return user?.displayName || user?.email?.split('@')[0] || 'User';
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 sm:p-10 font-sans">
      <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-xl p-6 md:p-10">
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <h1 className="text-3xl font-extrabold text-indigo-700">
            KAZI Dashboard
          </h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition duration-200 shadow-md"
          >
            Logout
          </button>
        </div>

        {/* User Information Card */}
        <div className="mb-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
          <h2 className="text-2xl font-bold text-indigo-800 mb-4">Welcome, {getDisplayName()}!</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <p><strong>User ID (UID):</strong> <span className="text-sm font-mono truncate">{user?.uid || 'N/A'}</span></p>
            <p><strong>Role (Frontend Cache):</strong> <span className="font-semibold text-purple-700">{role || 'Unknown'}</span></p>
          </div>
        </div>

        {/* Cloud Function Connection Test Card */}
        <div className="p-6 border border-gray-300 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Cloud Function Test</h2>
          <p className="text-gray-600 mb-6">
            Click the button below to call the secure, authenticated `confirmConnection` Cloud Function. This verifies both your deployment and your user's security token.
          </p>
          
          <button
            onClick={callFunction}
            disabled={status === 'loading'}
            className="w-full py-3 px-6 text-lg font-bold rounded-lg transition duration-200 ease-in-out 
                       bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {status === 'loading' && (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {status === 'loading' ? 'Calling Backend...' : 'Test Cloud Function Connection'}
          </button>

          <div className={`mt-6 p-4 border-l-4 rounded-md ${statusColor[status]} transition-all duration-300`}>
            <h3 className="font-semibold text-lg mb-2">Function Call Status: <span className="capitalize">{status}</span></h3>
            
            {status === 'success' && functionData && (
              <div className="space-y-2">
                <p className="font-mono text-sm text-gray-800 bg-white p-2 rounded border border-green-300">
                  ✅ Backend Message: {functionData.message}
                </p>
                <p className="text-sm text-gray-700">
                  Backend Confirmed Role: <strong className="text-lg text-purple-600">{functionData.role}</strong>
                </p>
                <p className="text-xs text-gray-500">
                  Received Time: {new Date(functionData.timestamp).toLocaleTimeString()}
                </p>
              </div>
            )}
            
            {status === 'error' && (
              <p className="text-red-700 font-medium bg-white p-2 rounded">
                ❌ Error: {error}
              </p>
            )}

            {status === 'idle' && (
              <p className="text-gray-500">
                Awaiting function call.
              </p>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default App;
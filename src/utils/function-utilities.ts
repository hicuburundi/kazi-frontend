import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFunctions, httpsCallable, Functions, HttpsCallableResult } from 'firebase/functions';
import { getAuth } from 'firebase/auth';
import { useEffect, useState } from 'react';

// Environment variables provided by the Canvas environment
declare const __firebase_config: string;

let firebaseApp: FirebaseApp | null = null;
let firebaseFunctions: Functions | null = null;

/**
 * Initializes Firebase App and Functions services.
 * Must be called once at the root of the application (e.g., in _layout.tsx).
 */
export const initializeFunctionServices = (): void => {
  if (firebaseApp) return;

  try {
    const firebaseConfig = JSON.parse(__firebase_config);
    
    // 1. Initialize the Firebase Client App
    firebaseApp = initializeApp(firebaseConfig);
    
    // 2. Initialize the Functions client
    // Note: If you were running the functions locally (using the emulator), 
    // you would set the region and connect to the emulator here.
    firebaseFunctions = getFunctions(firebaseApp, 'us-central1'); // Assuming 'us-central1' is your function region
    
    console.log('Firebase App and Functions Client Initialized.');
  } catch (error) {
    console.error('Failed to initialize Firebase services:', error);
  }
};


/**
 * Custom React hook to call the 'confirmConnection' Cloud Function.
 * This function is used to securely test the connection to the backend.
 * @returns {object} status, data, error, and the call function.
 */
export const useConfirmConnection = () => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const callFunction = async () => {
    if (!firebaseFunctions) {
      setError('Firebase Functions client is not initialized.');
      return;
    }

    setStatus('loading');
    setData(null);
    setError(null);

    try {
      // 1. Get the reference to the callable function
      const confirmConnection = httpsCallable(firebaseFunctions, 'confirmConnection');
      
      // 2. Call the function (no data payload needed for this test)
      const result: HttpsCallableResult = await confirmConnection({});

      // 3. Process the result from the backend
      setData(result.data);
      setStatus('success');
      
    } catch (err: any) {
      console.error('Error calling confirmConnection:', err);
      // The error object from a callable function is often a FirebaseFunctions.HttpsError
      const errorMessage = err.message || 'An unknown error occurred during the function call.';
      setError(errorMessage);
      setStatus('error');
    }
  };

  return { status, data, error, callFunction };
};
import React, { createContext, useContext } from 'react';
import { AuthContextType } from './auth-types';

// --- Utility Functions for TTS (Text-to-Speech) ---

/**
 * Converts a base64 encoded string into an ArrayBuffer.
 * This is used to decode the raw PCM audio data from the API.
 * @param base64 The base64 string.
 * @returns The ArrayBuffer containing the binary data.
 */
export const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    try {
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    } catch (e) {
        console.error("Error decoding base64 audio data:", e);
        throw new Error("Invalid base64 string for audio data.");
    }
};

/**
 * Helper function to write a string into a DataView at a specific offset.
 * @param view The DataView to write to.
 * @param offset The starting offset.
 * @param string The string to write.
 */
const writeString = (view: DataView, offset: number, string: string): void => {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
};

/**
 * Converts 16-bit Signed PCM audio data (raw API output) into a playable WAV Blob.
 * This function constructs the necessary WAV file headers (RIFF, fmt, data).
 * @param pcmData An Int16Array of the raw PCM audio data.
 * @param sampleRate The sample rate (e.g., 16000 or 24000).
 * @returns A Blob object containing the WAV file data.
 */
export const pcmToWav = (pcmData: Int16Array, sampleRate: number): Blob => {
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8); 
    const blockAlign = numChannels * (bitsPerSample / 8); 

    // Total size of the WAV file = 44 bytes header + data chunk size
    const buffer = new ArrayBuffer(44 + pcmData.length * 2); 
    const view = new DataView(buffer);

    // --- RIFF Header ---
    writeString(view, 0, 'RIFF'); // Chunk ID (0-3)
    view.setUint32(4, 36 + pcmData.length * 2, true); // Chunk Size (4-7)
    writeString(view, 8, 'WAVE'); // Format (8-11)

    // --- fmt Sub-chunk ---
    writeString(view, 12, 'fmt '); // Sub-chunk 1 ID (12-15)
    view.setUint32(16, 16, true); // Sub-chunk 1 Size (16-19) - 16 for PCM
    view.setUint16(20, 1, true); // Audio Format (20-21) - 1 for PCM
    view.setUint16(22, numChannels, true); // Num Channels (22-23)
    view.setUint32(24, sampleRate, true); // Sample Rate (24-27)
    view.setUint32(28, byteRate, true); // Byte Rate (28-31)
    view.setUint16(32, blockAlign, true); // Block Align (32-33)
    view.setUint16(34, bitsPerSample, true); // Bits Per Sample (34-35)

    // --- data Sub-chunk ---
    writeString(view, 36, 'data'); // Sub-chunk 2 ID (36-39)
    view.setUint32(40, pcmData.length * 2, true); // Sub-chunk 2 Size (40-43)

    // Write the PCM audio data
    let offset = 44;
    for (let i = 0; i < pcmData.length; i++) {
        // Write as Int16 (signed 16-bit)
        view.setInt16(offset, pcmData[i], true); 
        offset += 2;
    }

    return new Blob([view], { type: 'audio/wav' });
};

/**
 * Wrapper for fetch with exponential backoff for retries.
 * Used for reliable API calls (especially TTS).
 * @param url The API endpoint URL.
 * @param options The RequestInit options for fetch.
 * @param maxRetries Maximum number of retries.
 * @param delay Initial delay in milliseconds.
 * @returns The successful Response object.
 */
export const fetchWithRetry = async (url: string, options: RequestInit, maxRetries = 5, delay = 1000): Promise<Response> => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                // If it's a 4xx or 5xx, we might retry based on the error nature, but generally,
                // we only retry for network errors or temporary service issues.
                // For simplicity, we assume any non-ok is retryable here unless it's the last attempt.
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response;
        } catch (error: any) {
            // Log the retry attempt (but not as an error)
            console.log(`Fetch attempt ${i + 1} failed. Retrying in ${delay * Math.pow(2, i)}ms...`);
            if (i === maxRetries - 1) {
                console.error("Fetch failed after maximum retries:", error);
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
    // Safety return, though the loop should throw on last attempt
    throw new Error('Fetch failed after maximum retries'); 
};

// --- Context Definition ---

// Create the context, casting the initial value to the required type (null is necessary 
// as the actual value is only provided within AuthProvider)
export const AuthContext = createContext<AuthContextType | null>(null);

/**
 * Custom hook to consume the AuthContext, ensuring it is used within a Provider.
 * @returns The typed AuthContext value.
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
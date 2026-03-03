import React, { FC } from 'react';
import { Redirect } from 'expo-router';
import App from './_layout'; // Import the main app component (Auth Provider)

/**
 * This component is the root route ('/') for Expo Router.
 * Because all navigation is managed internally by the AppNavigator within _layout.tsx,
 * this component simply acts as the entry point wrapper.
 * * NOTE: In a traditional Expo Router setup, you might use <Redirect href="/login" /> here,
 * but since we are managing the view state globally in AuthContext, we just load the main layout.
 */
const RootRoute: FC = () => {
    // App Navigator inside _layout.tsx handles the actual view switching (login/dashboard).
    // We just return the main app structure here.
    return <App />;
};

export default RootRoute;
import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChange, getCurrentUser } from "../lib/firebase";

const GlobalContext = createContext();
export const useGlobalContext = () => useContext(GlobalContext);

const GlobalProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up Firebase auth state listener
    const unsubscribe = onAuthStateChange(async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        try {
          const userData = await getCurrentUser();
          if (userData) {
            setIsLoggedIn(true);
            setUser(userData);
          }
        } catch (error) {
          console.log('Error fetching user data:', error);
          setIsLoggedIn(false);
          setUser(null);
        }
      } else {
        // User is signed out
        setIsLoggedIn(false);
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <GlobalContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        user,
        setUser,
        loading,
        isLoading: loading, // For backward compatibility
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default GlobalProvider;
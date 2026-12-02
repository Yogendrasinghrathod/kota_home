import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { subscribeToAuthState, getCurrentUser } from "../config/services/authService";
import { cacheKeys, clearCache, setCache } from "../config/queryCache.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef(user);
  const loginInProgressRef = useRef(false);
  userRef.current = user;

  const setUser = useCallback((next) => {
    userRef.current = next;
    if (next) {
      setCache(cacheKeys.me(), { user: next });
    } else {
      clearCache();
    }
    setUserState(next);
  }, []);

  const setLoginInProgress = useCallback((value) => {
    loginInProgressRef.current = value;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
      if (!firebaseUser) {
        if (!cancelled) {
          // Avoid wiping the just-set app user while custom-token sign-in settles
          if (!loginInProgressRef.current) {
            setUser(null);
          }
          setLoading(false);
        }
        return;
      }

      const alreadyReady =
        userRef.current?.firebaseUid === firebaseUser.uid;

      if (alreadyReady) {
        if (!cancelled) {
          loginInProgressRef.current = false;
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getCurrentUser();
        if (!cancelled) setUser(data.user);
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error("Auth initialization error:", error);
          if (!cancelled && !loginInProgressRef.current) setUser(null);
        }
      } finally {
        if (!cancelled) {
          loginInProgressRef.current = false;
          setLoading(false);
        }
      }
    });

    // Safety net: if Firebase never reports an auth state, don't block the app forever.
    const safetyTimer = setTimeout(() => {
      if (!cancelled) setLoading(false);
    }, 10000);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, [setUser]);

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      setLoginInProgress,
    }),
    [user, loading, setUser, setLoginInProgress]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type AdminTokenContextValue = {
  adminToken: string;
  setAdminToken: (token: string) => void;
  clearAdminToken: () => void;
};

const AdminTokenContext = createContext<AdminTokenContextValue | undefined>(
  undefined,
);

type AdminTokenProviderProps = {
  children: ReactNode;
};

export function AdminTokenProvider({ children }: AdminTokenProviderProps) {
  const STORAGE_KEY = "opotin_admin_token";

  const [adminToken, setAdminTokenState] = useState<string>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      // sessionStorage may be unavailable in some environments
      return "";
    }
  });

  const setAdminToken = useCallback((token: string) => {
    try {
      if (token) {
        sessionStorage.setItem(STORAGE_KEY, token);
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error("Error occurred while setting admin token:", error);
    }

    setAdminTokenState(token);
  }, []);

  const clearAdminToken = useCallback(() => setAdminToken(""), [setAdminToken]);

  const value = useMemo(
    () => ({
      adminToken,
      setAdminToken,
      clearAdminToken,
    }),
    [adminToken, setAdminToken, clearAdminToken],
  );

  return (
    <AdminTokenContext.Provider value={value}>
      {children}
    </AdminTokenContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminToken() {
  const context = useContext(AdminTokenContext);

  if (!context) {
    throw new Error("useAdminToken must be used within an AdminTokenProvider");
  }

  return context;
}

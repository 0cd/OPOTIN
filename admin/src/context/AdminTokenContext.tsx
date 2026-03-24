import {
  createContext,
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
  const [adminToken, setAdminToken] = useState("");

  const value = useMemo(
    () => ({
      adminToken,
      setAdminToken,
      clearAdminToken: () => setAdminToken(""),
    }),
    [adminToken],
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

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PropsWithChildren } from "react";
import type { User } from "../api/types";
import { createServices } from "../api/services";
interface Session {
  token: string;
  user: User;
}
interface SessionContextValue {
  session: Session | null;
  signIn: (token: string) => Promise<void>;
  signOut: () => void;
  updateUser: (token: string, user: User) => void;
  revision: number;
  refresh: () => void;
  isCurrent: (token: string) => boolean;
}
const SessionContext = createContext<SessionContextValue | null>(null);
export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [revision, setRevision] = useState(0);
  const tokenRef = useRef<string | null>(null);
  const attempt = useRef(0);
  const signOut = useCallback(() => {
    attempt.current++;
    tokenRef.current = null;
    setSession(null);
    setRevision(0);
  }, []);
  const signIn = useCallback(async (token: string) => {
    const current = ++attempt.current;
    const user = await createServices(token).me();
    if (current !== attempt.current) return;
    tokenRef.current = token;
    setSession({ token, user });
  }, []);
  const updateUser = useCallback((token: string, user: User) => {
    if (tokenRef.current !== token) return;
    setSession((current) =>
      current?.token === token ? { ...current, user } : current,
    );
  }, []);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const isCurrent = useCallback(
    (token: string) => tokenRef.current === token,
    [],
  );
  return (
    <SessionContext.Provider
      value={{
        session,
        signIn,
        signOut,
        updateUser,
        revision,
        refresh,
        isCurrent,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider ausente");
  return value;
}
export function useApi() {
  const { session } = useSession();
  return useMemo(() => createServices(session?.token ?? ""), [session?.token]);
}

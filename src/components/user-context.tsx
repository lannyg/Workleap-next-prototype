"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  userProfiles,
  getUserProfile,
  getUserChatResponse,
  getUserSuggestedQuestions,
  type UserProfile,
} from "@/data/users";

interface UserContextValue {
  activeUser: UserProfile;
  switchUser: (id: string) => void;
  allUsers: UserProfile[];
  getChatResponse: (signalId: string, question: string) => string;
  getSuggestedQuestions: (signalId: string) => string[];
}

const UserContext = createContext<UserContextValue | null>(null);

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [activeUserId, setActiveUserId] = useState("sarah-chen");
  const activeUser = getUserProfile(activeUserId);

  const switchUser = useCallback((id: string) => {
    setActiveUserId(id);
  }, []);

  const getChatResponse = useCallback(
    (signalId: string, question: string) =>
      getUserChatResponse(activeUser, signalId, question),
    [activeUser]
  );

  const getSuggestedQuestions = useCallback(
    (signalId: string) => getUserSuggestedQuestions(activeUser, signalId),
    [activeUser]
  );

  return (
    <UserContext.Provider
      value={{
        activeUser,
        switchUser,
        allUsers: userProfiles,
        getChatResponse,
        getSuggestedQuestions,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

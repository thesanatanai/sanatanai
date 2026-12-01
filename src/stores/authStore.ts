import { create } from "zustand";

interface AuthState {
  /**
   * The API access token. It lives only here, in the page's memory: never in
   * localStorage, sessionStorage or a cookie. A renewal with the refresh cookie replaces it,
   * and a reload starts again with none, so the page renews first.
   */
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  setAccessToken: (accessToken) => set({ accessToken }),
}));

/** The current access token, for code outside React. */
export const getAccessToken = () => useAuthStore.getState().accessToken;

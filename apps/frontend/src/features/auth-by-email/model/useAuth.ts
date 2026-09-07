import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthTokenStore } from "@/shared/api";
import { registerRequest, loginRequest, logoutRequest } from "../api/authApi";

export function useRegister() {
  const setAccessToken = useAuthTokenStore((state) => state.setAccessToken);

  return useMutation({
    mutationFn: registerRequest,
    onSuccess: (data) => setAccessToken(data.accessToken),
  });
}

export function useLogin() {
  const setAccessToken = useAuthTokenStore((state) => state.setAccessToken);

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => setAccessToken(data.accessToken),
  });
}

export function useLogout() {
  const setAccessToken = useAuthTokenStore((state) => state.setAccessToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      setAccessToken(null);
      queryClient.removeQueries({ queryKey: ["currentUser"] });
    },
  });
}

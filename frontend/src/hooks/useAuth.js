
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authApi";

import {
  getToken,
  setToken,
  removeToken,
} from "../utils/tokenStorage";

// Login
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,

    onSuccess: async (response) => {
      const result = response?.data ?? response;

      if (!result?.token) {
        throw new Error(
          "Login response did not contain a token"
        );
      }

      // Save JWT token
      setToken(result.token);

      // Fetch the authenticated user's profile
      await queryClient.fetchQuery({
        queryKey: ["currentUser"],
        queryFn: getCurrentUser,
        staleTime: 0,
      });
    },
  });
};

// Registration
export const useRegister = () => {
  return useMutation({
    mutationFn: registerUser,
  });
};

// Get current logged-in user
export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    enabled: Boolean(getToken()),
    retry: false,
  });
};

// Logout

export const useLogout = () => {
  const queryClient = useQueryClient();

  return () => {
    // Remove the JWT token
    removeToken();

    // Update the current user immediately.
    // This triggers the AuthContext to re-render.
    queryClient.setQueryData(["currentUser"], null);

    // Remove other cached API data.
    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== "currentUser",
    });
  };
};


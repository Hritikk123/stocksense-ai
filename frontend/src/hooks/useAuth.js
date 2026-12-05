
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

    onSuccess: (response) => {
      // Support both { token } and { data: { token } }
      const result = response.data ?? response;

      if (!result.token) {
        throw new Error("Login response did not contain a token");
      }

      setToken(result.token);

      if (result.user) {
        queryClient.setQueryData(["currentUser"], result.user);
      }

      queryClient.invalidateQueries({
        queryKey: ["currentUser"],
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

// Get current user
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
    removeToken();

    queryClient.clear();
  };
};

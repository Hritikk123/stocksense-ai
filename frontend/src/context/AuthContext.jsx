
import { useCurrentUser, useLogout } from "../hooks/useAuth";
import { getToken } from "../utils/tokenStorage";
import AuthContext from "./AuthContextObject";

const extractUser = (response) => {
  return (
    response?.data?.user ??
    response?.user ??
    response?.data ??
    response ??
    null
  );
};

const AuthProvider = ({ children }) => {
  const token = getToken();

  const {
    data,
    isLoading,
    isError,
    error,
  } = useCurrentUser();

  const logout = useLogout();

  const user = extractUser(data);

  const isAuthenticated = Boolean(
    token && user && !isError
  );

  const authValue = {
    user,
    token,
    isAuthenticated,
    isLoading: Boolean(token) && isLoading,
    isError,
    error,
    logout,
  };

  return (
    <AuthContext.Provider value={authValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

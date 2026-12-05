
import { useQuery } from "@tanstack/react-query";
import { getHealthStatus } from "../services/healthApi";

const useHealthCheck = () => {
  return useQuery({
    queryKey: ["health"],
    queryFn: getHealthStatus,
  });
};

export default useHealthCheck;

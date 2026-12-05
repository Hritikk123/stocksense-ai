
import useHealthCheck from "../hooks/useHealthCheck";

const HomePage = () => {
  const { data, isLoading, isError, error } = useHealthCheck();

  return (
    <main style={{ padding: "32px", fontFamily: "Arial, sans-serif" }}>
      <h1>StockSense AI</h1>

      <p>Welcome to your stock market analytics platform.</p>

      <h2>Backend Connection</h2>

      {isLoading && <p>Checking backend connection...</p>}

      {isError && (
        <p style={{ color: "red" }}>
          Backend connection failed: {error.message}
        </p>
      )}

      {data && (
        <div>
          <p>Backend status: {data.status}</p>
          <p>Message: {data.message}</p>
          <p>Environment: {data.environment}</p>
        </div>
      )}
    </main>
  );
};

export default HomePage;

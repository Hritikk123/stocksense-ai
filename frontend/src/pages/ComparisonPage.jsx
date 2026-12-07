
import { useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQueries } from "@tanstack/react-query";

import { useStocks } from "../hooks/useStocks";
import { getExternalStockDailyData } from "../services/externalStockApi";
import {
  calculateStockIndicators,
  filterPricesByPeriod,
  normalizeDailyPrices,
} from "../utils/stockAnalytics";

const PERIOD_OPTIONS = [
  { label: "1 Month", value: "30" },
  { label: "3 Months", value: "90" },
  { label: "6 Months", value: "180" },
  { label: "1 Year", value: "365" },
  { label: "All Available", value: "ALL" },
];

const QUERY_STALE_TIME = 6 * 60 * 60 * 1000;

const getStockArray = (response) => {
  return (
    response?.data?.stocks ??
    response?.stocks ??
    response?.data ??
    []
  );
};

const getStockSymbol = (stock) => {
  return stock?.symbol ?? "";
};

const getStockName = (stock) => {
  return stock?.companyName ?? stock?.name ?? stock?.symbol ?? "";
};

const formatNumber = (value, decimals = 2) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }

  return Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorStatus = (error) => {
  return error?.response?.status ?? error?.statusCode ?? error?.status;
};

const getErrorMessage = (error) => {
  const status = getErrorStatus(error);

  if (status === 429) {
    return "Alpha Vantage API request limit reached. Please wait before requesting more historical data.";
  }

  return (
    error?.response?.data?.message ??
    error?.message ??
    "Unable to load historical stock data."
  );
};

// Handles the backend response envelope before passing data
// to the existing stock analytics utility.
const prepareDailyResponse = (response) => {
  let current = response;

  for (let index = 0; index < 5; index += 1) {
    if (Array.isArray(current)) {
      return { data: current };
    }

    if (!current || typeof current !== "object") {
      break;
    }

    if (
      Array.isArray(current.data) ||
      current["Time Series (Daily)"]
    ) {
      return current;
    }

    if (current.data && typeof current.data === "object") {
      current = current.data;
      continue;
    }

    break;
  }

  return current;
};

const ComparisonPage = () => {
  const [selectedSymbols, setSelectedSymbols] = useState([]);
  const [period, setPeriod] = useState("30");

  const {
    data: stocksResponse,
    isLoading: isStocksLoading,
    isError: isStocksError,
  } = useStocks();

  const stocks = useMemo(
    () => getStockArray(stocksResponse),
    [stocksResponse]
  );

  const selectedStocks = useMemo(
    () =>
      selectedSymbols
        .map((symbol) =>
          stocks.find(
            (stock) => getStockSymbol(stock) === symbol
          )
        )
        .filter(Boolean),
    [selectedSymbols, stocks]
  );

  // Fetch historical data for each selected stock.
  const stockQueries = useQueries({
    queries: selectedSymbols.map((symbol) => ({
      queryKey: ["external-stock-daily", symbol],
      queryFn: () => getExternalStockDailyData(symbol),
      enabled: Boolean(symbol),
      staleTime: QUERY_STALE_TIME,

      // Do not retry rate-limit errors.
      // Retry other errors at most once.
      retry: (failureCount, error) => {
        if (getErrorStatus(error) === 429) {
          return false;
        }

        return failureCount < 1;
      },

      refetchOnWindowFocus: false,
    })),
  });

  const comparisonData = useMemo(() => {
    return selectedSymbols.map((symbol, index) => {
      const query = stockQueries[index];

      if (!query?.data || query.isError) {
        return {
          symbol,
          prices: [],
          filteredPrices: [],
          indicators: [],
          isLoading: query?.isLoading ?? false,
          isError: query?.isError ?? false,
          error: query?.error ?? null,
        };
      }

      const preparedResponse = prepareDailyResponse(query.data);
      const prices = normalizeDailyPrices(preparedResponse);
      const indicators = calculateStockIndicators(prices);
      const filteredPrices = filterPricesByPeriod(prices, period);

      return {
        symbol,
        prices,
        filteredPrices,
        indicators,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
      };
    });
  }, [selectedSymbols, stockQueries, period]);

  const isLoading = comparisonData.some((item) => item.isLoading);

  const failedStocks = comparisonData.filter(
    (item) => item.isError
  );

  const successfulStocks = comparisonData.filter(
    (item) => !item.isError && item.prices.length > 0
  );

  const chartData = useMemo(() => {
    const dateMap = new Map();

    successfulStocks.forEach((stock) => {
      const firstPrice = stock.filteredPrices[0]?.close;

      if (!firstPrice || firstPrice <= 0) {
        return;
      }

      stock.filteredPrices.forEach((price) => {
        const existing = dateMap.get(price.date) ?? {
          date: price.date,
        };

        existing[stock.symbol] = Number(
          ((price.close / firstPrice) * 100).toFixed(2)
        );

        dateMap.set(price.date, existing);
      });
    });

    return Array.from(dateMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [successfulStocks]);

  const latestIndicators = useMemo(() => {
    return successfulStocks.map((stock) => {
      const latest = stock.indicators.at(-1);

      return {
        symbol: stock.symbol,
        latestClose: latest?.close,
        sma20: latest?.sma20,
        sma50: latest?.sma50,
        rsi14: latest?.rsi14,
        macd: latest?.macd,
        latestDate: latest?.date,
      };
    });
  }, [successfulStocks]);

  const hasRateLimitError = failedStocks.some(
    (stock) => getErrorStatus(stock.error) === 429
  );

  const handleStockChange = (_, selectedOptions) => {
    setSelectedSymbols(
      selectedOptions
        .map((stock) => getStockSymbol(stock))
        .filter(Boolean)
    );
  };

  const getStockLabel = (stock) => {
    const symbol = getStockSymbol(stock);
    const name = getStockName(stock);

    return `${symbol} - ${name}`;
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Stock Comparison
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Compare historical performance and technical indicators.
          </Typography>
        </Box>

        <Chip
          label={`${selectedSymbols.length}/4 stocks selected`}
          color="primary"
          variant="outlined"
        />
      </Stack>

      {/* Stock selection */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Select stocks to compare
          </Typography>

          {isStocksError ? (
            <Alert severity="error">
              Unable to load your saved stocks. Please try again.
            </Alert>
          ) : (
            <Autocomplete
              multiple
              options={stocks}
              value={selectedStocks}
              loading={isStocksLoading}
              onChange={handleStockChange}
              getOptionLabel={getStockLabel}
              isOptionEqualToValue={(option, value) =>
                getStockSymbol(option) === getStockSymbol(value)
              }
              getOptionDisabled={(option) =>
                !selectedSymbols.includes(getStockSymbol(option)) &&
                selectedSymbols.length >= 4
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Choose 2–4 stocks"
                  placeholder="Search saved stocks..."
                  helperText="Select up to four stocks for comparison."
                />
              )}
            />
          )}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", sm: "center" }}
            sx={{ mt: 2 }}
          >
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel id="comparison-period-label">
                Chart period
              </InputLabel>

              <Select
                labelId="comparison-period-label"
                value={period}
                label="Chart period"
                onChange={(event) => setPeriod(event.target.value)}
              >
                {PERIOD_OPTIONS.map((option) => (
                  <MenuItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography variant="body2" color="text.secondary">
              Historical daily data. Availability depends on the provider.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Selection guidance */}
      {selectedSymbols.length < 2 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Select at least two stocks to start comparing their performance.
        </Alert>
      )}

      {/* Loading state */}
      {selectedSymbols.length >= 2 && isLoading && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <CircularProgress size={22} />
          <Typography color="text.secondary">
            Loading historical stock data...
          </Typography>
        </Box>
      )}

      {/* Provider errors */}
      {failedStocks.length > 0 && (
        <Alert
          severity={hasRateLimitError ? "warning" : "error"}
          sx={{ mb: 3 }}
        >
          {hasRateLimitError
            ? "Alpha Vantage API request limit reached. Please wait before trying again. Successfully loaded stocks can still be compared."
            : "One or more stocks could not be loaded. Check the provider response or API availability. Successfully loaded stocks can still be compared."}

          <Box sx={{ mt: 1 }}>
            {failedStocks.map((stock) => (
              <Typography
                key={stock.symbol}
                variant="body2"
                component="div"
              >
                {stock.symbol}: {getErrorMessage(stock.error)}
              </Typography>
            ))}
          </Box>
        </Alert>
      )}

      {/* Relative performance chart */}
      {selectedSymbols.length >= 2 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Relative Price Performance
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Each stock starts at 100 on its first available date in
              the selected period. This compares percentage movement
              rather than the different share prices.
            </Typography>

            {isLoading ? (
              <Box sx={{ py: 5, textAlign: "center" }}>
                <CircularProgress />
              </Box>
            ) : chartData.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 3 }}>
                No chart data available for this selection.
              </Typography>
            ) : (
              <Box sx={{ width: "100%", height: 360 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 5,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#475569"
                      opacity={0.35}
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        formatDate(value)
                      }
                      minTickGap={35}
                    />

                    <YAxis
                      domain={["auto", "auto"]}
                      tickFormatter={(value) => `${value}`}
                    />

                    <Tooltip
                      labelFormatter={(value) =>
                        formatDate(value)
                      }
                      formatter={(value, name) => [
                        `${formatNumber(value)} (base 100)`,
                        name,
                      ]}
                    />

                    <Legend />

                    {successfulStocks.map((stock, index) => (
                      <Line
                        key={stock.symbol}
                        type="monotone"
                        dataKey={stock.symbol}
                        name={stock.symbol}
                        stroke={
                          [
                            "#2196f3",
                            "#00bfa5",
                            "#ff9800",
                            "#ab47bc",
                          ][index % 4]
                        }
                        strokeWidth={2}
                        dot={false}
                        connectNulls
                        activeDot={{ r: 5 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Technical indicators */}
      {selectedSymbols.length >= 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Technical Indicator Comparison
            </Typography>

            {isLoading ? (
              <Box sx={{ py: 4, textAlign: "center" }}>
                <CircularProgress />
              </Box>
            ) : latestIndicators.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 2 }}>
                Technical indicators will appear when historical data
                is available.
              </Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <strong>Metric</strong>
                      </TableCell>

                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          <strong>{stock.symbol}</strong>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    <TableRow>
                      <TableCell>Latest closing price</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatNumber(stock.latestClose)}
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell>SMA 20</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatNumber(stock.sma20)}
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell>SMA 50</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatNumber(stock.sma50)}
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell>RSI (14)</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatNumber(stock.rsi14)}
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell>MACD</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatNumber(stock.macd, 4)}
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell>Latest data date</TableCell>
                      {latestIndicators.map((stock) => (
                        <TableCell
                          key={stock.symbol}
                          align="right"
                        >
                          {formatDate(stock.latestDate)}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ComparisonPage;

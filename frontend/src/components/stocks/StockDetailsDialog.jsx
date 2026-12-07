
import { useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import useExternalStockDaily from "../../hooks/useExternalStockDaily";

import {
  calculateStockIndicators,
  filterPricesByPeriod,
  normalizeDailyPrices,
} from "../../utils/stockAnalytics";

const CHART_BACKGROUND = "#101827";
const CHART_GRID = "#293548";
const CHART_TEXT = "#A8B4C7";
const PRICE_COLOR = "#60A5FA";
const SMA20_COLOR = "#FBBF24";
const SMA50_COLOR = "#C084FC";
const POSITIVE_COLOR = "#34D399";
const NEGATIVE_COLOR = "#F87171";

const PERIODS = [
  { label: "1M", value: "30" },
  { label: "3M", value: "90" },
  { label: "6M", value: "180" },
  { label: "1Y", value: "365" },
  { label: "ALL", value: "ALL" },
];

const formatPrice = (value, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatDate = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const ChartCard = ({ title, subtitle, children, height = 260 }) => {
  return (
    <Card
      sx={{
        bgcolor: CHART_BACKGROUND,
        color: "#F8FAFC",
        border: "1px solid #263449",
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      <CardContent>
        <Typography fontWeight={700}>{title}</Typography>

        {subtitle && (
          <Typography
            variant="caption"
            sx={{ color: CHART_TEXT }}
          >
            {subtitle}
          </Typography>
        )}

        <Box sx={{ height, mt: 2 }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
};

const chartAxisProps = {
  tick: { fill: CHART_TEXT, fontSize: 11 },
  axisLine: { stroke: CHART_GRID },
  tickLine: false,
};

const chartTooltipStyle = {
  backgroundColor: "#1E293B",
  border: "1px solid #475569",
  borderRadius: 8,
  color: "#F8FAFC",
};

const StockDetailsDialog = ({ open, onClose, stock }) => {
  const [period, setPeriod] = useState("90");

  const symbol = stock?.symbol;

  const {
    data,
    isLoading,
    isError,
    error,
  } = useExternalStockDaily(symbol);

  const historicalPrices = useMemo(
  () => normalizeDailyPrices(data?.data?.prices ?? []),
  [data]
);

  const indicators = useMemo(
    () => calculateStockIndicators(historicalPrices),
    [historicalPrices]
  );

  const visibleData = useMemo(
    () => filterPricesByPeriod(indicators, period),
    [indicators, period]
  );

  const latest = historicalPrices[historicalPrices.length - 1];
  const previous = historicalPrices[historicalPrices.length - 2];

  const priceChange =
    latest && previous ? latest.close - previous.close : null;

  const priceChangePercent =
    priceChange !== null && previous.close !== 0
      ? (priceChange / previous.close) * 100
      : null;

  const latestIndicators = indicators[indicators.length - 1];

  const currency = stock?.currency || "INR";

  const errorMessage =
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load historical stock data.";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h6" fontWeight={800}>
              {stock?.companyName}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mt: 0.5 }}
            >
              <Chip
                label={symbol}
                size="small"
                color="primary"
              />

              <Chip
                label={stock?.sector || "Unknown sector"}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Box>

          <IconButton
            onClick={onClose}
            aria-label="Close stock details"
          >
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        {isLoading && (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={300}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />

              <Typography color="text.secondary">
                Loading historical market data...
              </Typography>
            </Stack>
          </Box>
        )}

        {isError && (
          <Alert severity="error">
            {errorMessage}
          </Alert>
        )}

        {!isLoading && !isError && historicalPrices.length === 0 && (
          <Alert severity="info">
            No historical price data was returned for this stock.
            Check the provider response or API usage limits.
          </Alert>
        )}

        {!isLoading && !isError && historicalPrices.length > 0 && (
          <Stack spacing={2.5}>
            {/* Summary cards */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr 1fr",
                  md: "repeat(4, 1fr)",
                },
                gap: 1.5,
              }}
            >
              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Latest close
                  </Typography>

                  <Typography variant="h6" fontWeight={800}>
                    {formatPrice(latest.close, currency)}
                  </Typography>
                </CardContent>
              </Card>

              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Daily change
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={800}
                    color={
                      priceChange >= 0
                        ? "success.main"
                        : "error.main"
                    }
                  >
                    {priceChange >= 0 ? "+" : ""}
                    {priceChange?.toFixed(2) ?? "—"}
                  </Typography>

                  <Typography
                    variant="caption"
                    color={
                      priceChangePercent >= 0
                        ? "success.main"
                        : "error.main"
                    }
                  >
                    {priceChangePercent === null
                      ? "—"
                      : `${priceChangePercent >= 0 ? "+" : ""}${priceChangePercent.toFixed(2)}%`}
                  </Typography>
                </CardContent>
              </Card>

              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    RSI (14)
                  </Typography>

                  <Typography variant="h6" fontWeight={800}>
                    {latestIndicators?.rsi?.toFixed(2) ?? "—"}
                  </Typography>
                </CardContent>
              </Card>

              <Card variant="outlined">
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    MACD
                  </Typography>

                  <Typography variant="h6" fontWeight={800}>
                    {latestIndicators?.macd?.toFixed(2) ?? "—"}
                  </Typography>
                </CardContent>
              </Card>
            </Box>

            {/* Period selector */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              flexWrap="wrap"
              gap={1}
            >
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Technical Analysis
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Historical daily price and technical indicators
                </Typography>
              </Box>

              <Select
                size="small"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                sx={{ minWidth: 100 }}
              >
                {PERIODS.map((item) => (
                  <MenuItem
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </Stack>

            {/* Price and moving averages */}
            <ChartCard
              title="Price & Moving Averages"
              subtitle="Daily closing price, SMA 20 and SMA 50"
              height={330}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={visibleData}>
                  <CartesianGrid
                    stroke={CHART_GRID}
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    {...chartAxisProps}
                    tickFormatter={formatDate}
                    minTickGap={30}
                  />

                  <YAxis
                    {...chartAxisProps}
                    domain={["auto", "auto"]}
                    width={75}
                  />

                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelFormatter={formatDate}
                    formatter={(value, name) => [
                      formatPrice(value, currency),
                      name,
                    ]}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="close"
                    name="Close"
                    stroke={PRICE_COLOR}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />

                  <Line
                    type="monotone"
                    dataKey="sma20"
                    name="SMA 20"
                    stroke={SMA20_COLOR}
                    strokeWidth={1.8}
                    dot={false}
                    connectNulls
                  />

                  <Line
                    type="monotone"
                    dataKey="sma50"
                    name="SMA 50"
                    stroke={SMA50_COLOR}
                    strokeWidth={1.8}
                    dot={false}
                    connectNulls
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Volume */}
            <ChartCard
              title="Trading Volume"
              subtitle="Daily traded volume"
              height={190}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visibleData}>
                  <CartesianGrid
                    stroke={CHART_GRID}
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    {...chartAxisProps}
                    tickFormatter={formatDate}
                    minTickGap={30}
                  />

                  <YAxis
                    {...chartAxisProps}
                    width={65}
                  />

                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelFormatter={formatDate}
                    formatter={(value) => [
                      Number(value).toLocaleString("en-IN"),
                      "Volume",
                    ]}
                  />

                  <Bar
                    dataKey="volume"
                    name="Volume"
                    fill="#38BDF8"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* RSI */}
            <ChartCard
              title="Relative Strength Index (RSI)"
              subtitle="14-period momentum indicator. Common reference levels: 30 and 70."
              height={210}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={visibleData}>
                  <CartesianGrid
                    stroke={CHART_GRID}
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    {...chartAxisProps}
                    tickFormatter={formatDate}
                    minTickGap={30}
                  />

                  <YAxis
                    {...chartAxisProps}
                    domain={[0, 100]}
                    ticks={[0, 30, 50, 70, 100]}
                    width={35}
                  />

                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelFormatter={formatDate}
                    formatter={(value) => [
                      value?.toFixed(2) ?? "—",
                      "RSI",
                    ]}
                  />

                  <ReferenceLine
                    y={70}
                    stroke={NEGATIVE_COLOR}
                    strokeDasharray="5 5"
                  />

                  <ReferenceLine
                    y={30}
                    stroke={POSITIVE_COLOR}
                    strokeDasharray="5 5"
                  />

                  <Line
                    type="monotone"
                    dataKey="rsi"
                    name="RSI"
                    stroke="#A78BFA"
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* MACD */}
            <ChartCard
              title="MACD"
              subtitle="MACD line, signal line and histogram (12, 26, 9)"
              height={230}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={visibleData}>
                  <CartesianGrid
                    stroke={CHART_GRID}
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    {...chartAxisProps}
                    tickFormatter={formatDate}
                    minTickGap={30}
                  />

                  <YAxis
                    {...chartAxisProps}
                    width={55}
                  />

                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelFormatter={formatDate}
                    formatter={(value, name) => [
                      value?.toFixed(3) ?? "—",
                      name,
                    ]}
                  />

                  <ReferenceLine
                    y={0}
                    stroke={CHART_TEXT}
                  />

                  <Bar
                    dataKey="macdHistogram"
                    name="Histogram"
                    fill={POSITIVE_COLOR}
                  />

                  <Line
                    type="monotone"
                    dataKey="macd"
                    name="MACD"
                    stroke={PRICE_COLOR}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />

                  <Line
                    type="monotone"
                    dataKey="macdSignal"
                    name="Signal"
                    stroke={SMA20_COLOR}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            <Alert severity="info">
              Technical indicators are calculated from the available
              historical daily data. RSI levels and MACD crossovers are
              analytical references, not guaranteed buy or sell signals.
            </Alert>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StockDetailsDialog;

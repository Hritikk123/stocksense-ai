
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import StockPrediction from "../components/StockPrediction";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { useAuthContext } from "../hooks/useAuthContext";
import { useStocks } from "../hooks/useStocks";
import { useWatchlist } from "../hooks/useWatchlist";
import { usePortfolio } from "../hooks/usePortfolio";

const allocationColors = [
  "#2563EB",
  "#8B5CF6",
  "#06B6D4",
  "#F59E0B",
  "#10B981",
  "#EC4899",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const extractStocks = (response) =>
  response?.data?.stocks ??
  response?.stocks ??
  [];

const extractWatchlist = (response) =>
  response?.data?.watchlist ??
  response?.watchlist ??
  [];

const extractPortfolio = (response) =>
  response?.data?.portfolio ??
  response?.portfolio ??
  {};

const MetricCard = ({
  title,
  value,
  icon,
  subtitle,
  positive,
}) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography
          variant="body2"
          color="text.secondary"
          fontWeight={600}
        >
          {title}
        </Typography>

        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            color: "primary.main",
            bgcolor: "action.selected",
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography variant="h5" sx={{ mt: 2, fontWeight: 800 }}>
        {value}
      </Typography>

      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{ mt: 1 }}
      >
        {positive !== undefined &&
          (positive ? (
            <TrendingUpRoundedIcon
              sx={{ fontSize: 17, color: "success.main" }}
            />
          ) : (
            <TrendingDownRoundedIcon
              sx={{ fontSize: 17, color: "error.main" }}
            />
          ))}

        <Typography
          variant="caption"
          color={
            positive === undefined
              ? "text.secondary"
              : positive
                ? "success.main"
                : "error.main"
          }
        >
          {subtitle}
        </Typography>
      </Stack>
    </CardContent>
  </Card>
);

const SectionCard = ({ title, subtitle, children }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Typography variant="h6" fontWeight={700}>
        {title}
      </Typography>

      <Typography variant="caption" color="text.secondary">
        {subtitle}
      </Typography>

      <Box sx={{ mt: 2 }}>{children}</Box>
    </CardContent>
  </Card>
);

const EmptyState = ({ message }) => (
  <Box
    sx={{
      py: 5,
      textAlign: "center",
      color: "text.secondary",
    }}
  >
    <Typography variant="body2">{message}</Typography>
  </Box>
);

const DashboardPage = () => {
  const { user } = useAuthContext();

  const stocksQuery = useStocks();
  const watchlistQuery = useWatchlist();
  const portfolioQuery = usePortfolio();

  const stocks = extractStocks(stocksQuery.data);
  const watchlist = extractWatchlist(watchlistQuery.data);
  const portfolio = extractPortfolio(portfolioQuery.data);

  const holdings = portfolio.holdings ?? [];
  const summary = portfolio.summary ?? {};

  const totalInvestment = Number(summary.totalInvestment) || 0;
  const currentValue = Number(summary.currentValue) || 0;
  const totalProfitLoss = Number(summary.totalProfitLoss) || 0;

  const returnPercentage =
    Number(summary.totalReturnPercentage) || 0;

  const isLoading =
    stocksQuery.isLoading ||
    watchlistQuery.isLoading ||
    portfolioQuery.isLoading;

  const error =
    stocksQuery.error ||
    watchlistQuery.error ||
    portfolioQuery.error;

  // Calculate sector allocation from portfolio holdings.
  const sectorTotals = holdings.reduce((result, holding) => {
    const sector = holding.stock?.sector || "Unknown";

    const value = Number(holding.currentValue) || 0;

    result[sector] = (result[sector] || 0) + value;

    return result;
  }, {});

  const allocationData = Object.entries(sectorTotals)
    .map(([name, value]) => ({
      name,
      value,
    }))
    .filter((item) => item.value > 0);

  const totalAllocation = allocationData.reduce(
    (total, item) => total + item.value,
    0
  );

  const hasProfit = totalProfitLoss >= 0;

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        flexWrap="wrap"
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Dashboard
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Welcome back, {user?.name || "User"}. Here's your portfolio overview.
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error.message || "Unable to load dashboard data."}
          You can retry by refreshing the page.
        </Alert>
      )}

      {isLoading ? (
        <Box
          sx={{
            minHeight: 350,
            display: "grid",
            placeItems: "center",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
                  <StockPrediction />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <MetricCard
                title="Portfolio Value"
                value={formatCurrency(currentValue)}
                subtitle="Current value of your holdings"
                icon={<AccountBalanceWalletRoundedIcon />}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <MetricCard
                title="Total Profit / Loss"
                value={formatCurrency(totalProfitLoss)}
                subtitle={`${returnPercentage.toFixed(2)}% return`}
                positive={hasProfit}
                icon={<ShowChartRoundedIcon />}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <MetricCard
                title="Stocks Tracked"
                value={stocks.length}
                subtitle="Stocks in your database"
                icon={<Inventory2RoundedIcon />}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <MetricCard
                title="Watchlist Stocks"
                value={watchlist.length}
                subtitle="Stocks you are following"
                icon={<StarRoundedIcon />}
              />
            </Grid>

            <Grid size={{ xs: 12, lg: 7 }}>
              <SectionCard
                title="Portfolio Summary"
                subtitle="Current investment breakdown"
              >
                <Stack spacing={2}>
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Total investment
                    </Typography>

                    <Typography variant="h5" fontWeight={800}>
                      {formatCurrency(totalInvestment)}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Current portfolio value
                    </Typography>

                    <Typography variant="h5" fontWeight={800}>
                      {formatCurrency(currentValue)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Overall profit / loss
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight={800}
                      color={
                        hasProfit ? "success.main" : "error.main"
                      }
                    >
                      {hasProfit ? "+" : ""}
                      {formatCurrency(totalProfitLoss)}
                    </Typography>

                    <Typography
                      variant="body2"
                      color={
                        hasProfit ? "success.main" : "error.main"
                      }
                    >
                      {returnPercentage.toFixed(2)}% return
                    </Typography>
                  </Box>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Calculations use the stock prices currently stored
                    in your database. They are not guaranteed live quotes.
                  </Typography>
                </Stack>
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <SectionCard
                title="Asset Allocation"
                subtitle="Distribution of your portfolio by sector"
              >
                {allocationData.length === 0 ? (
                  <EmptyState message="Add portfolio holdings to see your sector allocation." />
                ) : (
                  <>
                    <Box sx={{ height: 230 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={allocationData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={58}
                            outerRadius={90}
                            paddingAngle={4}
                          >
                            {allocationData.map((item, index) => (
                              <Cell
                                key={item.name}
                                fill={
                                  allocationColors[
                                    index % allocationColors.length
                                  ]
                                }
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            formatter={(value) => [
                              formatCurrency(value),
                              "Value",
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>

                    <Stack spacing={1.5}>
                      {allocationData.map((item, index) => (
                        <Stack
                          key={item.name}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
                            <Box
                              sx={{
                                width: 9,
                                height: 9,
                                borderRadius: "50%",
                                bgcolor:
                                  allocationColors[
                                    index % allocationColors.length
                                  ],
                              }}
                            />

                            <Typography variant="body2">
                              {item.name}
                            </Typography>
                          </Stack>

                          <Typography variant="body2" fontWeight={700}>
                            {(
                              (item.value / totalAllocation) *
                              100
                            ).toFixed(1)}
                            %
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </>
                )}
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <SectionCard
                title="Portfolio Holdings"
                subtitle="Your current stock investments"
              >
                {holdings.length === 0 ? (
                  <EmptyState message="You haven't added any portfolio holdings yet." />
                ) : (
                  <Box sx={{ overflowX: "auto" }}>
                    <Box sx={{ minWidth: 700 }}>
                      <Grid container sx={{ pb: 1.5 }}>
                        <Grid size={2}>
                          <Typography variant="caption" color="text.secondary">
                            STOCK
                          </Typography>
                        </Grid>

                        <Grid size={1.5}>
                          <Typography variant="caption" color="text.secondary">
                            QUANTITY
                          </Typography>
                        </Grid>

                        <Grid size={2}>
                          <Typography variant="caption" color="text.secondary">
                            BUY PRICE
                          </Typography>
                        </Grid>

                        <Grid size={2}>
                          <Typography variant="caption" color="text.secondary">
                            CURRENT PRICE
                          </Typography>
                        </Grid>

                        <Grid size={2}>
                          <Typography variant="caption" color="text.secondary">
                            CURRENT VALUE
                          </Typography>
                        </Grid>

                        <Grid size={2.5}>
                          <Typography variant="caption" color="text.secondary">
                            PROFIT / LOSS
                          </Typography>
                        </Grid>
                      </Grid>

                      {holdings.map((holding) => {
                        const profitLoss =
                          Number(holding.profitLoss) || 0;

                        return (
                          <Grid
                            container
                            key={holding._id}
                            alignItems="center"
                            sx={{
                              py: 1.75,
                              borderTop: 1,
                              borderColor: "divider",
                            }}
                          >
                            <Grid size={2}>
                              <Typography variant="body2" fontWeight={700}>
                                {holding.stock?.symbol || "—"}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {holding.stock?.companyName || ""}
                              </Typography>
                            </Grid>

                            <Grid size={1.5}>
                              {holding.quantity}
                            </Grid>

                            <Grid size={2}>
                              {formatCurrency(holding.averageBuyPrice)}
                            </Grid>

                            <Grid size={2}>
                              {formatCurrency(holding.currentPrice)}
                            </Grid>

                            <Grid size={2}>
                              {formatCurrency(holding.currentValue)}
                            </Grid>

                            <Grid size={2.5}>
                              <Typography
                                variant="body2"
                                fontWeight={700}
                                color={
                                  profitLoss >= 0
                                    ? "success.main"
                                    : "error.main"
                                }
                              >
                                {profitLoss >= 0 ? "+" : ""}
                                {formatCurrency(profitLoss)}
                              </Typography>
                            </Grid>
                          </Grid>
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <SectionCard
                title="Market Watchlist"
                subtitle="Stocks saved to your personal watchlist"
              >
                {watchlist.length === 0 ? (
                  <EmptyState message="Your watchlist is empty. Add stocks from the Stocks page." />
                ) : (
                  <Stack spacing={1.5}>
                    {watchlist.map((item) => {
                      const stock = item.stock;

                      if (!stock) return null;

                      return (
                        <Stack
                          key={item._id}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{
                            py: 1.5,
                            borderBottom: 1,
                            borderColor: "divider",
                          }}
                        >
                          <Box>
                            <Typography fontWeight={700}>
                              {stock.symbol}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {stock.companyName}
                            </Typography>
                          </Box>

                          <Typography fontWeight={700}>
                            {formatCurrency(stock.price)}
                          </Typography>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default DashboardPage;

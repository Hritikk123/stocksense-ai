import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAuthContext } from "../hooks/useAuthContext";

const performanceData = [
  { month: "Jan", value: 42000 },
  { month: "Feb", value: 45000 },
  { month: "Mar", value: 43500 },
  { month: "Apr", value: 49000 },
  { month: "May", value: 47500 },
  { month: "Jun", value: 52000 },
  { month: "Jul", value: 56000 },
  { month: "Aug", value: 53500 },
  { month: "Sep", value: 61000 },
  { month: "Oct", value: 64000 },
  { month: "Nov", value: 62000 },
  { month: "Dec", value: 68500 },
];

const allocationData = [
  { name: "Technology", value: 40 },
  { name: "Banking", value: 25 },
  { name: "Healthcare", value: 20 },
  { name: "Others", value: 15 },
];

const allocationColors = [
  "#2563EB",
  "#8B5CF6",
  "#06B6D4",
  "#F59E0B",
];

const watchlistData = [
  { symbol: "RELIANCE", name: "Reliance Industries", price: 1485.25, change: 1.82 },
  { symbol: "TCS", name: "Tata Consultancy Services", price: 3240.5, change: 0.94 },
  { symbol: "INFY", name: "Infosys Limited", price: 1652.8, change: -0.65 },
  { symbol: "HDFCBANK", name: "HDFC Bank", price: 1920.15, change: 1.25 },
];

const activities = [
  { title: "Added RELIANCE to watchlist", time: "Today, 10:42 AM" },
  { title: "Viewed TCS stock details", time: "Yesterday, 4:15 PM" },
  { title: "Updated stock portfolio", time: "Yesterday, 11:30 AM" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const MetricCard = ({ title, value, change, icon, positive = true }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          {title}
        </Typography>

        <Box
          sx={{
            width: 40,
            height: 40,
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

      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 1 }}>
        <TrendingUpRoundedIcon
          sx={{
            fontSize: 17,
            color: positive ? "success.main" : "error.main",
            transform: positive ? "none" : "rotate(180deg)",
          }}
        />

        <Typography
          variant="caption"
          fontWeight={700}
          color={positive ? "success.main" : "error.main"}
        >
          {change}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          vs last month
        </Typography>
      </Stack>
    </CardContent>
  </Card>
);

const DashboardPage = () => {
  const { user } = useAuthContext();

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
          <Typography variant="h4">Dashboard</Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Monitor your portfolio and market performance.
          </Typography>
        </Box>

        <Chip
          label={`Account: ${user?.role || "user"}`}
          color="primary"
          variant="outlined"
        />
      </Box>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
          <MetricCard
            title="Portfolio Value"
            value="₹12,48,500"
            change="+8.24%"
            icon={<AccountBalanceWalletRoundedIcon />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
          <MetricCard
            title="Total Returns"
            value="₹1,48,500"
            change="+12.50%"
            icon={<TrendingUpRoundedIcon />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
          <MetricCard
            title="Today's Change"
            value="₹8,240"
            change="+2.14%"
            icon={<ShowChartRoundedIcon />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
          <MetricCard
            title="Watchlist Stocks"
            value="12"
            change="+2 stocks"
            icon={<StarRoundedIcon />}
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                flexWrap="wrap"
                gap={1}
              >
                <Box>
                  <Typography variant="h6">
                    Portfolio Performance
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    Sample portfolio value over the year
                  </Typography>
                </Box>

                <Chip label="1 Year" size="small" color="primary" />
              </Stack>

              <Typography variant="h4" sx={{ mt: 2, mb: 0.5 }}>
                ₹12,48,500
              </Typography>

              <Typography variant="body2" color="success.main" fontWeight={600}>
                +8.24% over the selected period
              </Typography>

              <Box sx={{ width: "100%", height: 280, mt: 2 }}>
                <ResponsiveContainer>
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="currentColor"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "currentColor", fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "currentColor", fontSize: 12 }}
                      tickFormatter={(value) => `₹${value / 1000}k`}
                    />

                    <Tooltip
                      formatter={(value) => [
                        formatCurrency(value),
                        "Portfolio value",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#2563EB"
                      strokeWidth={3}
                      fill="url(#portfolioGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6">Asset Allocation</Typography>

              <Typography variant="caption" color="text.secondary">
                Portfolio distribution by sector
              </Typography>

              <Box sx={{ height: 230, mt: 2 }}>
                <ResponsiveContainer>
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
                          fill={allocationColors[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip formatter={(value) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>

              <Stack spacing={1.5}>
                {allocationData.map((item, index) => (
                  <Stack
                    key={item.name}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          bgcolor: allocationColors[index],
                        }}
                      />

                      <Typography variant="body2">{item.name}</Typography>
                    </Stack>

                    <Typography variant="body2" fontWeight={700}>
                      {item.value}%
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6">Market Watchlist</Typography>

              <Typography variant="caption" color="text.secondary">
                Sample stock prices for the dashboard preview
              </Typography>

              <Box sx={{ overflowX: "auto", mt: 2 }}>
                <Box sx={{ minWidth: 500 }}>
                  <Grid
                    container
                    sx={{
                      pb: 1.5,
                      borderBottom: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Grid size={5}>
                      <Typography variant="caption" color="text.secondary">
                        STOCK
                      </Typography>
                    </Grid>

                    <Grid size={3.5}>
                      <Typography variant="caption" color="text.secondary">
                        PRICE
                      </Typography>
                    </Grid>

                    <Grid size={3.5}>
                      <Typography variant="caption" color="text.secondary">
                        CHANGE
                      </Typography>
                    </Grid>
                  </Grid>

                  {watchlistData.map((stock) => (
                    <Grid
                      container
                      key={stock.symbol}
                      alignItems="center"
                      sx={{
                        py: 1.75,
                        borderBottom: 1,
                        borderColor: "divider",
                      }}
                    >
                      <Grid size={5}>
                        <Typography variant="body2" fontWeight={700}>
                          {stock.symbol}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {stock.name}
                        </Typography>
                      </Grid>

                      <Grid size={3.5}>
                        <Typography variant="body2" fontWeight={600}>
                          ₹{stock.price.toLocaleString("en-IN")}
                        </Typography>
                      </Grid>

                      <Grid size={3.5}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color={stock.change >= 0 ? "success.main" : "error.main"}
                        >
                          {stock.change > 0 ? "+" : ""}
                          {stock.change}%
                        </Typography>
                      </Grid>
                    </Grid>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6">Recent Activity</Typography>

              <Typography variant="caption" color="text.secondary">
                Your latest workspace activity
              </Typography>

              <Stack spacing={2.5} sx={{ mt: 3 }}>
                {activities.map((activity) => (
                  <Box
                    key={activity.title}
                    display="flex"
                    alignItems="flex-start"
                    gap={1.5}
                  >
                    <Box
                      sx={{
                        width: 9,
                        height: 9,
                        mt: 0.7,
                        borderRadius: "50%",
                        bgcolor: "primary.main",
                        flexShrink: 0,
                      }}
                    />

                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {activity.title}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {activity.time}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mt: 3 }}
      >
        Dashboard preview uses illustrative sample data, not live market quotes.
      </Typography>
    </Box>
  );
};

export default DashboardPage;
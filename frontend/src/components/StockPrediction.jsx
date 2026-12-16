
import { useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";

import useStockModelMetrics from "../hooks/useStockModelMetrics";
import useStockPrediction from "../hooks/useStockPrediction";

const formatUSD = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const StockPrediction = () => {
  const [symbol, setSymbol] = useState("IBM");

  const predictionMutation = useStockPrediction();

  // Fetch model metrics automatically for the selected stock.
  const normalizedSymbol = symbol.trim().toUpperCase();

  const metricsQuery = useStockModelMetrics(normalizedSymbol);

  const modelMetrics = metricsQuery.data?.data?.metrics;
  const modelMetadata = metricsQuery.data?.data;

  const prediction = predictionMutation.data?.data?.prediction;

  const isPositive = Number(prediction?.predicted_change) >= 0;

  const handlePredict = (event) => {
    event.preventDefault();

    if (!normalizedSymbol) return;

    predictionMutation.mutate(normalizedSymbol);
  };

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <AutoAwesomeRoundedIcon color="primary" />

              <Typography variant="h6" fontWeight={800}>
                Stock Prediction
              </Typography>
            </Stack>

            <Typography variant="body2" color="text.secondary">
              ML-powered experimental price prediction
            </Typography>
          </Box>

          <Chip
            label="Linear Regression"
            color="info"
            variant="outlined"
            size="small"
          />
        </Stack>

        {/* Stock symbol input */}
        <Box component="form" onSubmit={handlePredict} sx={{ mt: 3 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
          >
            <TextField
              label="Stock Symbol"
              value={symbol}
              onChange={(event) =>
                setSymbol(event.target.value.toUpperCase())
              }
              placeholder="Enter symbol, e.g. IBM"
              size="small"
              fullWidth
              inputProps={{ maxLength: 15 }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={
                predictionMutation.isPending || !normalizedSymbol
              }
              sx={{ minWidth: { sm: 150 } }}
            >
              {predictionMutation.isPending ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Predict"
              )}
            </Button>
          </Stack>
        </Box>

        {/* Prediction error */}
        {predictionMutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {predictionMutation.error?.response?.data?.message ||
              predictionMutation.error?.response?.data?.detail ||
              predictionMutation.error?.message ||
              "Unable to generate stock prediction."}
          </Alert>
        )}

        {/* Prediction results */}
        {prediction && (
          <Box sx={{ mt: 3 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              This is an experimental model estimate, not a guaranteed
              future stock price.
            </Alert>

            <Grid container spacing={2}>
              {/* Latest price */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    height: "100%",
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Latest Closing Price
                  </Typography>

                  <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                    {formatUSD(prediction.latest_price)}
                  </Typography>
                </Box>
              </Grid>

              {/* Predicted price */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    height: "100%",
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Predicted Next Close
                  </Typography>

                  <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                    {formatUSD(prediction.predicted_next_close)}
                  </Typography>
                </Box>
              </Grid>

              {/* Expected movement */}
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Expected Price Movement
                  </Typography>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mt: 1 }}
                  >
                    {isPositive ? (
                      <TrendingUpRoundedIcon color="success" />
                    ) : (
                      <TrendingDownRoundedIcon color="error" />
                    )}

                    <Typography
                      variant="h5"
                      fontWeight={800}
                      color={isPositive ? "success.main" : "error.main"}
                    >
                      {isPositive ? "+" : ""}
                      {Number(
                        prediction.predicted_change_percent
                      ).toFixed(2)}
                      %
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      ({formatUSD(prediction.predicted_change)})
                    </Typography>
                  </Stack>
                </Box>
              </Grid>
            </Grid>

            {/* Prediction metadata */}
            <Stack
              direction="row"
              justifyContent="space-between"
              flexWrap="wrap"
              gap={1}
              sx={{ mt: 2 }}
            >
              <Typography variant="caption" color="text.secondary">
                Symbol: {prediction.symbol}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Latest data: {prediction.latest_data_date}
              </Typography>
            </Stack>
          </Box>
        )}

        {/* Model performance metrics */}
        <Box sx={{ mt: 3 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
            sx={{ mb: 1 }}
          >
            <Typography variant="h6" fontWeight={800}>
              Model Performance
            </Typography>

            {metricsQuery.isFetching && (
              <CircularProgress size={18} />
            )}
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Evaluation on unseen historical test data
          </Typography>

          {modelMetrics && (
            <>
              <Grid container spacing={2}>
                {[
                  {
                    label: "MAE",
                    value: modelMetrics.mae,
                    description: "Mean absolute error",
                  },
                  {
                    label: "RMSE",
                    value: modelMetrics.rmse,
                    description: "Root mean squared error",
                  },
                  {
                    label: "R² Score",
                    value: modelMetrics.r2_score,
                    description: "Model fit score",
                  },
                  {
                    label: "Baseline MAE",
                    value: modelMetrics.baseline_mae,
                    description: "Simple prediction error",
                  },
                ].map((metric) => (
                  <Grid
                    size={{ xs: 6, md: 3 }}
                    key={metric.label}
                  >
                    <Box
                      sx={{
                        p: 2,
                        height: "100%",
                        borderRadius: 2,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {metric.label}
                      </Typography>

                      <Typography
                        variant="h6"
                        fontWeight={800}
                        sx={{ mt: 1 }}
                      >
                        {Number(metric.value).toFixed(4)}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {metric.description}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Stack spacing={0.5} sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Model: {modelMetadata.model_name}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Training records: {modelMetadata.training_records} ·
                  Testing records: {modelMetadata.testing_records}
                </Typography>
              </Stack>

              <Alert severity="info" sx={{ mt: 2 }}>
                MAE and RMSE represent prediction errors in the stock's
                price units (USD for IBM). R² is a statistical fit score,
                not a percentage probability that the prediction is correct.
              </Alert>
            </>
          )}

          {metricsQuery.isError && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Model performance metrics are currently unavailable.
              {" "}
              {metricsQuery.error?.response?.data?.message ||
                metricsQuery.error?.response?.data?.detail ||
                ""}
            </Alert>
          )}

          {!modelMetrics &&
            !metricsQuery.isError &&
            !metricsQuery.isFetching && (
              <Typography variant="body2" color="text.secondary">
                No trained model metrics are available for this symbol yet.
              </Typography>
            )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default StockPrediction;

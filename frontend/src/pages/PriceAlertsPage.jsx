
import { useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import AddAlertRoundedIcon from "@mui/icons-material/AddAlertRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RefreshRoundedIcon from "@mui/icons-material/Refresh";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";

import {
  usePriceAlerts,
  usePriceAlertMutations,
} from "../hooks/usePriceAlerts";

const getAlertsArray = (response) => {
  return (
    response?.data?.priceAlerts ??
    response?.data?.alerts ??
    response?.priceAlerts ??
    response?.alerts ??
    response?.data ??
    []
  );
};

const getAlertId = (alert) => alert?._id ?? alert?.id;

const formatCurrency = (value, currency = "INR") => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStock = (alert) => {
  return alert?.stock ?? {};
};

const PriceAlertsPage = () => {
  const { data, isLoading, isError, error, refetch, isFetching } =
    usePriceAlerts();

  const {
    createMutation,
    updateMutation,
    deleteMutation,
  } = usePriceAlertMutations();

  const alerts = useMemo(() => getAlertsArray(data), [data]);

  const [symbol, setSymbol] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [condition, setCondition] = useState("above");

  const [editingAlert, setEditingAlert] = useState(null);
  const [editTargetPrice, setEditTargetPrice] = useState("");
  const [editCondition, setEditCondition] = useState("above");

  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activeAlerts = alerts.filter(
    (alert) => alert.status === "active"
  );

  const triggeredAlerts = alerts.filter(
    (alert) => alert.status === "triggered"
  );

  const handleCreateAlert = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const normalizedSymbol = symbol.trim().toUpperCase();
    const parsedTargetPrice = Number(targetPrice);

    if (!normalizedSymbol) {
      setFormError("Please enter a stock symbol.");
      return;
    }

    if (!Number.isFinite(parsedTargetPrice) || parsedTargetPrice <= 0) {
      setFormError("Please enter a valid target price greater than zero.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        symbol: normalizedSymbol,
        targetPrice: parsedTargetPrice,
        condition,
      });

      setSymbol("");
      setTargetPrice("");
      setCondition("above");
      setSuccessMessage("Price alert created successfully.");
    } catch (mutationError) {
      setFormError(
        mutationError?.response?.data?.message ??
          mutationError?.message ??
          "Unable to create the price alert."
      );
    }
  };

  const handleOpenEdit = (alert) => {
    setEditingAlert(alert);
    setEditTargetPrice(String(alert.targetPrice ?? ""));
    setEditCondition(alert.condition ?? "above");
    setFormError("");
    setSuccessMessage("");
  };

  const handleCloseEdit = () => {
    if (updateMutation.isPending) return;

    setEditingAlert(null);
    setEditTargetPrice("");
    setEditCondition("above");
  };

  const handleUpdateAlert = async () => {
    if (!editingAlert) return;

    const parsedTargetPrice = Number(editTargetPrice);

    if (!Number.isFinite(parsedTargetPrice) || parsedTargetPrice <= 0) {
      setFormError("Please enter a valid target price greater than zero.");
      return;
    }

    setFormError("");

    try {
      await updateMutation.mutateAsync({
        alertId: getAlertId(editingAlert),
        updateData: {
          targetPrice: parsedTargetPrice,
          condition: editCondition,
        },
      });

      setEditingAlert(null);
      setSuccessMessage("Price alert updated successfully.");
    } catch (mutationError) {
      setFormError(
        mutationError?.response?.data?.message ??
          mutationError?.message ??
          "Unable to update the price alert."
      );
    }
  };

  const handleDeleteAlert = async (alert) => {
    const alertId = getAlertId(alert);

    if (!alertId) return;

    setFormError("");
    setSuccessMessage("");

    try {
      await deleteMutation.mutateAsync(alertId);
      setSuccessMessage("Price alert deleted successfully.");

      if (getAlertId(editingAlert) === alertId) {
        setEditingAlert(null);
      }
    } catch (mutationError) {
      setFormError(
        mutationError?.response?.data?.message ??
          mutationError?.message ??
          "Unable to delete the price alert."
      );
    }
  };

  const renderAlertTable = (items, emptyMessage) => {
    if (items.length === 0) {
      return (
        <Box sx={{ py: 5, textAlign: "center" }}>
          <Typography color="text.secondary">
            {emptyMessage}
          </Typography>
        </Box>
      );
    }

    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Stock</TableCell>
              <TableCell>Condition</TableCell>
              <TableCell>Target price</TableCell>
              <TableCell>Current stored price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {items.map((alert) => {
              const stock = getStock(alert);
              const alertId = getAlertId(alert);
              const isActive = alert.status === "active";

              return (
                <TableRow key={alertId ?? alert.symbol} hover>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {stock.symbol ?? alert.symbol ?? "—"}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {stock.companyName ?? "Stock alert"}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      icon={
                        alert.condition === "above" ? (
                          <TrendingUpRoundedIcon />
                        ) : (
                          <TrendingDownRoundedIcon />
                        )
                      }
                      label={
                        alert.condition === "above"
                          ? "Goes above"
                          : "Goes below"
                      }
                      color={
                        alert.condition === "above" ? "success" : "warning"
                      }
                      variant="outlined"
                    />
                  </TableCell>

                  <TableCell>
                    <Typography fontWeight={600}>
                      {formatCurrency(
                        alert.targetPrice,
                        stock.currency
                      )}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    {formatCurrency(stock.price, stock.currency)}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={alert.status ?? "unknown"}
                      color={isActive ? "primary" : "success"}
                    />
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(alert.createdAt)}
                    </Typography>
                    {alert.triggeredAt && (
                      <Typography
                        variant="caption"
                        color="success.main"
                        display="block"
                      >
                        Triggered: {formatDate(alert.triggeredAt)}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={0.5}
                      justifyContent="flex-end"
                    >
                      {isActive && (
                        <Tooltip title="Edit alert">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(alert)}
                            aria-label="Edit alert"
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Tooltip title="Delete alert">
                        <span>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={deleteMutation.isPending}
                            onClick={() => handleDeleteAlert(alert)}
                            aria-label="Delete alert"
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Price Alerts
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Set target prices and manage your stock alerts.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={
            isFetching ? (
              <CircularProgress size={16} />
            ) : (
              <RefreshRoundedIcon />
            )
          }
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Refresh
        </Button>
      </Stack>

      {formError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setFormError("")}
        >
          {formError}
        </Alert>
      )}

      {successMessage && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccessMessage("")}
        >
          {successMessage}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography color="text.secondary" variant="body2">
              Active alerts
            </Typography>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {activeAlerts.length}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography color="text.secondary" variant="body2">
              Triggered alerts
            </Typography>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {triggeredAlerts.length}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        component="form"
        onSubmit={handleCreateAlert}
        variant="outlined"
        sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, mb: 3 }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
          <AddAlertRoundedIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>
            Create a price alert
          </Typography>
        </Stack>

        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label="Stock symbol"
              placeholder="e.g. RELIANCE"
              value={symbol}
              onChange={(event) => setSymbol(event.target.value)}
              inputProps={{ maxLength: 20 }}
              required
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              fullWidth
              label="Target price"
              type="number"
              value={targetPrice}
              onChange={(event) => setTargetPrice(event.target.value)}
              inputProps={{ min: 0.01, step: "any" }}
              required
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl fullWidth>
              <InputLabel id="alert-condition-label">
                Condition
              </InputLabel>
              <Select
                labelId="alert-condition-label"
                label="Condition"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
              >
                <MenuItem value="above">Price goes above</MenuItem>
                <MenuItem value="below">Price goes below</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 2 }}>
            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={createMutation.isPending}
              startIcon={
                createMutation.isPending ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <AddAlertRoundedIcon />
                )
              }
            >
              Create
            </Button>
          </Grid>
        </Grid>

        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ mt: 1.5 }}
        >
          The stock symbol must already exist in your Stocks database.
        </Typography>
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error?.response?.data?.message ??
            error?.message ??
            "Unable to load price alerts."}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderRadius: 3, mb: 3 }}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" fontWeight={700}>
            Active alerts
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Alerts waiting to meet their target condition.
          </Typography>
        </Box>
        <Divider />

        {isLoading ? (
          <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          renderAlertTable(activeAlerts, "You don't have any active alerts.")
        )}
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: 3 }}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" fontWeight={700}>
            Triggered alerts
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Alerts whose conditions have been met by the backend check.
          </Typography>
        </Box>
        <Divider />

        {isLoading ? (
          <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          renderAlertTable(
            triggeredAlerts,
            "No alerts have been triggered yet."
          )
        )}
      </Paper>

      <Dialog
        open={Boolean(editingAlert)}
        onClose={handleCloseEdit}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Edit price alert</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Target price"
              type="number"
              value={editTargetPrice}
              onChange={(event) => setEditTargetPrice(event.target.value)}
              inputProps={{ min: 0.01, step: "any" }}
            />

            <FormControl fullWidth>
              <InputLabel id="edit-alert-condition-label">
                Condition
              </InputLabel>
              <Select
                labelId="edit-alert-condition-label"
                label="Condition"
                value={editCondition}
                onChange={(event) => setEditCondition(event.target.value)}
              >
                <MenuItem value="above">Price goes above</MenuItem>
                <MenuItem value="below">Price goes below</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseEdit} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateAlert}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PriceAlertsPage;

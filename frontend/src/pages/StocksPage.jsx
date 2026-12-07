
import { useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

import { useStocks } from "../hooks/useStocks";
import useExternalStockSearch from "../hooks/useExternalStockSearch";
import useStockMutations from "../hooks/useStockMutations";

import StockDetailsDialog from "../components/stocks/StockDetailsDialog";

const emptyForm = {
  symbol: "",
  companyName: "",
  price: "",
  currency: "INR",
  sector: "",
};

// Extract an array of stocks from different possible API response envelopes.
const findStockArray = (value, depth = 0) => {
  if (!value || depth > 6) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value !== "object") {
    return [];
  }

  const preferredKeys = [
    "stocks",
    "results",
    "bestMatches",
    "data",
    "matches",
  ];

  for (const key of preferredKeys) {
    if (value[key] !== undefined) {
      const result = findStockArray(value[key], depth + 1);

      if (result.length > 0) {
        return result;
      }
    }
  }

  for (const nestedValue of Object.values(value)) {
    const result = findStockArray(nestedValue, depth + 1);

    if (result.length > 0) {
      return result;
    }
  }

  return [];
};

const getStocksArray = (response) => {
  return findStockArray(response);
};

const getExternalResults = (response) => {
  return findStockArray(response).filter(
    (item) =>
      item &&
      typeof item === "object" &&
      (item.symbol || item["1. symbol"]) &&
      (item.name || item["2. name"])
  );
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const StocksPage = () => {
  const [search, setSearch] = useState("");
  const [externalSearch, setExternalSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  // Fetch saved stocks from our backend.
  const {
    data: stocksResponse,
    isLoading,
    isError,
    error,
  } = useStocks();

  // Search external stocks through our backend.
  const {
    data: externalResponse,
    isLoading: isExternalLoading,
    isError: isExternalError,
    error: externalError,
  } = useExternalStockSearch(externalSearch);

  // Stock create, update and delete operations.
  const {
    createStockMutation,
    updateStockMutation,
    deleteStockMutation,
  } = useStockMutations();

  const stocks = useMemo(
    () => getStocksArray(stocksResponse),
    [stocksResponse]
  );

  const externalStocks = useMemo(
    () => getExternalResults(externalResponse),
    [externalResponse]
  );

  // Filter saved stocks locally.
  const filteredStocks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return stocks;
    }

    return stocks.filter((stock) =>
      `${stock.symbol || ""} ${stock.companyName || ""}`
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [stocks, search]);

  const isSaving =
    createStockMutation.isPending ||
    updateStockMutation.isPending;

  // Open the add stock dialog.
  const openAddDialog = () => {
    setEditingStock(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  // Open the edit stock dialog.
  const openEditDialog = (stock) => {
    setEditingStock(stock);

    setForm({
      symbol: stock.symbol || "",
      companyName: stock.companyName || "",
      price: String(stock.price ?? ""),
      currency: stock.currency || "INR",
      sector: stock.sector || "",
    });

    setFormError("");
    setFormOpen(true);
  };

  const closeFormDialog = () => {
    if (isSaving) {
      return;
    }

    setFormOpen(false);
    setEditingStock(null);
    setForm(emptyForm);
    setFormError("");
  };

  // Handle form input changes.
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update a stock.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const stockData = {
      symbol: form.symbol.trim().toUpperCase(),
      companyName: form.companyName.trim(),
      price: Number(form.price),
      currency: form.currency,
      sector: form.sector.trim() || "Unknown",
    };

    if (
      !stockData.symbol ||
      !stockData.companyName ||
      form.price === "" ||
      !Number.isFinite(stockData.price) ||
      stockData.price < 0
    ) {
      setFormError(
        "Enter a valid symbol, company name and price."
      );
      return;
    }

    try {
      if (editingStock) {
        // The symbol is already present in the URL.
        // Do not send it again in the PUT request body.
        const {
          symbol: ignoredSymbol,
          ...updateData
        } = stockData;

        await updateStockMutation.mutateAsync({
          symbol: editingStock.symbol,
          stockData: updateData,
        });
      } else {
        await createStockMutation.mutateAsync(stockData);
      }

      setFormOpen(false);
      setEditingStock(null);
      setForm(emptyForm);
      setFormError("");
    } catch (mutationError) {
      setFormError(getErrorMessage(mutationError));
    }
  };

  // Delete a saved stock.
  const handleDelete = async (stock) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${stock.symbol}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteStockMutation.mutateAsync(stock.symbol);
    } catch (deleteError) {
      window.alert(getErrorMessage(deleteError));
    }
  };

  // Select an external result and prefill the add form.
  const handleSelectExternalStock = (externalStock) => {
    const symbol =
      externalStock.symbol ||
      externalStock["1. symbol"] ||
      "";

    const companyName =
      externalStock.name ||
      externalStock["2. name"] ||
      "";

    setEditingStock(null);

    setForm({
      ...emptyForm,
      symbol,
      companyName,
      currency: externalStock.currency || "INR",
      sector:
        externalStock.type ||
        externalStock.sector ||
        "Unknown",
    });

    setFormError("");
    setFormOpen(true);
  };

  return (
    <Box>
      {/* Page heading */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4">
            Stock Explorer
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Discover stocks and manage your saved stock records.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={openAddDialog}
        >
          Add Stock
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        {/* Saved stocks */}
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                My Saved Stocks
              </Typography>

              <TextField
                fullWidth
                size="small"
                placeholder="Search by symbol or company name..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              />

              {isLoading && (
                <Box display="flex" justifyContent="center" py={5}>
                  <CircularProgress />
                </Box>
              )}

              {isError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {getErrorMessage(error)}
                </Alert>
              )}

              {!isLoading &&
                !isError &&
                filteredStocks.length === 0 && (
                  <Box textAlign="center" py={5}>
                    <ShowChartRoundedIcon
                      sx={{
                        fontSize: 44,
                        color: "text.secondary",
                      }}
                    />

                    <Typography variant="h6" sx={{ mt: 1 }}>
                      No stocks found
                    </Typography>

                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      Add a stock or change your search.
                    </Typography>
                  </Box>
                )}

              {!isLoading &&
                !isError &&
                filteredStocks.length > 0 && (
                  <Box sx={{ overflowX: "auto", mt: 2 }}>
                    <Box sx={{ minWidth: 680 }}>
                      <Grid
                        container
                        alignItems="center"
                        sx={{
                          py: 1.5,
                          borderBottom: 1,
                          borderColor: "divider",
                        }}
                      >
                        <Grid size={3}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight={700}
                          >
                            STOCK
                          </Typography>
                        </Grid>

                        <Grid size={2}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight={700}
                          >
                            PRICE
                          </Typography>
                        </Grid>

                        <Grid size={2}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight={700}
                          >
                            SECTOR
                          </Typography>
                        </Grid>

                        <Grid size={1.5}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight={700}
                          >
                            CURRENCY
                          </Typography>
                        </Grid>

                        <Grid size={3.5}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight={700}
                          >
                            ACTIONS
                          </Typography>
                        </Grid>
                      </Grid>

                      {filteredStocks.map((stock) => (
                        <Grid
                          container
                          alignItems="center"
                          key={stock._id || stock.symbol}
                          sx={{
                            py: 2,
                            borderBottom: 1,
                            borderColor: "divider",
                          }}
                        >
                          <Grid size={3}>
                            <Typography fontWeight={700}>
                              {stock.symbol}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {stock.companyName}
                            </Typography>
                          </Grid>

                          <Grid size={2}>
                            <Typography fontWeight={600}>
                              {stock.currency || "INR"}{" "}
                              {Number(stock.price).toLocaleString("en-IN")}
                            </Typography>
                          </Grid>

                          <Grid size={2}>
                            <Chip
                              label={stock.sector || "Unknown"}
                              size="small"
                              variant="outlined"
                            />
                          </Grid>

                          <Grid size={1.5}>
                            <Typography variant="body2">
                              {stock.currency || "INR"}
                            </Typography>
                          </Grid>

                          <Grid size={3.5}>
                            <Stack direction="row" spacing={0.5}>
                              <Tooltip title="View details">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    setSelectedStock(stock)
                                  }
                                  aria-label={`View ${stock.symbol}`}
                                >
                                  <VisibilityRoundedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Edit stock">
                                <IconButton
                                  size="small"
                                  onClick={() => openEditDialog(stock)}
                                  aria-label={`Edit ${stock.symbol}`}
                                >
                                  <EditRoundedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Delete stock">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDelete(stock)}
                                  aria-label={`Delete ${stock.symbol}`}
                                >
                                  <DeleteOutlineRoundedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </Grid>
                        </Grid>
                      ))}
                    </Box>
                  </Box>
                )}
            </CardContent>
          </Card>
        </Grid>

        {/* External stock search */}
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h6">
                Discover External Stocks
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, mb: 2 }}
              >
                Search the external stock provider and add a result to your
                database.
              </Typography>

              <TextField
                fullWidth
                size="small"
                value={externalSearch}
                onChange={(event) =>
                  setExternalSearch(event.target.value)
                }
                placeholder="Try Apple, Microsoft, Reliance..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              />

              {externalSearch.trim().length > 0 &&
                externalSearch.trim().length < 2 && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    sx={{ mt: 1 }}
                  >
                    Enter at least two characters to search.
                  </Typography>
                )}

              {isExternalLoading && (
                <Box display="flex" justifyContent="center" py={3}>
                  <CircularProgress size={26} />
                </Box>
              )}

              {isExternalError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {getErrorMessage(externalError)}
                </Alert>
              )}

              {!isExternalLoading &&
                !isExternalError &&
                externalSearch.trim().length >= 2 &&
                externalStocks.length === 0 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    No matching results returned by the provider.
                  </Alert>
                )}

              <Stack spacing={1} sx={{ mt: 2 }}>
                {externalStocks.map((stock, index) => {
                  const symbol =
                    stock.symbol || stock["1. symbol"];

                  const name =
                    stock.name || stock["2. name"];

                  return (
                    <Box
                      key={`${symbol}-${index}`}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      gap={2}
                      sx={{
                        py: 1.5,
                        borderBottom: 1,
                        borderColor: "divider",
                      }}
                    >
                      <Box minWidth={0}>
                        <Typography fontWeight={700}>
                          {symbol}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          noWrap
                        >
                          {name}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {stock.region || stock["4. region"] || "Region not provided"}
                          {" · "}
                          {stock.currency || "Currency not provided"}
                        </Typography>
                      </Box>

                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<AddRoundedIcon />}
                        onClick={() =>
                          handleSelectExternalStock(stock)
                        }
                      >
                        Add
                      </Button>
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add / Update stock dialog */}
      <Dialog
        open={formOpen}
        onClose={closeFormDialog}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle>
            {editingStock ? "Update Stock" : "Add Stock"}
          </DialogTitle>

          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}

            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="Stock Symbol"
                name="symbol"
                value={form.symbol}
                onChange={handleFormChange}
                required
                disabled={Boolean(editingStock)}
                fullWidth
              />

              <TextField
                label="Company Name"
                name="companyName"
                value={form.companyName}
                onChange={handleFormChange}
                required
                fullWidth
              />

              <TextField
                label="Price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleFormChange}
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: "any",
                  },
                }}
              />

              <TextField
                select
                label="Currency"
                name="currency"
                value={form.currency}
                onChange={handleFormChange}
                fullWidth
              >
                <MenuItem value="INR">INR</MenuItem>
                <MenuItem value="USD">USD</MenuItem>
              </TextField>

              <TextField
                label="Sector"
                name="sector"
                value={form.sector}
                onChange={handleFormChange}
                fullWidth
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={closeFormDialog}
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={isSaving}
            >
              {isSaving ? (
                <CircularProgress size={22} color="inherit" />
              ) : editingStock ? (
                "Save Changes"
              ) : (
                "Add Stock"
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Stock historical details */}
      <StockDetailsDialog
        open={Boolean(selectedStock)}
        stock={selectedStock}
        onClose={() => setSelectedStock(null)}
      />
    </Box>
  );
};

export default StocksPage;

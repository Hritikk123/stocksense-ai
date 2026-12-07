
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import StarRoundedIcon from "@mui/icons-material/StarRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useWatchlist } from "../hooks/useWatchlist";
import { removeFromWatchlist } from "../services/watchlistApi";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const extractWatchlist = (response) => {
  return response?.data?.watchlist ?? response?.watchlist ?? [];
};

const formatPrice = (price, currency = "INR") => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
};

const WatchlistPage = () => {
  const queryClient = useQueryClient();
  const [pageError, setPageError] = useState("");
  const [removingSymbol, setRemovingSymbol] = useState("");

  const {
    data: watchlistResponse,
    isLoading,
    isError,
    error,
  } = useWatchlist();

  const watchlist = extractWatchlist(watchlistResponse);

  const removeMutation = useMutation({
    mutationFn: removeFromWatchlist,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
        queryClient.invalidateQueries({ queryKey: ["portfolio"] }),
      ]);
      setPageError("");
    },
    onError: (mutationError) => {
      setPageError(getErrorMessage(mutationError));
    },
    onSettled: () => {
      setRemovingSymbol("");
    },
  });

  const handleRemove = (symbol) => {
    setPageError("");
    setRemovingSymbol(symbol);
    removeMutation.mutate(symbol);
  };

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Watchlist
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Keep track of the stocks you are interested in.
          </Typography>
        </Box>

        <Typography color="text.secondary">
          {watchlist.length} {watchlist.length === 1 ? "stock" : "stocks"}
        </Typography>
      </Stack>

      {pageError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {pageError}
        </Alert>
      )}

      {isLoading && (
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="center" py={5}>
              <CircularProgress />
            </Box>
          </CardContent>
        </Card>
      )}

      {isError && (
        <Alert severity="error">
          {getErrorMessage(error)}
        </Alert>
      )}

      {!isLoading && !isError && watchlist.length === 0 && (
        <Card>
          <CardContent sx={{ py: 6, textAlign: "center" }}>
            <StarRoundedIcon
              sx={{ fontSize: 48, color: "primary.main", mb: 2 }}
            />

            <Typography variant="h6">
              Your watchlist is empty
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Visit the Stocks page and add stocks to your watchlist.
            </Typography>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && watchlist.length > 0 && (
        <Card>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <ShowChartRoundedIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>
                Your Saved Stocks
              </Typography>
            </Stack>

            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>STOCK</TableCell>
                    <TableCell>PRICE</TableCell>
                    <TableCell>SECTOR</TableCell>
                    <TableCell>CURRENCY</TableCell>
                    <TableCell align="right">ACTION</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {watchlist.map((item) => {
                    const stock = item.stock ?? item;
                    const symbol = stock.symbol;

                    return (
                      <TableRow
                        key={item._id || symbol}
                        hover
                      >
                        <TableCell>
                          <Typography fontWeight={700}>
                            {symbol || "—"}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {stock.companyName || stock.name || "—"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {formatPrice(
                            stock.price,
                            stock.currency || "INR"
                          )}
                        </TableCell>

                        <TableCell>
                          {stock.sector || "Unknown"}
                        </TableCell>

                        <TableCell>
                          {stock.currency || "INR"}
                        </TableCell>

                        <TableCell align="right">
                          <Tooltip title="Remove from watchlist">
                            <span>
                              <IconButton
                                color="error"
                                disabled={
                                  removingSymbol === symbol &&
                                  removeMutation.isPending
                                }
                                onClick={() => handleRemove(symbol)}
                                aria-label={`Remove ${symbol} from watchlist`}
                              >
                                {removingSymbol === symbol &&
                                removeMutation.isPending ? (
                                  <CircularProgress size={20} />
                                ) : (
                                  <DeleteOutlineRoundedIcon />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default WatchlistPage;

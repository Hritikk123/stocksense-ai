import { Box, Card, CardContent, Typography } from "@mui/material";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";

const StocksPage = () => {
  return (
    <Box>
      <Typography variant="h4" mb={1}>
        Stocks
      </Typography>

      <Typography color="text.secondary" mb={3}>
        Search, explore and manage stocks.
      </Typography>

      <Card>
        <CardContent sx={{ py: 6, textAlign: "center" }}>
          <ShowChartRoundedIcon
            sx={{ fontSize: 48, color: "primary.main", mb: 2 }}
          />

          <Typography variant="h6">Stock explorer coming next</Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            We'll connect this page to your stock APIs and add stock search,
            details, charts and CRUD operations.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default StocksPage;
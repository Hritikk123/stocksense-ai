import { Box, Card, CardContent, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

const WatchlistPage = () => {
  return (
    <Box>
      <Typography variant="h4" mb={1}>
        Watchlist
      </Typography>

      <Typography color="text.secondary" mb={3}>
        Keep track of the stocks you are interested in.
      </Typography>

      <Card>
        <CardContent sx={{ py: 6, textAlign: "center" }}>
          <StarRoundedIcon
            sx={{ fontSize: 48, color: "primary.main", mb: 2 }}
          />

          <Typography variant="h6">Your watchlist will appear here</Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            We'll add the ability to save stocks and monitor their performance.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default WatchlistPage;
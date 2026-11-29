import { Box, CircularProgress, Container, Typography } from "@mui/material";

export default function Loading() {
  return <Container maxWidth="lg" sx={{ py: 6, textAlign: "center" }}>
    <Box sx={{ mb: 2 }}><CircularProgress /></Box>
    <Typography color="text.secondary">マイページを読み込んでいます。</Typography>
  </Container>;
}

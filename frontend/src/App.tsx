import { Alert, Box, Snackbar, Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { api } from './app/api';
import { notify, RootState, useAppDispatch } from './app/store';
import { AuditPanel } from './features/AuditPanel';
import { BookingPanel } from './features/BookingPanel';
import { FleetPanel } from './features/FleetPanel';
import { IncidentPanel } from './features/IncidentPanel';
import { Layout } from './features/Layout';
import { StatCards } from './features/StatCards';

export default function App() {
  const { data: trucks = [], isError } = api.useTrucksQuery();
  const message = useSelector((s: RootState) => s.notice.message);
  const dispatch = useAppDispatch();
  return (
    <Layout>
      <Stack spacing={3} sx={{ maxWidth: 1400, mx: 'auto' }}>
        <Box id="overview">
          <Typography variant="h4" component="h1">Operations overview</Typography>
          <Typography color="text.secondary">Live capacity and rescue status, Dhaka to Chattogram</Typography>
        </Box>
        {isError && <Alert severity="error">Cannot reach the API. Start the backend on port 3000.</Alert>}
        <StatCards trucks={trucks} />
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 320px' }, alignItems: 'start' }}>
          <Stack spacing={3} minWidth={0}>
            <Box id="fleet"><FleetPanel trucks={trucks} /></Box>
            <Box id="incidents"><IncidentPanel trucks={trucks} /></Box>
          </Stack>
          <BookingPanel />
        </Box>
        <Box id="activity"><AuditPanel /></Box>
      </Stack>
      <Snackbar open={!!message} message={message} autoHideDuration={6000} onClose={() => dispatch(notify(''))} />
    </Layout>
  );
}

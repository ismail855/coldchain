import { Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { api, Booking, Zone } from '../app/api';
import { errorText, notify, useAppDispatch } from '../app/store';

export function BookingPanel() {
  const [form, setForm] = useState<Booking>({ customer: 'Acme Pharma', tempZone: 'FROZEN', pallets: 4, origin: 'Dhaka', destination: 'Chattogram' });
  const [book, { isLoading }] = api.useBookMutation();
  const dispatch = useAppDispatch();

  // count requests at once; sameKey imitates an ERP retry storm
  const send = async (count: number, sameKey: boolean) => {
    const key = crypto.randomUUID();
    const results = await Promise.all(Array.from({ length: count }, () =>
      book({ key: sameKey ? key : crypto.randomUUID(), body: form })));
    const ids = results.flatMap((r) => ('data' in r ? [r.data.shipmentId] : []));
    const failed = results.find((r) => 'error' in r);
    dispatch(notify(`${ids.length} of ${count} accepted, ${new Set(ids).size} shipment(s) created.` +
      (failed && 'error' in failed ? ` ${errorText(failed.error)}` : '')));
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Book pallet slots</Typography>
      <Stack spacing={1.5}>
        <TextField size="small" label="Customer" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} />
        <TextField size="small" select label="Temperature" value={form.tempZone} onChange={(e) => setForm({ ...form, tempZone: e.target.value as Zone })}>
          <MenuItem value="FROZEN">Frozen</MenuItem><MenuItem value="CHILLED">Chilled</MenuItem>
        </TextField>
        <TextField size="small" type="number" label="Pallets" value={form.pallets} onChange={(e) => setForm({ ...form, pallets: Number(e.target.value) })} />
        <Typography variant="body2" color="text.secondary">Route: {form.origin} to {form.destination}</Typography>
        <Button variant="contained" disabled={isLoading} onClick={() => send(1, false)}>Book pallets</Button>
        <Button variant="outlined" disabled={isLoading} onClick={() => send(20, false)}>Send 20 bookings at once</Button>
        <Button variant="outlined" disabled={isLoading} onClick={() => send(5, true)}>Send 5 duplicate retries</Button>
      </Stack>
    </Paper>
  );
}

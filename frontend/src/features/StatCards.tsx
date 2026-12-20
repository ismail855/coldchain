import { Box, LinearProgress, Paper, Typography } from '@mui/material';
import { Truck } from '../app/api';

export function StatCards({ trucks }: { trucks: Truck[] }) {
  const active = trucks.filter((t) => t.status === 'ACTIVE');
  const capacity = active.reduce((s, t) => s + t.capacity, 0);
  const used = active.reduce((s, t) => s + t.usedSlots, 0);
  const stranded = trucks.filter((t) => t.status === 'FAILED').reduce((s, t) => s + t.usedSlots, 0);
  const stats = [
    { label: 'Active trucks', value: `${active.length} / ${trucks.length}`, ratio: active.length / (trucks.length || 1), color: 'success' as const },
    { label: 'Free pallet slots', value: capacity - used, ratio: (capacity - used) / (capacity || 1), color: 'primary' as const },
    { label: 'Pallets at risk', value: stranded, ratio: stranded ? 1 : 0, color: 'error' as const },
  ];
  return (
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
      {stats.map((s) => (
        <Paper key={s.label} variant="outlined" sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary">{s.label}</Typography>
          <Typography variant="h4" sx={{ my: 1 }}>{s.value}</Typography>
          <LinearProgress aria-label={s.label} variant="determinate" color={s.color} value={s.ratio * 100} sx={{ height: 6, borderRadius: 3 }} />
        </Paper>
      ))}
    </Box>
  );
}

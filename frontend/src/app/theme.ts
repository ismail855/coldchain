import { alpha, createTheme } from '@mui/material';

const ink = '#16232f';
const shadow = `0 0 1px ${alpha(ink, 0.2)}, 0 8px 24px -8px ${alpha(ink, 0.12)}`;

export const zoneColor = { FROZEN: '#2f5bd3', CHILLED: '#0b8f7e' };

export const theme = createTheme({
  palette: {
    primary: { main: '#2f5bd3' },
    success: { main: '#178a55' },
    error: { main: '#d03a3a' },
    background: { default: '#f7f9fb', paper: '#fff' },
    text: { primary: ink, secondary: '#647482' },
    divider: alpha(ink, 0.09),
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"DM Sans", system-ui, sans-serif',
    h4: { fontWeight: 700, fontSize: '1.6rem' },
    h6: { fontWeight: 700, fontSize: '1.05rem' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiPaper: { styleOverrides: { outlined: { border: 0, boxShadow: shadow, borderRadius: 16 } } },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTableCell: { styleOverrides: { root: { borderBottomStyle: 'dashed' } } },
  },
});

import { createTheme } from '@mui/material/styles';
import { BRAND_CONFIG } from './brand';

const { palette } = BRAND_CONFIG;

const muiTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: palette.charcoal,
      contrastText: palette.white,
    },
    secondary: {
      main: palette.gold,
      contrastText: palette.charcoal,
    },
    background: {
      default: palette.cream,
      paper: palette.white,
    },
    text: {
      primary: palette.charcoal,
      secondary: palette.brown,
    },
    divider: palette.border,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 500, letterSpacing: '-0.01em' },
    h2: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 500, letterSpacing: '-0.01em' },
    h3: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 500 },
    h4: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: '0.06em' },
  },
  shape: {
    borderRadius: 4,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          paddingInline: '20px',
          paddingBlock: '10px',
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
    },
  },
});

export default muiTheme;

import { Component } from 'react';
import { Box, Button, Typography } from '@mui/material';

/**
 * Catches render-time errors in its subtree so a single broken page
 * doesn't blank the whole app. Wrap the router (or individual pages)
 * with this in App.jsx.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Unhandled UI error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            height: '100vh',
            textAlign: 'center',
            px: 3,
          }}
        >
          <Typography variant="h5" fontWeight={700}>
            Something went wrong
          </Typography>
          <Typography variant="body2" color="text.secondary" maxWidth={420}>
            An unexpected error occurred while rendering this page. Try
            returning to the homepage.
          </Typography>
          <Button variant="contained" onClick={this.handleReset}>
            Back to home
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

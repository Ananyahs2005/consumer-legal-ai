import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import { NavLink, useNavigate } from 'react-router-dom';
import { navItems } from './navItems';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../hooks/useUI';
import { APP_NAME, ROUTES, USER_ROLES } from '../../utils/constants';

export const SIDEBAR_WIDTH = 264;

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ gap: 1, px: 2.5 }}>
        <GavelOutlinedIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700} noWrap>
          {APP_NAME}
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ flexGrow: 1, py: 1, overflowY: 'auto' }}>
        {visibleItems.map(({ label, path, icon: Icon }) => (
          <ListItemButton
            key={path}
            component={NavLink}
            to={path}
            onClick={onNavigate}
            sx={{
              mx: 1,
              my: 0.25,
              borderRadius: 2,
              '&.active': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                '&:hover': { bgcolor: 'primary.dark' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={label}
              primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
            />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List sx={{ py: 1 }}>
        <ListItemButton onClick={handleLogout} sx={{ mx: 1, borderRadius: 2 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />
        </ListItemButton>
      </List>
    </Box>
  );
}

/**
 * Responsive sidebar: a permanent drawer on desktop, a temporary
 * (overlay) drawer on mobile controlled by UIContext.
 */
export default function Sidebar() {
  const { isSidebarOpen, closeSidebar } = useUI();

  return (
    <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
      {/* Mobile: temporary overlay drawer */}
      <Drawer
        variant="temporary"
        open={isSidebarOpen}
        onClose={closeSidebar}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH },
        }}
      >
        <SidebarContent onNavigate={closeSidebar} />
      </Drawer>

      {/* Desktop: permanent drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <SidebarContent />
      </Drawer>
    </Box>
  );
}

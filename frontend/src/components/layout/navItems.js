import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import { ROUTES, USER_ROLES } from '../../utils/constants';

/**
 * Sidebar navigation entries. `adminOnly` items are filtered out in
 * Sidebar.jsx for non-admin users. Pages for future modules (15-17)
 * already have routes configured (see routes/AppRoutes.jsx) so these
 * links work today even though several pages are placeholders.
 */
export const navItems = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: DashboardOutlinedIcon },
  { label: 'Complaints', path: ROUTES.COMPLAINTS, icon: DescriptionOutlinedIcon },
  { label: 'History', path: ROUTES.HISTORY, icon: HistoryOutlinedIcon },
  { label: 'Predictions', path: ROUTES.PREDICTIONS, icon: InsightsOutlinedIcon },
  { label: 'Generated Letters', path: ROUTES.LETTERS, icon: ArticleOutlinedIcon },
  { label: 'Authority Recommendation', path: ROUTES.AUTHORITY, icon: AccountBalanceOutlinedIcon },
  { label: 'Knowledge Graph', path: ROUTES.GRAPH, icon: HubOutlinedIcon },
  { label: 'Analytics', path: ROUTES.ANALYTICS, icon: BarChartOutlinedIcon },
  { label: 'Profile', path: ROUTES.PROFILE, icon: PersonOutlineOutlinedIcon },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: SettingsOutlinedIcon },
  {
    label: 'Admin',
    path: ROUTES.ADMIN,
    icon: AdminPanelSettingsOutlinedIcon,
    adminOnly: true,
    requiredRole: USER_ROLES.ADMIN,
  },
];

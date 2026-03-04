import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, Box, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Chip, Avatar, Tooltip, Switch, FormControlLabel,
} from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TuneIcon from '@mui/icons-material/Tune';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ScienceIcon from '@mui/icons-material/Science';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useApp } from '../../context/AppContext';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'Pipeline View', icon: <AccountTreeIcon />, path: '/', badge: 'NEW' },
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Profile Definition', icon: <TuneIcon />, path: '/profile' },
  { label: 'Library Review', icon: <LibraryBooksIcon />, path: '/library' },
  { label: 'SAR Investigation', icon: <ViewInArIcon />, path: '/sar' },
  { label: 'Hit List & Export', icon: <FileDownloadIcon />, path: '/hits' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userRole, setUserRole } = useApp();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Logo */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
          <ScienceIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ color: 'primary.main', lineHeight: 1.2, fontWeight: 700 }}>
            DEL Hit Finder
          </Typography>
          <Typography variant="caption" color="text.secondary">
            v1.0 — Takeda
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ px: 1, py: 1.5, flexGrow: 1 }}>
        {navItems.map(({ label, icon, path, badge }) => {
          const active = location.pathname === path;
          return (
            <ListItemButton
              key={path}
              onClick={() => navigate(path)}
              selected={active}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'rgba(0,180,216,0.12)',
                  '&:hover': { bgcolor: 'rgba(0,180,216,0.18)' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'text.secondary' }}>
                {icon}
              </ListItemIcon>
              <ListItemText
                primary={label}
                primaryTypographyProps={{
                  variant: 'body2',
                  fontWeight: active ? 600 : 400,
                  color: active ? 'primary.main' : 'text.primary',
                }}
              />
              {badge && (
                <Chip label={badge} size="small" color="primary" sx={{ fontSize: 9, height: 18 }} />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider />

      {/* Role Toggle */}
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <AdminPanelSettingsIcon fontSize="small" color="secondary" />
          <Typography variant="caption" color="text.secondary">User Role</Typography>
        </Box>
        <Chip
          label={userRole === 'expert' ? 'Expert / Admin' : 'Regular User'}
          color={userRole === 'expert' ? 'secondary' : 'default'}
          size="small"
          sx={{ mb: 1, width: '100%' }}
        />
        <Tooltip title="Toggle between Regular and Expert role">
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={userRole === 'expert'}
                onChange={e => setUserRole(e.target.checked ? 'expert' : 'regular')}
              />
            }
            label={<Typography variant="caption">Expert Mode</Typography>}
          />
        </Tooltip>
      </Box>
    </Drawer>
  );
}

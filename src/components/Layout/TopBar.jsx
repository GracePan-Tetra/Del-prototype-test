import React from 'react';
import {
  AppBar, Toolbar, Typography, Select, MenuItem, FormControl,
  InputLabel, Box, Chip, OutlinedInput, Checkbox, ListItemText,
  Snackbar, Alert, IconButton, Tooltip, Badge,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { useApp } from '../../context/AppContext';
import { projects, campaigns } from '../../data/mockData';

const DRAWER_WIDTH = 240;

export default function TopBar() {
  const {
    selectedProject, setSelectedProject,
    selectedCampaigns, setSelectedCampaigns,
    notification,
  } = useApp();

  const handleProjectChange = (e) => {
    const proj = projects.find(p => p.id === e.target.value);
    setSelectedProject(proj);
    setSelectedCampaigns([campaigns[proj.id][0]]);
  };

  const handleCampaignChange = (e) => {
    const value = e.target.value;
    setSelectedCampaigns(typeof value === 'string' ? value.split(',') : value);
  };

  const availableCampaigns = campaigns[selectedProject.id] || [];

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: `calc(100% - ${DRAWER_WIDTH}px)`,
          ml: `${DRAWER_WIDTH}px`,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          zIndex: (theme) => theme.zIndex.drawer - 1,
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {/* Global Filters Label */}
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
            Global Filters:
          </Typography>

          {/* Project Select */}
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Project</InputLabel>
            <Select
              value={selectedProject.id}
              label="Project"
              onChange={handleProjectChange}
            >
              {projects.map(p => (
                <MenuItem key={p.id} value={p.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={p.status}
                      size="small"
                      color={p.status === 'active' ? 'success' : 'default'}
                      sx={{ height: 18, fontSize: 10 }}
                    />
                    {p.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Campaigns Multi-Select */}
          <FormControl size="small" sx={{ minWidth: 260 }}>
            <InputLabel>Screens / Campaigns</InputLabel>
            <Select
              multiple
              value={selectedCampaigns}
              onChange={handleCampaignChange}
              input={<OutlinedInput label="Screens / Campaigns" />}
              renderValue={(selected) =>
                selected.length === 1
                  ? selected[0]
                  : `${selected.length} campaigns selected`
              }
            >
              {availableCampaigns.map(c => (
                <MenuItem key={c} value={c}>
                  <Checkbox checked={selectedCampaigns.includes(c)} size="small" />
                  <ListItemText primary={c} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title="Notifications">
            <IconButton size="small">
              <Badge badgeContent={2} color="error">
                <NotificationsIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>
          <Tooltip title="Help">
            <IconButton size="small">
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Global Notification Snackbar */}
      <Snackbar
        open={!!notification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 8 }}
      >
        {notification && (
          <Alert severity={notification.severity} variant="filled" sx={{ width: '100%' }}>
            {notification.message}
          </Alert>
        )}
      </Snackbar>
    </>
  );
}

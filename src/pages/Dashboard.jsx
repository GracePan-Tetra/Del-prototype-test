import React, { useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Chip, LinearProgress,
  Divider, Button, Tooltip, Avatar, Paper, Table, TableBody,
  TableCell, TableHead, TableRow, IconButton,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ScienceIcon from '@mui/icons-material/Science';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { projects, profiles, campaigns } from '../data/mockData';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#00b4d8', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];

function StatCard({ label, value, sub, icon, color }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <Avatar sx={{ bgcolor: `${color}.main`, width: 44, height: 44 }}>
          {icon}
        </Avatar>
        <Box>
          <Typography variant="h5" fontWeight={700}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { selectedProject, selectedCampaigns } = useApp();
  const navigate = useNavigate();

  const hitRate = useMemo(() =>
    ((selectedProject.reportedBinders / selectedProject.totalScreened) * 100).toFixed(3),
    [selectedProject]
  );

  const barData = projects.map(p => ({
    name: p.name.split(' - ')[0],
    binders: p.reportedBinders,
    screened: Math.floor(p.totalScreened / 1000),
  }));

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {selectedProject.name}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {selectedCampaigns.map(c => (
            <Chip key={c} label={c} size="small" variant="outlined" color="primary" />
          ))}
          <Chip
            label={selectedProject.status.toUpperCase()}
            size="small"
            color={selectedProject.status === 'active' ? 'success' : 'default'}
          />
        </Box>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            label="Total Compounds Screened"
            value={selectedProject.totalScreened.toLocaleString()}
            sub="DEL library members"
            icon={<ScienceIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            label="Reported Binders"
            value={selectedProject.reportedBinders.toLocaleString()}
            sub="Above enrichment threshold"
            icon={<TrendingUpIcon />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            label="Hit Rate"
            value={`${hitRate}%`}
            sub="Binders / Total"
            icon={<CheckCircleIcon />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            label="Active Profiles"
            value={profiles.filter(p => p.status === 'approved').length}
            sub={`${profiles.length} total profiles`}
            icon={<PlayArrowIcon />}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {/* Project Overview Bar Chart */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Project Overview — Reported Binders</Typography>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <ReTooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="binders" name="Reported Binders" radius={[4, 4, 0, 0]}>
                    {barData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* All Projects Cards */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>All Projects</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {projects.map(p => {
                  const rate = ((p.reportedBinders / p.totalScreened) * 100).toFixed(3);
                  const isActive = p.id === selectedProject.id;
                  return (
                    <Paper
                      key={p.id}
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderColor: isActive ? 'primary.main' : 'divider',
                        bgcolor: isActive ? 'rgba(0,180,216,0.05)' : 'transparent',
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>{p.name.split(' - ')[0]}</Typography>
                          <Typography variant="caption" color="text.secondary">{p.name.split(' - ')[1]}</Typography>
                        </Box>
                        <Chip
                          label={p.status}
                          size="small"
                          color={p.status === 'active' ? 'success' : 'default'}
                          sx={{ fontSize: 10, height: 20 }}
                        />
                      </Box>
                      <Box sx={{ mt: 1, display: 'flex', gap: 2 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Screened</Typography>
                          <Typography variant="body2" fontWeight={600}>{(p.totalScreened / 1e6).toFixed(2)}M</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Binders</Typography>
                          <Typography variant="body2" fontWeight={600}>{p.reportedBinders.toLocaleString()}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Hit Rate</Typography>
                          <Typography variant="body2" fontWeight={600}>{rate}%</Typography>
                        </Box>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(parseFloat(rate) * 100, 100)}
                        sx={{ mt: 1, height: 3, borderRadius: 2 }}
                        color={isActive ? 'primary' : 'secondary'}
                      />
                    </Paper>
                  );
                })}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Profiles Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Saved Profiles</Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => navigate('/profile')}
                  startIcon={<PlayArrowIcon />}
                >
                  Create New Profile
                </Button>
              </Box>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Profile Name</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Gates</TableCell>
                    <TableCell>Molecules</TableCell>
                    <TableCell>Created By</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {profiles.map(prof => (
                    <TableRow key={prof.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>{prof.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={prof.status}
                          size="small"
                          color={prof.status === 'approved' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>{prof.gateCount}</TableCell>
                      <TableCell>{prof.molecules.toLocaleString()}</TableCell>
                      <TableCell>{prof.createdBy}</TableCell>
                      <TableCell>{prof.date}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Open Profile">
                          <IconButton size="small" onClick={() => navigate('/profile')}>
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

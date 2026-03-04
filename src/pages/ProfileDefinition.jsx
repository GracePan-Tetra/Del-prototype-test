import React, { useState, useMemo, useCallback } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Slider, Button, Chip,
  ToggleButton, ToggleButtonGroup, Divider, Paper, Stepper, Step,
  StepLabel, StepContent, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Alert, Tooltip, IconButton, LinearProgress, Select,
  MenuItem, FormControl, InputLabel, Table, TableHead, TableRow,
  TableCell, TableBody,
} from '@mui/material';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, ReferenceArea, BarChart, Bar, Cell,
} from 'recharts';
import TuneIcon from '@mui/icons-material/Tune';
import SaveIcon from '@mui/icons-material/Save';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoIcon from '@mui/icons-material/Info';
import { generateScatterData, profiles } from '../data/mockData';
import { useApp } from '../context/AppContext';

const METRICS = ['Predicted Enrichment', 'ENRV', 'CT'];
const METRIC_KEYS = { 'Predicted Enrichment': 'enrichment', 'ENRV': 'enrv', 'CT': 'ct' };
const METRIC_COLORS = { 'Predicted Enrichment': '#00b4d8', 'ENRV': '#7c3aed', 'CT': '#10b981' };

const allData = generateScatterData(400);

function GateLayer({ layer, index, data, onUpdate, isLast }) {
  const [xMetric, setXMetric] = useState('Predicted Enrichment');
  const [yMetric, setYMetric] = useState('ENRV');
  const [xRange, setXRange] = useState([0, 10]);
  const [yRange, setYRange] = useState([0, 5]);
  const [drawing, setDrawing] = useState(false);
  const [refArea, setRefArea] = useState({ x1: null, x2: null, y1: null, y2: null });

  const xKey = METRIC_KEYS[xMetric];
  const yKey = METRIC_KEYS[yMetric];

  const filteredData = useMemo(() =>
    data.filter(d =>
      d[xKey] >= xRange[0] && d[xKey] <= xRange[1] &&
      d[yKey] >= yRange[0] && d[yKey] <= yRange[1]
    ), [data, xKey, yKey, xRange, yRange]);

  const histData = useMemo(() => {
    const bins = 12;
    const min = Math.min(...filteredData.map(d => d[xKey]));
    const max = Math.max(...filteredData.map(d => d[xKey]));
    const step = (max - min) / bins || 1;
    const result = Array.from({ length: bins }, (_, i) => ({
      bin: parseFloat((min + i * step).toFixed(1)),
      count: filteredData.filter(d => d[xKey] >= min + i * step && d[xKey] < min + (i + 1) * step).length,
    }));
    return result;
  }, [filteredData, xKey]);

  return (
    <Card sx={{ mb: 2, border: '1px solid', borderColor: index === 0 ? 'primary.dark' : 'secondary.dark' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Chip
            label={`Gate ${index + 1} → Layer ${index + 2}`}
            color={index === 0 ? 'primary' : 'secondary'}
            size="small"
          />
          <Typography variant="body2" color="text.secondary">
            Input: {data.length} molecules
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Chip
            label={`${filteredData.length} selected`}
            color="success"
            size="small"
            variant="outlined"
          />
        </Box>

        <Grid container spacing={2}>
          {/* Axis Selectors */}
          <Grid item xs={6}>
            <FormControl size="small" fullWidth>
              <InputLabel>X Axis</InputLabel>
              <Select value={xMetric} label="X Axis" onChange={e => setXMetric(e.target.value)}>
                {METRICS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl size="small" fullWidth>
              <InputLabel>Y Axis</InputLabel>
              <Select value={yMetric} label="Y Axis" onChange={e => setYMetric(e.target.value)}>
                {METRICS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>

          {/* Scatter Plot */}
          <Grid item xs={12} md={7}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Scatter Plot — drag to select gate region
            </Typography>
            <Box sx={{ bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 1, p: 1 }}>
              <ResponsiveContainer width="100%" height={220}>
                <ScatterChart margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    type="number" dataKey={xKey} name={xMetric}
                    domain={[0, 10]} tick={{ fontSize: 10, fill: '#94a3b8' }}
                    label={{ value: xMetric, position: 'insideBottom', offset: -3, fill: '#94a3b8', fontSize: 10 }}
                  />
                  <YAxis
                    type="number" dataKey={yKey} name={yMetric}
                    domain={[0, 5]} tick={{ fontSize: 10, fill: '#94a3b8' }}
                    label={{ value: yMetric, angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 10 }}
                  />
                  <ReTooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ payload }) => {
                      if (!payload?.length) return null;
                      const d = payload[0]?.payload;
                      return (
                        <Paper sx={{ p: 1 }}>
                          <Typography variant="caption" display="block">Enrichment: {d?.enrichment}</Typography>
                          <Typography variant="caption" display="block">ENRV: {d?.enrv}</Typography>
                          <Typography variant="caption" display="block">CT: {d?.ct}</Typography>
                          <Typography variant="caption" color="text.secondary">{d?.library}</Typography>
                        </Paper>
                      );
                    }}
                  />
                  <Scatter
                    data={data}
                    fill="#94a3b8"
                    opacity={0.5}
                    r={3}
                  />
                  <Scatter
                    data={filteredData}
                    fill={METRIC_COLORS[xMetric]}
                    opacity={0.9}
                    r={4}
                  />
                  {refArea.x1 && (
                    <ReferenceArea
                      x1={refArea.x1} x2={refArea.x2}
                      y1={refArea.y1} y2={refArea.y2}
                      strokeOpacity={0.3}
                      fill={METRIC_COLORS[xMetric]}
                      fillOpacity={0.15}
                    />
                  )}
                </ScatterChart>
              </ResponsiveContainer>
            </Box>
          </Grid>

          {/* Sliders + Histogram */}
          <Grid item xs={12} md={5}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" gutterBottom color="text.secondary">{xMetric} Range</Typography>
              <Slider
                value={xRange}
                onChange={(_, v) => setXRange(v)}
                min={0} max={10} step={0.1}
                valueLabelDisplay="auto"
                color="primary"
                size="small"
              />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" gutterBottom color="text.secondary">{yMetric} Range</Typography>
              <Slider
                value={yRange}
                onChange={(_, v) => setYRange(v)}
                min={0} max={5} step={0.05}
                valueLabelDisplay="auto"
                color="secondary"
                size="small"
              />
            </Box>

            {/* On-the-fly histogram */}
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Histogram — {xMetric} (selected)
            </Typography>
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={histData} margin={{ top: 0, right: 5, bottom: 0, left: -20 }}>
                <XAxis dataKey="bin" tick={{ fontSize: 9, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Bar dataKey="count" fill={METRIC_COLORS[xMetric]} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Grid>
        </Grid>

        {/* Pass to next layer button */}
        {isLast && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => onUpdate(filteredData)}
              color="success"
            >
              Propagate {filteredData.length} molecules to next gate →
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default function ProfileDefinition() {
  const { userRole, showNotification } = useApp();
  const [gates, setGates] = useState([{ id: 1, data: allData }]);
  const [saveDialog, setSaveDialog] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [activeStep, setActiveStep] = useState(0);

  const addGate = () => {
    setGates(prev => [...prev, { id: prev.length + 1, data: prev[prev.length - 1].data.slice(0, 150) }]);
  };

  const removeGate = (idx) => {
    if (gates.length === 1) return;
    setGates(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!profileName.trim()) return;
    showNotification(`Profile "${profileName}" saved as draft`);
    setSaveDialog(false);
    setProfileName('');
  };

  const handleApprove = () => {
    showNotification('Profile approved for global visibility', 'success');
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Profile Definition</Typography>
          <Typography variant="body2" color="text.secondary">
            Define enrichment gates and gating workflow
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={() => setSaveDialog(true)}
          >
            Save Draft
          </Button>
          {userRole === 'expert' && (
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleIcon />}
              onClick={handleApprove}
            >
              Approve Profile
            </Button>
          )}
        </Box>
      </Box>

      {/* Info Alert */}
      <Alert severity="info" sx={{ mb: 2 }} icon={<InfoIcon />}>
        Use the scatter plots and sliders to define selection gates. Each gate propagates its output as the input for the next layer.
      </Alert>

      {/* Total Stats Bar */}
      <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 4, alignItems: 'center' }}>
        <Box>
          <Typography variant="caption" color="text.secondary">Total Input</Typography>
          <Typography variant="h6">{allData.length.toLocaleString()}</Typography>
        </Box>
        <Divider orientation="vertical" flexItem />
        <Box>
          <Typography variant="caption" color="text.secondary">Active Gates</Typography>
          <Typography variant="h6">{gates.length}</Typography>
        </Box>
        <Divider orientation="vertical" flexItem />
        <Box>
          <Typography variant="caption" color="text.secondary">Final Output (est.)</Typography>
          <Typography variant="h6" color="success.main">{gates[gates.length - 1].data.length}</Typography>
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="caption" color="text.secondary">Selection Efficiency</Typography>
          <LinearProgress
            variant="determinate"
            value={(gates[gates.length - 1].data.length / allData.length) * 100}
            sx={{ mt: 0.5, height: 8, borderRadius: 4 }}
            color="success"
          />
          <Typography variant="caption" color="text.secondary">
            {((gates[gates.length - 1].data.length / allData.length) * 100).toFixed(1)}%
          </Typography>
        </Box>
      </Paper>

      {/* Existing Profiles */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>Existing Profiles</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {profiles.map(p => (
            <Chip
              key={p.id}
              label={`${p.name} (${p.molecules} mol)`}
              color={p.status === 'approved' ? 'success' : 'warning'}
              variant="outlined"
              onClick={() => {}}
            />
          ))}
        </Box>
      </Box>

      {/* Gate Layers */}
      {gates.map((gate, idx) => (
        <Box key={gate.id} sx={{ position: 'relative' }}>
          {gates.length > 1 && (
            <Tooltip title="Remove gate">
              <IconButton
                size="small"
                onClick={() => removeGate(idx)}
                sx={{ position: 'absolute', top: 12, right: 8, zIndex: 1 }}
                color="error"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <GateLayer
            layer={gate}
            index={idx}
            data={gate.data}
            onUpdate={(filtered) => {
              if (idx === gates.length - 1) {
                setGates(prev => {
                  const next = [...prev];
                  if (next.length > idx + 1) next[idx + 1].data = filtered;
                  return next;
                });
              }
            }}
            isLast={idx === gates.length - 1}
          />
          {idx < gates.length - 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: -0.5 }}>
              <Typography variant="caption" color="primary.main">↓ Gate Output → Layer Input ↓</Typography>
            </Box>
          )}
        </Box>
      ))}

      {/* Add Gate */}
      <Button
        variant="dashed"
        startIcon={<AddIcon />}
        onClick={addGate}
        sx={{
          width: '100%', py: 1.5, border: '1px dashed',
          borderColor: 'divider', borderRadius: 2,
          '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(0,180,216,0.04)' },
        }}
      >
        Add Gate Layer
      </Button>

      {/* Save Dialog */}
      <Dialog open={saveDialog} onClose={() => setSaveDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Save Profile</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth autoFocus
            label="Profile Name"
            value={profileName}
            onChange={e => setProfileName(e.target.value)}
            sx={{ mt: 1 }}
            helperText="Profile will be saved as draft. Expert users can approve it for global visibility."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!profileName.trim()}>
            Save Draft
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

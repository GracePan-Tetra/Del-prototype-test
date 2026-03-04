import React, { useState, useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Slider, Switch, FormControlLabel,
  Chip, Tooltip, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Paper, Divider, ToggleButtonGroup, ToggleButton, Alert,
  Button,
} from '@mui/material';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, ResponsiveContainer, Area, Cell,
  AreaChart,
} from 'recharts';
import InfoIcon from '@mui/icons-material/Info';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import FilterListIcon from '@mui/icons-material/FilterList';
import { libraries } from '../data/mockData';

// Generate violin-like data (kernel density approximation via histogram)
function generateViolinData(values, bins = 20) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = (max - min) / bins;
  return Array.from({ length: bins }, (_, i) => {
    const from = min + i * step;
    const to = from + step;
    const count = values.filter(v => v >= from && v < to).length;
    return {
      value: parseFloat((from + step / 2).toFixed(2)),
      density: count,
      densityNeg: -count,
    };
  });
}

function ViolinPlot({ library, metric, dimmed }) {
  const data = generateViolinData(library.enrichment);
  const color = dimmed ? '#334155' : '#00b4d8';

  return (
    <Box sx={{ opacity: dimmed ? 0.4 : 1, transition: 'opacity 0.2s' }}>
      <Typography variant="caption" sx={{ color: dimmed ? 'text.disabled' : 'text.secondary', display: 'block', mb: 0.3, textAlign: 'center' }}>
        {library.name}
      </Typography>
      <ResponsiveContainer width="100%" height={140}>
        <ComposedChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
          <CartesianGrid strokeDasharray="2 2" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="value" tick={{ fontSize: 8, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 8, fill: '#64748b' }} />
          <ReTooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', fontSize: 11 }}
            content={({ payload, label }) => {
              if (!payload?.length) return null;
              return (
                <Paper sx={{ p: 1 }}>
                  <Typography variant="caption" display="block" color="primary">Value: {label}</Typography>
                  <Typography variant="caption" display="block">Count: {payload[0]?.value}</Typography>
                  <Typography variant="caption" display="block" color="text.secondary">
                    Min: {library.min} | Max: {library.max} | Mean: {library.mean}
                  </Typography>
                </Paper>
              );
            }}
          />
          <Area
            type="monotone" dataKey="density"
            fill={color} stroke={color}
            fillOpacity={0.35} strokeWidth={1.5}
          />
          <Area
            type="monotone" dataKey="densityNeg"
            fill={color} stroke={color}
            fillOpacity={0.35} strokeWidth={1.5}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 0.5 }}>
        {[['Min', library.min], ['Mean', library.mean], ['Max', library.max]].map(([k, v]) => (
          <Tooltip key={k} title={`${k}: ${v}`}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.disabled" sx={{ fontSize: 9 }}>{k}</Typography>
              <Typography variant="caption" display="block" sx={{ fontSize: 10, color: dimmed ? 'text.disabled' : 'text.primary', fontWeight: 600 }}>{v}</Typography>
            </Box>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}

export default function LibraryReview() {
  const [metric, setMetric] = useState('enrichment');
  const [minCompounds, setMinCompounds] = useState(50000);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [showAll, setShowAll] = useState(true);
  const [selectedLibs, setSelectedLibs] = useState(
    libraries.filter(l => l.selected).map(l => l.id)
  );

  const toggleLib = (id) => {
    setSelectedLibs(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const visibleLibs = useMemo(() => {
    let filtered = libraries;
    if (showSelectedOnly) filtered = filtered.filter(l => selectedLibs.includes(l.id));
    return filtered;
  }, [showSelectedOnly, selectedLibs]);

  const meetsFilter = (lib) => lib.compounds >= minCompounds;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h4">Library Review</Typography>
          <Typography variant="body2" color="text.secondary">
            Explore metric distributions across DEL libraries
          </Typography>
        </Box>
        <Chip
          icon={<CheckBoxIcon />}
          label={`${selectedLibs.length} / ${libraries.length} selected`}
          color="primary"
          variant="outlined"
        />
      </Box>

      <Grid container spacing={2}>
        {/* Controls Panel */}
        <Grid item xs={12} md={3}>
          <Card sx={{ position: 'sticky', top: 80 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <FilterListIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1">Filters</Typography>
              </Box>

              {/* Metric Toggle */}
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Display Metric
              </Typography>
              <ToggleButtonGroup
                value={metric}
                exclusive
                onChange={(_, v) => v && setMetric(v)}
                size="small"
                sx={{ mb: 2, flexWrap: 'wrap', gap: 0.5 }}
              >
                <ToggleButton value="enrichment">Enrichment</ToggleButton>
                <ToggleButton value="enrv">ENRV</ToggleButton>
                <ToggleButton value="ct">CT</ToggleButton>
              </ToggleButtonGroup>

              <Divider sx={{ my: 2 }} />

              {/* Min Compounds */}
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Min Compounds per Library
              </Typography>
              <Typography variant="body2" fontWeight={600} gutterBottom>
                {minCompounds.toLocaleString()}
              </Typography>
              <Slider
                value={minCompounds}
                onChange={(_, v) => setMinCompounds(v)}
                min={0} max={350000} step={5000}
                valueLabelDisplay="auto"
                valueLabelFormat={v => `${(v / 1000).toFixed(0)}k`}
                size="small"
                sx={{ mb: 2 }}
              />

              <Divider sx={{ my: 2 }} />

              {/* Toggles */}
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={showSelectedOnly}
                    onChange={e => setShowSelectedOnly(e.target.checked)}
                  />
                }
                label={<Typography variant="body2">Selected Only</Typography>}
              />
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={showAll}
                    onChange={e => setShowAll(e.target.checked)}
                    defaultChecked
                  />
                }
                label={<Typography variant="body2">Show All (dim unmet)</Typography>}
              />

              <Divider sx={{ my: 2 }} />

              {/* Library List */}
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Library Selection
              </Typography>
              {libraries.map(lib => (
                <Box
                  key={lib.id}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, cursor: 'pointer' }}
                  onClick={() => toggleLib(lib.id)}
                >
                  <IconButton size="small" sx={{ p: 0 }} disableRipple>
                    {selectedLibs.includes(lib.id)
                      ? <CheckBoxIcon fontSize="small" color="primary" />
                      : <CheckBoxOutlineBlankIcon fontSize="small" />
                    }
                  </IconButton>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="caption" fontWeight={500}>{lib.name}</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {(lib.compounds / 1000).toFixed(0)}k compounds
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Violin Plots Grid */}
        <Grid item xs={12} md={9}>
          <Grid container spacing={1.5}>
            {visibleLibs.map(lib => {
              const passes = meetsFilter(lib);
              const isSelected = selectedLibs.includes(lib.id);
              const dimmed = (!passes && showAll) || (!isSelected && !showSelectedOnly);

              if (!showAll && !passes) return null;

              return (
                <Grid item xs={12} sm={6} md={4} key={lib.id}>
                  <Card
                    sx={{
                      border: '1px solid',
                      borderColor: isSelected && passes ? 'primary.dark' : 'divider',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                    onClick={() => toggleLib(lib.id)}
                  >
                    <CardContent sx={{ pb: '12px !important' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Chip
                          label={lib.id}
                          size="small"
                          color={isSelected ? 'primary' : 'default'}
                          sx={{ fontSize: 10, height: 20 }}
                        />
                        {!passes && (
                          <Tooltip title={`Below ${minCompounds.toLocaleString()} compound threshold`}>
                            <Chip label="Below threshold" size="small" color="warning" sx={{ fontSize: 9, height: 18 }} />
                          </Tooltip>
                        )}
                      </Box>
                      <ViolinPlot library={lib} metric={metric} dimmed={dimmed} />
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Grid>

        {/* Summary Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Library Statistics Summary</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Library</TableCell>
                    <TableCell>Compounds</TableCell>
                    <TableCell>Selected</TableCell>
                    <TableCell>Meets Filter</TableCell>
                    <TableCell align="right">Min</TableCell>
                    <TableCell align="right">Mean</TableCell>
                    <TableCell align="right">Max</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {libraries.map(lib => (
                    <TableRow key={lib.id} hover sx={{ opacity: meetsFilter(lib) ? 1 : 0.5 }}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>{lib.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{lib.id}</Typography>
                      </TableCell>
                      <TableCell>{lib.compounds.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={selectedLibs.includes(lib.id) ? 'Yes' : 'No'}
                          size="small"
                          color={selectedLibs.includes(lib.id) ? 'primary' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={meetsFilter(lib) ? 'Pass' : 'Fail'}
                          size="small"
                          color={meetsFilter(lib) ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell align="right">{lib.min}</TableCell>
                      <TableCell align="right">{lib.mean}</TableCell>
                      <TableCell align="right">{lib.max}</TableCell>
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

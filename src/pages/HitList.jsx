import React, { useState, useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, IconButton,
  Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel,
  Divider, Paper, Alert, ToggleButtonGroup, ToggleButton, Accordion,
  AccordionSummary, AccordionDetails,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import GroupWorkIcon from '@mui/icons-material/GroupWork';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { hitList } from '../data/mockData';
import { useApp } from '../context/AppContext';

const FAMILIES = ['Family A', 'Family B', 'Family C', 'Ungrouped'];
const FAMILY_COLORS = { 'Family A': '#00b4d8', 'Family B': '#7c3aed', 'Family C': '#10b981', 'Ungrouped': '#64748b' };

function MoleculeCard({ mol }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        border: '1px solid',
        borderColor: mol.pains === 'Alert' ? 'warning.dark' : 'divider',
        bgcolor: mol.pains === 'Alert' ? 'rgba(245,158,11,0.04)' : 'transparent',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" fontWeight={600} color="primary">{mol.supplierProductId}</Typography>
        <Chip
          label={mol.pains}
          size="small"
          color={mol.pains === 'Alert' ? 'warning' : 'success'}
          icon={mol.pains === 'Alert' ? <WarningIcon /> : <CheckCircleIcon />}
          sx={{ fontSize: 9, height: 18 }}
        />
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: 9, display: 'block', mb: 0.5 }}>
        {mol.smiles}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {[['MW', mol.mw], ['logP', mol.logP], ['QED', mol.qed], ['Enr.', mol.enrichment]].map(([k, v]) => (
          <Box key={k} sx={{ textAlign: 'center', minWidth: 40 }}>
            <Typography variant="caption" color="text.disabled" sx={{ fontSize: 9 }}>{k}</Typography>
            <Typography variant="caption" display="block" fontWeight={600} sx={{ fontSize: 10 }}>{v}</Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export default function HitList() {
  const { showNotification } = useApp();
  const [visibleFamilies, setVisibleFamilies] = useState(new Set(FAMILIES));
  const [groupDialog, setGroupDialog] = useState(false);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [exportFormat, setExportFormat] = useState('csv');
  const [viewMode, setViewMode] = useState('grid');
  const [hits, setHits] = useState(hitList);

  const toggleFamily = (family) => {
    setVisibleFamilies(prev => {
      const next = new Set(prev);
      next.has(family) ? next.delete(family) : next.add(family);
      return next;
    });
  };

  const visibleHits = useMemo(() =>
    hits.filter(h => visibleFamilies.has(h.family)),
    [hits, visibleFamilies]
  );

  const handleExport = () => {
    const rows = selectedRows.length > 0
      ? hits.filter(h => selectedRows.includes(h.id))
      : visibleHits;

    const headers = ['ID', 'SMILES', 'Supplier Product ID', 'Compound Type', 'Salt ID', 'Multiplicity', 'MW', 'logP', 'QED', 'PAINS', 'Enrichment', 'Library', 'Family'];
    const csvContent = [
      headers.join(','),
      ...rows.map(r => [r.id, r.smiles, r.supplierProductId, r.compoundType, r.saltId, r.multiplicity, r.mw, r.logP, r.qed, r.pains, r.enrichment, r.library, r.family].join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: exportFormat === 'csv' ? 'text/csv' : 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DEL_hits.${exportFormat}`;
    a.click();
    showNotification(`Exported ${rows.length} compounds as ${exportFormat.toUpperCase()}`, 'success');
  };

  const handleGroupSelected = () => {
    if (!newFamilyName.trim() || selectedRows.length === 0) return;
    setHits(prev => prev.map(h => selectedRows.includes(h.id) ? { ...h, family: newFamilyName } : h));
    showNotification(`Grouped ${selectedRows.length} molecules into "${newFamilyName}"`);
    setGroupDialog(false);
    setNewFamilyName('');
  };

  const columns = [
    { field: 'supplierProductId', headerName: 'Supplier ID', width: 130, renderCell: ({ value }) => (
      <Typography variant="caption" color="primary" fontWeight={600}>{value}</Typography>
    )},
    { field: 'smiles', headerName: 'SMILES', flex: 1, renderCell: ({ value }) => (
      <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: 10 }}>{value}</Typography>
    )},
    { field: 'compoundType', headerName: 'Type', width: 120 },
    { field: 'mw', headerName: 'MW', width: 80, type: 'number' },
    { field: 'logP', headerName: 'logP', width: 75, type: 'number' },
    { field: 'qed', headerName: 'QED', width: 75, type: 'number' },
    { field: 'enrichment', headerName: 'Enrichment', width: 100, type: 'number', renderCell: ({ value }) => (
      <Chip label={value} size="small" color={value > 5 ? 'success' : value > 3 ? 'primary' : 'default'} sx={{ fontSize: 10 }} />
    )},
    { field: 'pains', headerName: 'PAINS', width: 90, renderCell: ({ value }) => (
      <Chip
        label={value} size="small"
        color={value === 'Alert' ? 'warning' : 'success'}
        icon={value === 'Alert' ? <WarningIcon sx={{ fontSize: '12px !important' }} /> : <CheckCircleIcon sx={{ fontSize: '12px !important' }} />}
        sx={{ fontSize: 10 }}
      />
    )},
    { field: 'library', headerName: 'Library', width: 90 },
    { field: 'family', headerName: 'SAR Family', width: 110, renderCell: ({ value }) => (
      <Chip label={value} size="small" sx={{ bgcolor: `${FAMILY_COLORS[value]}22`, color: FAMILY_COLORS[value], fontSize: 10 }} />
    )},
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h4">Hit List & Export</Typography>
          <Typography variant="body2" color="text.secondary">
            {hits.length} compounds · {selectedRows.length > 0 ? `${selectedRows.length} selected` : 'none selected'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <ToggleButtonGroup value={exportFormat} exclusive onChange={(_, v) => v && setExportFormat(v)} size="small">
            <ToggleButton value="csv">CSV</ToggleButton>
            <ToggleButton value="xlsx">Excel</ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="contained"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
          >
            Export {selectedRows.length > 0 ? `(${selectedRows.length})` : 'All'}
          </Button>
        </Box>
      </Box>

      {/* Takeda Harmonization Info */}
      <Alert severity="info" sx={{ mb: 2 }}>
        Export includes: Structure (SMILES), Supplier Product ID, Compound Type, Salt ID, Multiplicity, QED (MW, logP) and PAINS flags — Takeda compound registration format.
      </Alert>

      <Grid container spacing={2}>
        {/* Family Controls */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <GroupWorkIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1">SAR Families</Typography>
              </Box>

              {FAMILIES.map(family => {
                const count = hits.filter(h => h.family === family).length;
                const visible = visibleFamilies.has(family);
                return (
                  <Box
                    key={family}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, p: 1, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid', borderColor: 'divider' }}
                  >
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: FAMILY_COLORS[family], flexShrink: 0 }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="caption" fontWeight={600}>{family}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">{count} compounds</Typography>
                    </Box>
                    <Tooltip title={visible ? 'Hide' : 'Show'}>
                      <IconButton size="small" onClick={() => toggleFamily(family)}>
                        {visible ? <VisibilityIcon fontSize="small" color="primary" /> : <VisibilityOffIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              })}

              <Divider sx={{ my: 2 }} />

              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<GroupWorkIcon />}
                onClick={() => setGroupDialog(true)}
                disabled={selectedRows.length === 0}
              >
                Group Selected ({selectedRows.length})
              </Button>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">Summary</Typography>
                {[['Total Hits', hits.length], ['PAINS Alerts', hits.filter(h => h.pains === 'Alert').length], ['Families', FAMILIES.length - 1], ['Avg QED', (hits.reduce((s, h) => s + h.qed, 0) / hits.length).toFixed(3)]].map(([k, v]) => (
                  <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">{k}</Typography>
                    <Typography variant="caption" fontWeight={600}>{v}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Data Grid */}
        <Grid item xs={12} md={9}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Compound Table
                  <Chip label={`${visibleHits.length} visible`} size="small" sx={{ ml: 1 }} />
                </Typography>
                <ToggleButtonGroup value={viewMode} exclusive onChange={(_, v) => v && setViewMode(v)} size="small">
                  <ToggleButton value="grid">Table</ToggleButton>
                  <ToggleButton value="cards">Cards</ToggleButton>
                </ToggleButtonGroup>
              </Box>

              {viewMode === 'grid' ? (
                <Box sx={{ height: 500 }}>
                  <DataGrid
                    rows={visibleHits}
                    columns={columns}
                    checkboxSelection
                    disableRowSelectionOnClick
                    onRowSelectionModelChange={setSelectedRows}
                    rowSelectionModel={selectedRows}
                    pageSizeOptions={[10, 25, 50]}
                    initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
                    sx={{
                      border: 'none',
                      '& .MuiDataGrid-cell': { borderColor: 'divider', fontSize: 12 },
                      '& .MuiDataGrid-columnHeader': { bgcolor: 'rgba(255,255,255,0.03)', fontSize: 12, fontWeight: 600 },
                    }}
                  />
                </Box>
              ) : (
                <Box>
                  {FAMILIES.map(family => {
                    const familyHits = visibleHits.filter(h => h.family === family);
                    if (!familyHits.length) return null;
                    return (
                      <Accordion key={family} defaultExpanded>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: FAMILY_COLORS[family] }} />
                            <Typography variant="subtitle2">{family}</Typography>
                            <Chip label={familyHits.length} size="small" />
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Grid container spacing={1}>
                            {familyHits.map(mol => (
                              <Grid item xs={12} sm={6} md={4} key={mol.id}>
                                <MoleculeCard mol={mol} />
                              </Grid>
                            ))}
                          </Grid>
                        </AccordionDetails>
                      </Accordion>
                    );
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Group Dialog */}
      <Dialog open={groupDialog} onClose={() => setGroupDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create SAR Family</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth autoFocus
            label="Family Name"
            value={newFamilyName}
            onChange={e => setNewFamilyName(e.target.value)}
            sx={{ mt: 1 }}
            helperText={`Will assign ${selectedRows.length} selected compound(s) to this family`}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGroupDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleGroupSelected} disabled={!newFamilyName.trim()}>
            Create Family
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

import React, { useState, useMemo } from 'react';
import {
  Box, Card, CardContent, Typography, Tabs, Tab, Button, Chip,
  Select, MenuItem, FormControl, InputLabel, TextField, Slider,
  Paper, Divider, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Tooltip, Alert, Grid, ToggleButtonGroup, ToggleButton,
  LinearProgress, Badge,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ScienceIcon from '@mui/icons-material/Science';
import FunctionsIcon from '@mui/icons-material/Functions';
import TuneIcon from '@mui/icons-material/Tune';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { generateScatterData, hitList } from '../data/mockData';
import { useApp } from '../context/AppContext';

// ─── Mock data ────────────────────────────────────────────────────────────────
const rawData = generateScatterData(500);

const SCREEN_TABS = ['Primary Screen', 'HIT Confirm', 'Dose Response'];

const STAGE_COLORS = {
  0: { main: '#00b4d8', bg: 'rgba(0,180,216,0.08)', border: 'rgba(0,180,216,0.3)' },
  1: { main: '#7c3aed', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.3)' },
  2: { main: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.3)' },
};

// ─── Mini scatter plot ────────────────────────────────────────────────────────
function MiniScatter({ data, xKey, yKey, color }) {
  return (
    <ResponsiveContainer width="100%" height={110}>
      <ScatterChart margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
        <CartesianGrid strokeDasharray="2 2" stroke="rgba(255,255,255,0.04)" />
        <XAxis type="number" dataKey={xKey} tick={{ fontSize: 8, fill: '#64748b' }} domain={[0, 10]} />
        <YAxis type="number" dataKey={yKey} tick={{ fontSize: 8, fill: '#64748b' }} domain={[0, 5]} />
        <ReTooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', fontSize: 10 }}
          cursor={{ strokeDasharray: '3 3' }}
        />
        <Scatter data={data} fill={color} opacity={0.65} r={2.5} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

// ─── Results Table ────────────────────────────────────────────────────────────
function ResultTable({ data, stageIdx, onTabSelect, tableTabs, activeTableTab }) {
  const color = STAGE_COLORS[stageIdx].main;
  const displayData = data.slice(0, 8);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Table tab buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        {tableTabs.map(tab => (
          <Button
            key={tab}
            size="small"
            variant={activeTableTab === tab ? 'contained' : 'outlined'}
            onClick={() => onTabSelect(tab)}
            sx={{
              fontSize: 11, py: 0.3, px: 1.5, minWidth: 'unset',
              ...(activeTableTab === tab && { bgcolor: color, '&:hover': { bgcolor: color } }),
            }}
          >
            {tab}
          </Button>
        ))}
        <Button size="small" startIcon={<AddIcon />} sx={{ fontSize: 11, py: 0.3, px: 1, minWidth: 'unset' }}>
          Add +
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          size="small"
          variant="contained"
          startIcon={<FileDownloadIcon />}
          sx={{ bgcolor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.15)', fontSize: 11, py: 0.3 }}
        >
          Export
        </Button>
      </Box>

      {/* Data rows */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {['ID', 'Enrichment', 'ENRV', 'CT', 'Library', 'Status'].map(h => (
                <TableCell key={h} sx={{ bgcolor: 'rgba(255,255,255,0.03)', fontSize: 10, py: 0.5, px: 1 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {displayData.map((row, i) => (
              <TableRow key={i} hover sx={{ '& td': { py: 0.4, px: 1, fontSize: 11 } }}>
                <TableCell sx={{ color: color, fontWeight: 600 }}>{String(i + 1).padStart(4, '0')}</TableCell>
                <TableCell>{row.enrichment}</TableCell>
                <TableCell>{row.enrv}</TableCell>
                <TableCell>{row.ct}</TableCell>
                <TableCell>{row.library}</TableCell>
                <TableCell>
                  <Chip
                    label={row.enrichment > 5 ? 'Hit' : row.enrichment > 3 ? 'Candidate' : 'Screen'}
                    size="small"
                    color={row.enrichment > 5 ? 'success' : row.enrichment > 3 ? 'primary' : 'default'}
                    sx={{ fontSize: 9, height: 18 }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.length > 8 && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 0.5 }}>
            +{data.length - 8} more rows
          </Typography>
        )}
      </Box>
    </Box>
  );
}

// ─── Stage 1: Primary Screen ──────────────────────────────────────────────────
function Stage1Panel({ data, onOutput }) {
  const [hibitThreshold, setHibitThreshold] = useState(3.0);
  const [enrichCutoff, setEnrichCutoff] = useState(2.5);
  const [countMin, setCountMin] = useState(5);
  const [inputSource, setInputSource] = useState('use_case_data');
  const [activeTable, setActiveTable] = useState('Table 1');

  const filtered = useMemo(() =>
    data.filter(d => d.enrichment >= enrichCutoff && d.count >= countMin),
    [data, enrichCutoff, countMin]
  );

  React.useEffect(() => { onOutput(filtered); }, [filtered]);

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      {/* Left: Filters */}
      <Box sx={{ width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom fontWeight={600}>
            Select input data
          </Typography>
          <FormControl size="small" fullWidth>
            <Select value={inputSource} onChange={e => setInputSource(e.target.value)}>
              <MenuItem value="use_case_data">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <ScienceIcon sx={{ fontSize: 14 }} />
                  Use Case Data
                </Box>
              </MenuItem>
              <MenuItem value="raw_screen">Raw Screen Data</MenuItem>
              <MenuItem value="import">Import...</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider />

        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom fontWeight={600}>
            Filtering Tools
          </Typography>

          <Paper variant="outlined" sx={{ p: 1.2, mb: 1 }}>
            <Typography variant="caption" display="block" gutterBottom>Set HIBIT Threshold</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                size="small"
                type="number"
                value={hibitThreshold}
                onChange={e => setHibitThreshold(parseFloat(e.target.value))}
                sx={{ width: 80, '& input': { py: 0.5, fontSize: 12 } }}
              />
            </Box>
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.2, mb: 1 }}>
            <Typography variant="caption" display="block" gutterBottom>
              Enrichment Cutoff: <strong>{enrichCutoff}</strong>
            </Typography>
            <Slider
              size="small" value={enrichCutoff}
              onChange={(_, v) => setEnrichCutoff(v)}
              min={0} max={10} step={0.1}
              sx={{ color: '#00b4d8' }}
            />
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.2 }}>
            <Typography variant="caption" display="block" gutterBottom>
              Min Count: <strong>{countMin}</strong>
            </Typography>
            <Slider
              size="small" value={countMin}
              onChange={(_, v) => setCountMin(v)}
              min={1} max={50}
              sx={{ color: '#00b4d8' }}
            />
          </Paper>
        </Box>

        <Divider />

        {/* Mini visualization */}
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Enrichment vs ENRV
          </Typography>
          <MiniScatter data={data.slice(0, 100)} xKey="enrichment" yKey="enrv" color="#00b4d8" />
        </Box>

        <Box sx={{ p: 1, bgcolor: 'rgba(0,180,216,0.08)', borderRadius: 1, border: '1px solid rgba(0,180,216,0.2)' }}>
          <Typography variant="caption" color="primary" display="block" fontWeight={600}>
            {filtered.length.toLocaleString()} / {data.length.toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">compounds pass filter</Typography>
          <LinearProgress
            variant="determinate"
            value={(filtered.length / data.length) * 100}
            sx={{ mt: 0.5, height: 3, borderRadius: 2 }}
          />
        </Box>
      </Box>

      {/* Right: Results table */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <ResultTable
          data={filtered}
          stageIdx={0}
          tableTabs={['Table 1', 'Table 2']}
          activeTableTab={activeTable}
          onTabSelect={setActiveTable}
        />
      </Box>
    </Box>
  );
}

// ─── Stage 2: HIT Confirm ─────────────────────────────────────────────────────
function Stage2Panel({ data }) {
  const [inputSource, setInputSource] = useState('Table 1');
  const [weights, setWeights] = useState({ enrichment: 55, enrv: 35, ct: 10 });
  const [activeTable, setActiveTable] = useState('Table A');
  const [showOtherTool, setShowOtherTool] = useState(false);

  const scored = useMemo(() =>
    data.map(d => ({
      ...d,
      score: (d.enrichment * weights.enrichment + d.enrv * weights.enrv + d.ct * weights.ct) / 100,
    })).sort((a, b) => b.score - a.score),
    [data, weights]
  );

  const metricData = [
    { label: 'Predicted Enrichment', key: 'enrichment', pct: weights.enrichment, color: '#00b4d8' },
    { label: 'ENRV', key: 'enrv', pct: weights.enrv, color: '#7c3aed' },
    { label: 'CT', key: 'ct', pct: weights.ct, color: '#10b981' },
  ];

  const totalWeight = weights.enrichment + weights.enrv + weights.ct;

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      {/* Left: Filters */}
      <Box sx={{ width: 210, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom fontWeight={600}>
            Select Input data
          </Typography>
          <FormControl size="small" fullWidth>
            <Select value={inputSource} onChange={e => setInputSource(e.target.value)}>
              <MenuItem value="Table 1" sx={{ color: '#7c3aed', fontWeight: 600 }}>Table 1</MenuItem>
              <MenuItem value="Table A">Table A</MenuItem>
              <MenuItem value="Table B">Table B</MenuItem>
              <MenuItem value="Import">Import</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider />

        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom fontWeight={600}>
            Filtering Tools
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Weighted Metrics
            {totalWeight !== 100 && (
              <Chip label={`${totalWeight}%`} size="small" color="warning" sx={{ ml: 0.5, fontSize: 9, height: 16 }} />
            )}
          </Typography>

          {metricData.map(({ label, key, pct, color }) => (
            <Paper variant="outlined" key={key} sx={{ p: 1, mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Chip
                  label={`${pct}%`}
                  size="small"
                  sx={{ bgcolor: `${color}22`, color, fontWeight: 700, fontSize: 11, height: 22, minWidth: 44 }}
                />
                <Typography variant="caption" sx={{ fontSize: 11 }}>{label}</Typography>
              </Box>
              <Slider
                size="small"
                value={pct}
                onChange={(_, v) => setWeights(prev => ({ ...prev, [key]: v }))}
                min={0} max={100}
                sx={{ color, mt: 0.3 }}
              />
            </Paper>
          ))}
        </Box>

        <Paper
          variant="outlined"
          onClick={() => setShowOtherTool(p => !p)}
          sx={{ p: 1, cursor: 'pointer', '&:hover': { borderColor: 'secondary.main' } }}
        >
          <Typography variant="caption" fontWeight={600}>Other Tool module</Typography>
          {showOtherTool && (
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              PAINS filter, substructure search, etc.
            </Typography>
          )}
        </Paper>

        <Box sx={{ p: 1, bgcolor: 'rgba(124,58,237,0.08)', borderRadius: 1, border: '1px solid rgba(124,58,237,0.2)' }}>
          <Typography variant="caption" color="secondary" display="block" fontWeight={600}>
            {scored.length.toLocaleString()} confirmed hits
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Avg score: {scored.length ? (scored.reduce((s, d) => s + d.score, 0) / scored.length).toFixed(2) : 0}
          </Typography>
        </Box>
      </Box>

      {/* Right */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <ResultTable
          data={scored}
          stageIdx={1}
          tableTabs={['Table A', 'Table B']}
          activeTableTab={activeTable}
          onTabSelect={setActiveTable}
        />
      </Box>
    </Box>
  );
}

// ─── Stage 3: Dose Response ───────────────────────────────────────────────────
function Stage3Panel({ data }) {
  const [inputSource, setInputSource] = useState('Table A');
  const [activeTable, setActiveTable] = useState('Table X');
  const [toolExpanded, setToolExpanded] = useState(false);

  const final = useMemo(() =>
    data.slice(0, Math.floor(data.length * 0.6)),
    [data]
  );

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      {/* Left */}
      <Box sx={{ width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom fontWeight={600}>
            Select Input Data
          </Typography>
          <FormControl size="small" fullWidth>
            <Select value={inputSource} onChange={e => setInputSource(e.target.value)}>
              <MenuItem value="Table A" sx={{ color: '#10b981', fontWeight: 600 }}>Table A</MenuItem>
              <MenuItem value="Table B" sx={{ color: '#10b981', fontWeight: 600 }}>Table B</MenuItem>
              <MenuItem value="Import">Import</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider />

        <Paper
          variant="outlined"
          onClick={() => setToolExpanded(p => !p)}
          sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'success.main' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TuneIcon fontSize="small" color="success" />
            <Typography variant="caption" fontWeight={600}>Tool module 3</Typography>
          </Box>
          {toolExpanded && (
            <Box sx={{ mt: 1.5 }}>
              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Dose-response curve fitting
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                IC50 calculation, Hill coefficient, curve quality flags
              </Typography>
            </Box>
          )}
        </Paper>

        <Box sx={{ p: 1, bgcolor: 'rgba(16,185,129,0.08)', borderRadius: 1, border: '1px solid rgba(16,185,129,0.2)' }}>
          <Typography variant="caption" color="success.main" display="block" fontWeight={600}>
            {final.length} final compounds
          </Typography>
          <Typography variant="caption" color="text.secondary">Ready for export</Typography>
        </Box>
      </Box>

      {/* Right */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <ResultTable
          data={final}
          stageIdx={2}
          tableTabs={['Table X', 'Table Y']}
          activeTableTab={activeTable}
          onTabSelect={setActiveTable}
        />
      </Box>
    </Box>
  );
}

// ─── Pipeline Stage Card ──────────────────────────────────────────────────────
function PipelineStage({ title, stageIdx, screenTab, onScreenTabChange, children }) {
  const colors = STAGE_COLORS[stageIdx];

  return (
    <Card
      sx={{
        flex: 1,
        minWidth: 0,
        border: '2px solid',
        borderColor: colors.border,
        bgcolor: colors.bg,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Stage label */}
      <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 0.5, textTransform: 'uppercase', fontSize: 10 }}>
          {title}
        </Typography>
      </Box>

      {/* Screen tabs */}
      <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 1 }}>
        <Tabs
          value={screenTab}
          onChange={(_, v) => onScreenTabChange(v)}
          sx={{
            minHeight: 36,
            '& .MuiTab-root': { minHeight: 36, py: 0, fontSize: 12, textTransform: 'none', minWidth: 'unset', px: 1.5 },
            '& .MuiTabs-indicator': { bgcolor: colors.main },
          }}
        >
          {SCREEN_TABS.map(t => (
            <Tab key={t} label={t} value={t} />
          ))}
        </Tabs>
      </Box>

      {/* Content */}
      <CardContent sx={{ flex: 1, overflow: 'hidden', p: '12px !important' }}>
        {children}
      </CardContent>
    </Card>
  );
}

// ─── Connector Arrow ──────────────────────────────────────────────────────────
function StageArrow({ from, to }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', px: 0.5, flexShrink: 0, mt: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ width: 20, height: 1, bgcolor: 'text.disabled' }} />
        <ArrowForwardIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
      </Box>
    </Box>
  );
}

// ─── Main Pipeline View ───────────────────────────────────────────────────────
export default function PipelineView() {
  const { selectedProject, showNotification } = useApp();
  const [screenTabs, setScreenTabs] = useState({ 0: 'Primary Screen', 1: 'HIT Confirm', 2: 'Dose Response' });
  const [stage1Output, setStage1Output] = useState(rawData.slice(0, 200));

  const stage2Input = stage1Output;
  const stage3Input = stage1Output.slice(0, Math.floor(stage1Output.length * 0.7));

  const handleFinalExport = () => {
    showNotification('Data exported for downstream Takeda pipeline task', 'success');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: 'calc(100vh - 120px)', minHeight: 600 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <Box>
          <Typography variant="h4">DEL Hit Finder Pipeline</Typography>
          <Typography variant="body2" color="text.secondary">
            {selectedProject.name} — end-to-end analysis workflow
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip label={`${rawData.length.toLocaleString()} input compounds`} variant="outlined" />
          <Chip label={`${stage3Input.length} final hits`} color="success" />
        </Box>
      </Box>

      {/* Pipeline flow row */}
      <Box sx={{ display: 'flex', gap: 0, alignItems: 'stretch', flex: 1, overflow: 'hidden' }}>

        {/* IN node */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Paper
            sx={{
              bgcolor: '#00b4d8', color: '#fff', p: 1.5, borderRadius: 2,
              textAlign: 'center', width: 80, cursor: 'default',
            }}
          >
            <Typography variant="caption" fontWeight={700} display="block">IN</Typography>
            <Typography variant="caption" sx={{ fontSize: 9 }}>Start with</Typography>
            <Typography variant="caption" fontWeight={700} display="block" sx={{ fontSize: 9 }}>Use Case Data</Typography>
          </Paper>
          <StageArrow />
        </Box>

        {/* Stage 1 */}
        <PipelineStage
          title="Key Stage 1"
          stageIdx={0}
          screenTab={screenTabs[0]}
          onScreenTabChange={v => setScreenTabs(p => ({ ...p, 0: v }))}
        >
          <Stage1Panel data={rawData} onOutput={setStage1Output} />
        </PipelineStage>

        <StageArrow from="Stage 1" to="Stage 2" />

        {/* Stage 2 */}
        <PipelineStage
          title="Key Stage 2"
          stageIdx={1}
          screenTab={screenTabs[1]}
          onScreenTabChange={v => setScreenTabs(p => ({ ...p, 1: v }))}
        >
          <Stage2Panel data={stage2Input} />
        </PipelineStage>

        <StageArrow from="Stage 2" to="Stage 3" />

        {/* Stage 3 */}
        <PipelineStage
          title="Key Stage 3"
          stageIdx={2}
          screenTab={screenTabs[2]}
          onScreenTabChange={v => setScreenTabs(p => ({ ...p, 2: v }))}
        >
          <Stage3Panel data={stage3Input} />
        </PipelineStage>

        {/* OUT node */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <StageArrow />
          <Paper
            onClick={handleFinalExport}
            sx={{
              bgcolor: '#00b4d8', color: '#fff', p: 1.5, borderRadius: 2,
              textAlign: 'center', width: 80, cursor: 'pointer',
              '&:hover': { bgcolor: '#0096b5' }, transition: 'all 0.2s',
            }}
          >
            <Typography variant="caption" fontWeight={700} display="block">OUT</Typography>
            <Typography variant="caption" sx={{ fontSize: 9 }}>Data Exported</Typography>
            <Typography variant="caption" fontWeight={700} display="block" sx={{ fontSize: 9 }}>downstream task</Typography>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

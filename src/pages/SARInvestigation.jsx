import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Html } from '@react-three/drei';
import {
  Box, Grid, Card, CardContent, Typography, Chip, Paper,
  ToggleButtonGroup, ToggleButton, Slider, Divider, Alert,
  IconButton, Tooltip, Select, MenuItem, FormControl, InputLabel,
  Switch, FormControlLabel,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import InfoIcon from '@mui/icons-material/Info';
import { generate3DData, buildingBlocks } from '../data/mockData';
import * as THREE from 'three';

const cubeData = generate3DData();

function lerp(a, b, t) { return a + (b - a) * t; }

function getEnrichmentColor(value, min = 0.5, max = 8.5) {
  const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
  // Blue -> Cyan -> Green -> Yellow -> Red
  const r = t < 0.5 ? lerp(0, 1, t * 2) : 1;
  const g = t < 0.5 ? lerp(0, 1, t * 2) : lerp(1, 0, (t - 0.5) * 2);
  const b = t < 0.5 ? 1 : lerp(1, 0, (t - 0.5) * 2);
  return new THREE.Color(r, g, b);
}

function DataSphere({ point, colorBy, sizeBy, onHover, isHovered }) {
  const meshRef = useRef();
  const color = colorBy === 'enrichment'
    ? getEnrichmentColor(point.enrichment)
    : getEnrichmentColor(point.count / 50);
  const size = sizeBy === 'count'
    ? 0.05 + (point.count / 50) * 0.12
    : 0.05 + (point.enrichment / 8.5) * 0.12;

  useFrame(() => {
    if (meshRef.current && isHovered) {
      meshRef.current.rotation.y += 0.02;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[point.x * 1.2, point.y * 1.2, point.z * 1.2]}
      onPointerEnter={() => onHover(point)}
      onPointerLeave={() => onHover(null)}
    >
      <sphereGeometry args={[size, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={isHovered ? 0.5 : 0.1}
        metalness={0.2}
        roughness={0.4}
        transparent
        opacity={isHovered ? 1 : 0.85}
      />
    </mesh>
  );
}

function AxisLabel({ position, text }) {
  return (
    <Html position={position} center>
      <Box
        sx={{
          bgcolor: 'rgba(17,24,39,0.85)',
          border: '1px solid rgba(0,180,216,0.3)',
          borderRadius: 1,
          px: 0.8, py: 0.3,
          pointerEvents: 'none',
        }}
      >
        <Typography variant="caption" sx={{ color: '#00b4d8', fontSize: 10, whiteSpace: 'nowrap' }}>
          {text}
        </Typography>
      </Box>
    </Html>
  );
}

function GridLines() {
  const size = 6;
  const divisions = 4;
  return (
    <group>
      <gridHelper args={[size, divisions, '#1e3a4a', '#0f2030']} position={[2.4, 0, 2.4]} rotation={[0, 0, 0]} />
      <gridHelper args={[size, divisions, '#1e3a4a', '#0f2030']} position={[2.4, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

function CubeScene({ colorBy, sizeBy }) {
  const [hovered, setHovered] = useState(null);
  const bbas = buildingBlocks.BBA;
  const bbbs = buildingBlocks.BBB;
  const bbcs = buildingBlocks.BBC;

  const metricBarData = hovered ? [
    { name: 'Enrichment', value: hovered.enrichment, fill: '#00b4d8' },
    { name: 'Count', value: hovered.count / 10, fill: '#7c3aed' },
  ] : [];

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-5, -5, 5]} intensity={0.4} color="#7c3aed" />

      <GridLines />

      {/* Axis labels BBA */}
      {bbas.map((name, i) => (
        <AxisLabel key={`bba-${i}`} position={[i * 1.2, -0.5, -0.5]} text={name.split(' ')[0]} />
      ))}
      {/* Axis labels BBB */}
      {bbbs.map((name, i) => (
        <AxisLabel key={`bbb-${i}`} position={[-0.5, i * 1.2, -0.5]} text={name.split(' ')[0]} />
      ))}
      {/* Axis labels BBC */}
      {bbcs.map((name, i) => (
        <AxisLabel key={`bbc-${i}`} position={[-0.5, -0.5, i * 1.2]} text={name.split(' ')[0]} />
      ))}

      {/* Data spheres */}
      {cubeData.map((point, i) => (
        <DataSphere
          key={i}
          point={point}
          colorBy={colorBy}
          sizeBy={sizeBy}
          onHover={setHovered}
          isHovered={hovered?.x === point.x && hovered?.y === point.y && hovered?.z === point.z}
        />
      ))}

      {/* Hover tooltip in 3D */}
      {hovered && (
        <Html position={[hovered.x * 1.2 + 0.4, hovered.y * 1.2 + 0.4, hovered.z * 1.2]}>
          <Paper
            sx={{
              p: 1.5, minWidth: 200, bgcolor: 'background.paper',
              border: '1px solid', borderColor: 'primary.dark',
            }}
          >
            <Typography variant="caption" color="primary" fontWeight={700} display="block">
              Building Block Combination
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">BBA: {hovered.bba}</Typography>
            <Typography variant="caption" display="block" color="text.secondary">BBB: {hovered.bbb}</Typography>
            <Typography variant="caption" display="block" color="text.secondary">BBC: {hovered.bbc}</Typography>
            <Divider sx={{ my: 0.5 }} />
            <Typography variant="caption" display="block">
              Enrichment: <strong style={{ color: '#00b4d8' }}>{hovered.enrichment}</strong>
            </Typography>
            <Typography variant="caption" display="block">
              Count: <strong style={{ color: '#7c3aed' }}>{hovered.count}</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              SMILES: {hovered.smiles}
            </Typography>
            {/* Mini bar chart */}
            <Box sx={{ mt: 1, height: 60 }}>
              <ResponsiveContainer width="100%" height={60}>
                <BarChart data={metricBarData} margin={{ top: 0, right: 0, bottom: 0, left: -25 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 8 }} />
                  <YAxis tick={{ fontSize: 8 }} />
                  <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                    {metricBarData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Html>
      )}

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        maxDistance={20}
        minDistance={3}
      />
    </>
  );
}

function ColorLegend({ colorBy }) {
  const steps = 8;
  const labels = colorBy === 'enrichment'
    ? Array.from({ length: steps }, (_, i) => (0.5 + i).toFixed(1))
    : Array.from({ length: steps }, (_, i) => ((i / steps) * 50).toFixed(0));

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" gutterBottom display="block">
        Color Scale — {colorBy === 'enrichment' ? 'Predicted Enrichment' : 'Count'}
      </Typography>
      <Box sx={{ display: 'flex', height: 12, borderRadius: 1, overflow: 'hidden', mb: 0.5 }}>
        {Array.from({ length: 100 }, (_, i) => {
          const t = i / 100;
          const r = t < 0.5 ? Math.floor(lerp(0, 255, t * 2)) : 255;
          const g = t < 0.5 ? Math.floor(lerp(0, 255, t * 2)) : Math.floor(lerp(255, 0, (t - 0.5) * 2));
          const b = t < 0.5 ? 255 : Math.floor(lerp(255, 0, (t - 0.5) * 2));
          return (
            <Box key={i} sx={{ flex: 1, bgcolor: `rgb(${r},${g},${b})` }} />
          );
        })}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="caption" sx={{ fontSize: 9 }}>Low</Typography>
        <Typography variant="caption" sx={{ fontSize: 9 }}>High</Typography>
      </Box>
    </Box>
  );
}

export default function SARInvestigation() {
  const [colorBy, setColorBy] = useState('enrichment');
  const [sizeBy, setSizeBy] = useState('count');
  const [showAxes, setShowAxes] = useState(true);
  const [enrichmentFilter, setEnrichmentFilter] = useState([0.5, 8.5]);
  const canvasRef = useRef();

  const filteredData = useMemo(() =>
    cubeData.filter(d => d.enrichment >= enrichmentFilter[0] && d.enrichment <= enrichmentFilter[1]),
    [enrichmentFilter]
  );

  const statsBarData = [
    { name: 'BBA', count: buildingBlocks.BBA.length },
    { name: 'BBB', count: buildingBlocks.BBB.length },
    { name: 'BBC', count: buildingBlocks.BBC.length },
    { name: 'Combos', count: cubeData.length },
  ];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">SAR Investigation</Typography>
        <Typography variant="body2" color="text.secondary">
          3D cube visualization — axes represent Building Blocks BBA, BBB, BBC
        </Typography>
      </Box>

      <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 2 }}>
        Rotate with left-click drag · Pan with right-click drag · Zoom with scroll wheel · Hover spheres for details
      </Alert>

      <Grid container spacing={2}>
        {/* Controls */}
        <Grid item xs={12} md={3}>
          <Card sx={{ position: 'sticky', top: 80 }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>Visualization Settings</Typography>

              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>Color Encoding</Typography>
              <ToggleButtonGroup
                value={colorBy} exclusive
                onChange={(_, v) => v && setColorBy(v)}
                size="small" fullWidth sx={{ mb: 2 }}
              >
                <ToggleButton value="enrichment" sx={{ flex: 1, fontSize: 11 }}>Enrichment</ToggleButton>
                <ToggleButton value="count" sx={{ flex: 1, fontSize: 11 }}>Count</ToggleButton>
              </ToggleButtonGroup>

              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>Size Encoding</Typography>
              <ToggleButtonGroup
                value={sizeBy} exclusive
                onChange={(_, v) => v && setSizeBy(v)}
                size="small" fullWidth sx={{ mb: 2 }}
              >
                <ToggleButton value="count" sx={{ flex: 1, fontSize: 11 }}>Count</ToggleButton>
                <ToggleButton value="enrichment" sx={{ flex: 1, fontSize: 11 }}>Enrichment</ToggleButton>
              </ToggleButtonGroup>

              <Divider sx={{ my: 2 }} />

              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Enrichment Filter: {enrichmentFilter[0]} – {enrichmentFilter[1]}
              </Typography>
              <Slider
                value={enrichmentFilter}
                onChange={(_, v) => setEnrichmentFilter(v)}
                min={0.5} max={8.5} step={0.1}
                valueLabelDisplay="auto"
                size="small"
                sx={{ mb: 2 }}
              />

              <Divider sx={{ my: 2 }} />

              <ColorLegend colorBy={colorBy} />

              <Divider sx={{ my: 2 }} />

              {/* Building Block Stats */}
              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Building Block Axes
              </Typography>
              {Object.entries(buildingBlocks).map(([axis, bbs]) => (
                <Box key={axis} sx={{ mb: 1 }}>
                  <Typography variant="caption" color="primary" fontWeight={600}>{axis}</Typography>
                  {bbs.map(bb => (
                    <Typography key={bb} variant="caption" display="block" color="text.secondary" sx={{ fontSize: 10, pl: 1 }}>
                      • {bb}
                    </Typography>
                  ))}
                </Box>
              ))}

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="primary">{filteredData.length}</Typography>
                  <Typography variant="caption" color="text.secondary">Visible</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{cubeData.length}</Typography>
                  <Typography variant="caption" color="text.secondary">Total</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 3D Canvas */}
        <Grid item xs={12} md={9}>
          <Card sx={{ height: 580 }}>
            <CardContent sx={{ height: '100%', pb: '8px !important', p: 1 }}>
              <Box sx={{ position: 'relative', height: '100%' }}>
                {/* Axis Labels */}
                <Box sx={{ position: 'absolute', top: 8, left: 8, zIndex: 10, display: 'flex', gap: 1 }}>
                  {[
                    { label: 'X: BBA', color: '#ef4444' },
                    { label: 'Y: BBB', color: '#10b981' },
                    { label: 'Z: BBC', color: '#00b4d8' },
                  ].map(({ label, color }) => (
                    <Chip key={label} label={label} size="small" sx={{ bgcolor: `${color}22`, color, borderColor: color, border: '1px solid' }} />
                  ))}
                </Box>

                <Canvas
                  camera={{ position: [8, 6, 8], fov: 50 }}
                  style={{ borderRadius: 8, background: 'linear-gradient(135deg, #050913 0%, #0a1628 100%)' }}
                >
                  <CubeScene colorBy={colorBy} sizeBy={sizeBy} />
                </Canvas>
              </Box>
            </CardContent>
          </Card>

          {/* Mountain Plot — Di-synthon view */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Mountain Plot — BBA Di-synthon Enrichment</Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                2D building block axes with enrichment as the 3rd dimension
              </Typography>
              <Grid container spacing={1.5}>
                {buildingBlocks.BBA.map((bba, bbIdx) => {
                  const subset = cubeData.filter(d => d.x === bbIdx);
                  const byBBB = buildingBlocks.BBB.map((bbb, j) => ({
                    name: bbb.split(' ')[0],
                    enrichment: parseFloat((
                      subset.filter(d => d.y === j).reduce((s, d) => s + d.enrichment, 0) /
                      Math.max(1, subset.filter(d => d.y === j).length)
                    ).toFixed(2)),
                  }));
                  return (
                    <Grid item xs={12} sm={6} key={bba}>
                      <Paper variant="outlined" sx={{ p: 1 }}>
                        <Typography variant="caption" color="primary" display="block" gutterBottom fontWeight={600}>
                          {bba}
                        </Typography>
                        <ResponsiveContainer width="100%" height={80}>
                          <BarChart data={byBBB} margin={{ top: 0, right: 5, bottom: 0, left: -25 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#64748b' }} />
                            <YAxis tick={{ fontSize: 8, fill: '#64748b' }} />
                            <ReTooltip contentStyle={{ backgroundColor: '#1e293b', fontSize: 11 }} />
                            <Bar dataKey="enrichment" fill="#00b4d8" radius={[2, 2, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

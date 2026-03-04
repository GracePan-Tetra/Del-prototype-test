// Mock data for DEL Hit Finder Application

export const projects = [
  { id: 'P001', name: 'Project Alpha - Kinase Panel', totalScreened: 1250000, reportedBinders: 3420, status: 'active' },
  { id: 'P002', name: 'Project Beta - GPCR Series', totalScreened: 890000, reportedBinders: 1870, status: 'active' },
  { id: 'P003', name: 'Project Gamma - Protease Inhibition', totalScreened: 2100000, reportedBinders: 5640, status: 'completed' },
  { id: 'P004', name: 'Project Delta - Epigenetics', totalScreened: 670000, reportedBinders: 980, status: 'active' },
];

export const campaigns = {
  P001: ['Campaign A - Screen 1', 'Campaign B - Screen 2', 'Campaign C - Confirmation'],
  P002: ['Campaign X - Primary', 'Campaign Y - Secondary'],
  P003: ['Campaign M - Full Panel', 'Campaign N - Focused'],
  P004: ['Campaign Q - Pilot'],
};

export const generateScatterData = (n = 300) => {
  const data = [];
  for (let i = 0; i < n; i++) {
    data.push({
      id: i,
      enrichment: parseFloat((Math.random() * 10).toFixed(2)),
      enrv: parseFloat((Math.random() * 5).toFixed(2)),
      ct: parseFloat((Math.random() * 8).toFixed(2)),
      count: Math.floor(Math.random() * 100) + 1,
      library: `LIB-${String(Math.floor(Math.random() * 8) + 1).padStart(3, '0')}`,
      smiles: 'CC(C)c1ccc(cc1)C(=O)N',
      selected: false,
    });
  }
  return data;
};

export const libraries = [
  { id: 'LIB-001', name: 'Library Alpha', compounds: 145000, selected: true, enrichment: [1.2, 2.3, 3.4, 2.1, 4.5, 3.2, 2.8, 5.1, 1.9, 3.7], min: 0.8, max: 6.2, mean: 2.9 },
  { id: 'LIB-002', name: 'Library Beta', compounds: 98000, selected: true, enrichment: [0.5, 1.2, 2.1, 1.8, 3.2, 2.5, 1.1, 2.9, 0.9, 2.3], min: 0.2, max: 4.1, mean: 1.9 },
  { id: 'LIB-003', name: 'Library Gamma', compounds: 230000, selected: false, enrichment: [2.1, 3.5, 4.2, 5.1, 3.8, 4.9, 3.2, 5.8, 2.7, 4.4], min: 1.5, max: 7.2, mean: 3.9 },
  { id: 'LIB-004', name: 'Library Delta', compounds: 67000, selected: true, enrichment: [0.8, 1.5, 1.9, 2.4, 1.2, 2.8, 1.6, 3.1, 0.6, 2.2], min: 0.3, max: 3.8, mean: 1.8 },
  { id: 'LIB-005', name: 'Library Epsilon', compounds: 175000, selected: false, enrichment: [3.2, 4.1, 5.3, 6.2, 4.8, 5.9, 4.1, 7.0, 3.5, 5.5], min: 2.8, max: 8.5, mean: 5.0 },
  { id: 'LIB-006', name: 'Library Zeta', compounds: 42000, selected: true, enrichment: [1.1, 1.8, 2.6, 2.2, 3.4, 2.9, 1.5, 3.7, 1.3, 2.8], min: 0.7, max: 4.5, mean: 2.3 },
  { id: 'LIB-007', name: 'Library Eta', compounds: 310000, selected: false, enrichment: [0.3, 0.8, 1.2, 0.9, 1.5, 1.1, 0.6, 1.8, 0.4, 1.3], min: 0.1, max: 2.5, mean: 1.0 },
  { id: 'LIB-008', name: 'Library Theta', compounds: 88000, selected: true, enrichment: [2.5, 3.8, 4.6, 5.2, 3.9, 5.8, 3.1, 6.3, 2.8, 4.9], min: 2.1, max: 7.8, mean: 4.3 },
];

export const buildingBlocks = {
  BBA: ['BB-A1 (Amine)', 'BB-A2 (Acid)', 'BB-A3 (Alkyl)', 'BB-A4 (Aromatic)', 'BB-A5 (Heteroaromatic)'],
  BBB: ['BB-B1 (Core-1)', 'BB-B2 (Core-2)', 'BB-B3 (Scaffold)', 'BB-B4 (Linker)', 'BB-B5 (Anchor)'],
  BBC: ['BB-C1 (Cap-1)', 'BB-C2 (Cap-2)', 'BB-C3 (Terminal)', 'BB-C4 (Modifier)', 'BB-C5 (Warhead)'],
};

export const generate3DData = () => {
  const data = [];
  const bbas = buildingBlocks.BBA;
  const bbbs = buildingBlocks.BBB;
  const bbcs = buildingBlocks.BBC;
  bbas.forEach((bba, i) => {
    bbbs.forEach((bbb, j) => {
      bbcs.forEach((bbc, k) => {
        if (Math.random() > 0.3) {
          data.push({
            x: i, y: j, z: k,
            bba, bbb, bbc,
            enrichment: parseFloat((Math.random() * 8 + 0.5).toFixed(2)),
            count: Math.floor(Math.random() * 50) + 1,
            smiles: 'CC(C)c1ccc(cc1)C(=O)N',
          });
        }
      });
    });
  });
  return data;
};

export const hitList = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  smiles: i % 3 === 0 ? 'CC(C)c1ccc(cc1)C(=O)N' : i % 3 === 1 ? 'c1ccc(cc1)NC(=O)c2ccccc2' : 'O=C(c1ccccc1)Nc1ccc(cc1)F',
  supplierProductId: `TK-${String(100000 + i).padStart(6, '0')}`,
  compoundType: i % 2 === 0 ? 'Small Molecule' : 'Fragment',
  saltId: `SALT-${i % 5 + 1}`,
  multiplicity: Math.floor(Math.random() * 3) + 1,
  mw: parseFloat((200 + Math.random() * 300).toFixed(1)),
  logP: parseFloat((-1 + Math.random() * 6).toFixed(2)),
  qed: parseFloat((0.3 + Math.random() * 0.65).toFixed(3)),
  pains: Math.random() > 0.8 ? 'Alert' : 'Clean',
  enrichment: parseFloat((Math.random() * 8 + 0.5).toFixed(2)),
  library: `LIB-00${(i % 8) + 1}`,
  family: i < 15 ? 'Family A' : i < 30 ? 'Family B' : i < 42 ? 'Family C' : 'Ungrouped',
  selected: true,
}));

export const profiles = [
  { id: 1, name: 'High Enrichment Profile', status: 'approved', gateCount: 2, molecules: 324, createdBy: 'Dr. Smith', date: '2025-11-15' },
  { id: 2, name: 'Conservative Filter', status: 'draft', gateCount: 1, molecules: 892, createdBy: 'Dr. Jones', date: '2025-11-20' },
  { id: 3, name: 'Kinase Focused', status: 'approved', gateCount: 3, molecules: 156, createdBy: 'Dr. Lee', date: '2025-12-01' },
];

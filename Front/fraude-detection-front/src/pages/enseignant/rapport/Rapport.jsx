import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  TextField,
  InputAdornment,
  LinearProgress,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import {
  SearchOutlined,
  DownloadOutlined,
  PictureAsPdfOutlined,
  VisibilityOutlined,
  WarningAmberOutlined,
  CheckCircleOutlined,
  CalendarTodayOutlined,
  CloseOutlined,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import { toast } from 'react-toastify';

const risqueConfig = {
  'Élevé': { color: '#EF4444', bg: '#FEF2F2', icon: <WarningAmberOutlined sx={{ fontSize: 14 }} /> },
  'Modéré': { color: '#F59E0B', bg: '#FFFBEB', icon: <WarningAmberOutlined sx={{ fontSize: 14 }} /> },
  'Faible': { color: '#10B981', bg: '#ECFDF5', icon: <CheckCircleOutlined sx={{ fontSize: 14 }} /> },
};

export default function Rapport() {
  const [search, setSearch] = useState('');
  const [filterRisque, setFilterRisque] = useState('Tous');
  const [rapports, setRapports] = useState([]);
  const [selectedRapport, setSelectedRapport] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('my_rapports') || '[]');
    setRapports(saved);
  }, []);

  const filtered = rapports.filter((r) => {
    const matchSearch =
      (r.module || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.titre || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.date || '').toLowerCase().includes(search.toLowerCase());
    const matchRisque = filterRisque === 'Tous' || r.risque === filterRisque;
    return matchSearch && matchRisque;
  });

  const handleDownloadPDF = (rapport) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Rapport de Similarite - ExamGuard AI', 10, 20);
    doc.setFontSize(11);
    doc.text(`Module: ${rapport.module}`, 10, 35);
    doc.text(`Titre: ${rapport.titre || ''}`, 10, 43);
    doc.text(`Date: ${rapport.date}`, 10, 51);
    doc.text(`Copies analysees: ${rapport.copies}`, 10, 59);
    doc.text(`Cas signales: ${rapport.flagged}`, 10, 67);
    doc.text(`Similarite maximale: ${rapport.maxSim}%`, 10, 75);
    doc.text(`Niveau de risque: ${rapport.risque}`, 10, 83);

    if (rapport.resultats && rapport.resultats.length > 0) {
      let y = 100;
      doc.setFontSize(13);
      doc.text('Detail des paires', 10, y);
      y += 10;
      doc.setFontSize(10);
      rapport.resultats.forEach((r) => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(`${r.etudiantA} vs ${r.etudiantB} : ${r.similarityScore}% - ${r.niveauRisque || ''}`, 10, y);
        y += 7;
        if (r.verdict) {
          const lines = doc.splitTextToSize(`Verdict: ${r.verdict}`, 180);
          lines.forEach((line) => {
            if (y > 270) { doc.addPage(); y = 20; }
            doc.text(line, 15, y);
            y += 6;
          });
        }
        y += 4;
      });
    }

    doc.save(`Rapport_${(rapport.module || 'examen').replace(/\s+/g, '_')}.pdf`);
    toast.success('Rapport PDF telecharge !');
  };

  const totalCopies = rapports.reduce((s, r) => s + (r.copies || 0), 0);
  const totalFlagged = rapports.reduce((s, r) => s + (r.flagged || 0), 0);
  const avgSim = rapports.length > 0 ? Math.round(rapports.reduce((s, r) => s + (r.maxSim || 0), 0) / rapports.length) : 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>Rapports</Typography>
          <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
            Historique complet de vos analyses de similarite
          </Typography>
        </Box>
        <Button
          variant="contained" disableElevation
          startIcon={<DownloadOutlined />}
          sx={{ borderRadius: 2, fontWeight: 600, backgroundColor: '#111827', px: 2.5, '&:hover': { backgroundColor: '#1F2937' } }}
          onClick={() => {
            if (rapports.length === 0) { toast.info('Aucun rapport a exporter.'); return; }
            const doc = new jsPDF();
            doc.setFontSize(16);
            doc.text('Export Global - ExamGuard AI', 10, 15);
            doc.setFontSize(10);
            doc.text(`Total copies: ${totalCopies} | Cas signales: ${totalFlagged} | Similarite max moy: ${avgSim}%`, 10, 25);
            let y = 35;
            rapports.forEach((r) => {
              if (y > 270) { doc.addPage(); y = 20; }
              doc.text(`${r.module} - ${r.date} | ${r.copies} copies | Sim max: ${r.maxSim}% | Risque: ${r.risque}`, 10, y);
              y += 8;
            });
            doc.save('Export_Global_ExamGuard.pdf');
            toast.success('Export global termine !');
          }}
        >
          Exporter tout (PDF)
        </Button>
      </Box>

      {/* Summary KPIs */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Total copies analysees', value: totalCopies, color: '#4F46E5', bg: '#EEF2FF' },
          { label: 'Cas signales (total)', value: totalFlagged, color: '#EF4444', bg: '#FEF2F2' },
          { label: 'Similarite max. moyenne', value: `${avgSim}%`, color: '#F59E0B', bg: '#FFFBEB' },
          { label: 'Examens rapportes', value: rapports.length, color: '#10B981', bg: '#ECFDF5' },
        ].map((kpi) => (
          <Grid item xs={6} md={3} key={kpi.label}>
            <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF', fontWeight: 500, mb: 0.5 }}>{kpi.label}</Typography>
                <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Rechercher un rapport..."
            variant="outlined" size="small"
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E5E7EB' }, '&.Mui-focused fieldset': { borderColor: '#6366F1' } } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchOutlined sx={{ color: '#9CA3AF', fontSize: 20 }} /></InputAdornment> }}
          />
          <Select
            size="small" value={filterRisque}
            onChange={(e) => setFilterRisque(e.target.value)}
            sx={{ minWidth: 160, borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } }}
          >
            <MenuItem value="Tous">Tous les niveaux</MenuItem>
            <MenuItem value="Eleve">Risque eleve</MenuItem>
            <MenuItem value="Modere">Risque modere</MenuItem>
            <MenuItem value="Faible">Risque faible</MenuItem>
          </Select>
        </CardContent>
      </Card>

      {/* Report table */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#FAFAFA' }}>
                {['Module', 'Titre', 'Copies', 'Cas signales', 'Sim. max', 'Risque', 'Date', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '1px solid #F3F4F6' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, index) => {
                const rc = risqueConfig[r.risque] || risqueConfig['Faible'];
                return (
                  <tr
                    key={r.id || index}
                    style={{ borderBottom: '1px solid #F9FAFB', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', color: '#111827' }}>{r.module}</Typography>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Typography sx={{ fontSize: '0.85rem', color: '#6B7280' }}>{r.titre || '-'}</Typography>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '0.875rem', color: '#374151', fontWeight: 600 }}>{r.copies}</Typography>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: r.flagged > 0 ? '#EF4444' : '#10B981' }}>
                        {r.flagged}
                      </Typography>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate" value={r.maxSim}
                          sx={{ width: 50, height: 6, borderRadius: 3, backgroundColor: '#F3F4F6', '& .MuiLinearProgress-bar': { borderRadius: 3, backgroundColor: r.maxSim >= 80 ? '#EF4444' : r.maxSim >= 50 ? '#F59E0B' : '#10B981' } }}
                        />
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#374151' }}>{r.maxSim}%</Typography>
                      </Box>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Chip
                        icon={rc.icon}
                        label={r.risque}
                        size="small"
                        sx={{ backgroundColor: rc.bg, color: rc.color, fontWeight: 600, fontSize: '0.72rem', '& .MuiChip-icon': { color: rc.color } }}
                      />
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarTodayOutlined sx={{ fontSize: 14, color: '#9CA3AF' }} />
                        <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF' }}>{r.date}</Typography>
                      </Box>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Voir le rapport">
                          <IconButton size="small" onClick={() => setSelectedRapport(r)} sx={{ color: '#6B7280', '&:hover': { color: '#6366F1', backgroundColor: '#EEF2FF' } }}>
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Telecharger PDF">
                          <IconButton
                            size="small"
                            sx={{ color: '#6B7280', '&:hover': { color: '#10B981', backgroundColor: '#ECFDF5' } }}
                            onClick={() => handleDownloadPDF(r)}
                          >
                            <PictureAsPdfOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Box>
        {filtered.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography sx={{ color: '#9CA3AF', fontSize: '0.9rem' }}>Aucun rapport trouve. Soumettez un examen pour lancer une analyse.</Typography>
          </Box>
        )}
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedRapport} onClose={() => setSelectedRapport(null)} maxWidth="md" fullWidth>
        {selectedRapport && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{selectedRapport.module}</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>{selectedRapport.titre} - {selectedRapport.date}</Typography>
              </Box>
              <IconButton onClick={() => setSelectedRapport(null)}><CloseOutlined /></IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={4}>
                  <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Copies analysees</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{selectedRapport.copies}</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Cas signales</Typography>
                  <Typography sx={{ fontWeight: 700, color: selectedRapport.flagged > 0 ? '#EF4444' : '#10B981' }}>{selectedRapport.flagged}</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Similarite max</Typography>
                  <Typography sx={{ fontWeight: 700, color: '#F59E0B' }}>{selectedRapport.maxSim}%</Typography>
                </Grid>
              </Grid>

              {selectedRapport.resultats && selectedRapport.resultats.length > 0 ? (
                selectedRapport.resultats.map((res, i) => (
                  <Card key={i} variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                          {res.etudiantA} vs {res.etudiantB}
                        </Typography>
                        <Chip
                          label={`${res.similarityScore}% - ${res.niveauRisque || ''}`}
                          size="small"
                          color={res.similarityScore >= 70 ? 'error' : res.similarityScore >= 50 ? 'warning' : 'success'}
                          sx={{ fontSize: '0.72rem', fontWeight: 600 }}
                        />
                      </Box>
                      {res.verdict && (
                        <Typography sx={{ fontSize: '0.82rem', color: '#374151', mb: 1 }}>{res.verdict}</Typography>
                      )}
                      {res.fraudIndicators && res.fraudIndicators.length > 0 && (
                        <Box sx={{ mb: 1 }}>
                          <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: '#EF4444', mb: 0.5 }}>Indicateurs de fraude :</Typography>
                          {res.fraudIndicators.map((ind, j) => (
                            <Typography key={j} sx={{ fontSize: '0.78rem', color: '#6B7280', pl: 1 }}>- {ind}</Typography>
                          ))}
                        </Box>
                      )}
                      {res.uniqueDifferences && res.uniqueDifferences.length > 0 && (
                        <Box>
                          <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: '#10B981', mb: 0.5 }}>Differences :</Typography>
                          {res.uniqueDifferences.map((diff, j) => (
                            <Typography key={j} sx={{ fontSize: '0.78rem', color: '#6B7280', pl: 1 }}>- {diff}</Typography>
                          ))}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Typography sx={{ color: '#9CA3AF', textAlign: 'center', py: 3 }}>Aucun detail disponible.</Typography>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => handleDownloadPDF(selectedRapport)} startIcon={<PictureAsPdfOutlined />} sx={{ fontWeight: 600 }}>
                Telecharger PDF
              </Button>
              <Button onClick={() => setSelectedRapport(null)}>Fermer</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}

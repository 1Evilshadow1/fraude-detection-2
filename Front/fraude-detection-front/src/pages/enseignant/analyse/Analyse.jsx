import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  LinearProgress,
  Button,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  SearchOutlined,
  VisibilityOutlined,
  WarningAmberOutlined,
  CheckCircleOutlined,
  HourglassTopOutlined,
  CompareArrowsOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const mockAnalyses = [
  {
    id: 1,
    module: 'Algorithmique et Structures de données',
    niveau: 'L2',
    groupe: 'Groupe A',
    copies: 42,
    analyzed: 42,
    flagged: 6,
    maxSim: 94,
    status: 'Terminé',
    date: '29 Avr 2026',
    details: [
      { etudiant1: 'Étudiant #12', etudiant2: 'Étudiant #31', similarite: 94, statut: 'Fraude probable' },
      { etudiant1: 'Étudiant #07', etudiant2: 'Étudiant #19', similarite: 87, statut: 'Fraude probable' },
      { etudiant1: 'Étudiant #03', etudiant2: 'Étudiant #28', similarite: 76, statut: 'Suspect' },
      { etudiant1: 'Étudiant #15', etudiant2: 'Étudiant #22', similarite: 68, statut: 'Suspect' },
    ],
  },
  {
    id: 2,
    module: 'Bases de données',
    niveau: 'L3',
    groupe: 'Groupe B',
    copies: 38,
    analyzed: 38,
    flagged: 2,
    maxSim: 72,
    status: 'Terminé',
    date: '27 Avr 2026',
    details: [
      { etudiant1: 'Étudiant #05', etudiant2: 'Étudiant #17', similarite: 72, statut: 'Suspect' },
      { etudiant1: 'Étudiant #09', etudiant2: 'Étudiant #33', similarite: 65, statut: 'Suspect' },
    ],
  },
  {
    id: 3,
    module: 'Réseaux informatiques',
    niveau: 'M1',
    groupe: 'Tous les groupes',
    copies: 55,
    analyzed: 32,
    flagged: 0,
    maxSim: 0,
    status: 'En cours',
    date: '30 Avr 2026',
    details: [],
  },
];

const statusConfig = {
  'Terminé': { color: '#10B981', bg: '#ECFDF5', icon: <CheckCircleOutlined sx={{ fontSize: 14 }} /> },
  'En cours': { color: '#F59E0B', bg: '#FFFBEB', icon: <HourglassTopOutlined sx={{ fontSize: 14 }} /> },
};

function SimilarityBadge({ value }) {
  const color = value >= 80 ? '#EF4444' : value >= 50 ? '#F59E0B' : '#10B981';
  const bg = value >= 80 ? '#FEF2F2' : value >= 50 ? '#FFFBEB' : '#ECFDF5';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{
          width: 60,
          height: 6,
          borderRadius: 3,
          backgroundColor: '#F3F4F6',
          '& .MuiLinearProgress-bar': { borderRadius: 3, backgroundColor: color },
        }}
      />
      <Chip
        label={`${value}%`}
        size="small"
        sx={{ backgroundColor: bg, color, fontWeight: 700, fontSize: '0.72rem', height: 22 }}
      />
    </Box>
  );
}

export default function Analyse() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [comparing, setComparing] = useState(null);
  const [localAnalyses, setLocalAnalyses] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('my_rapports') || '[]');
    setLocalAnalyses(saved);
  }, []);

  const allAnalyses = [...localAnalyses, ...mockAnalyses];

  const handleGenerateReport = () => {
    toast.info("Génération du rapport en cours...");
    setTimeout(() => {
      toast.success("Rapport d'analyse généré avec succès !");
    }, 1500);
  };

  const filtered = allAnalyses.filter(
    (a) =>
      a.module.toLowerCase().includes(search.toLowerCase()) ||
      a.groupe.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
          Analyses en cours & terminées
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
          Suivez l'état des analyses de similarité de vos examens
        </Typography>
      </Box>

      {/* Search */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth placeholder="Rechercher par module ou groupe..."
            variant="outlined" size="small"
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchOutlined sx={{ color: '#9CA3AF', fontSize: 20 }} /></InputAdornment>,
              sx: { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E5E7EB' }, '&.Mui-focused fieldset': { borderColor: '#6366F1' } },
            }}
          />
        </CardContent>
      </Card>

      {/* Analysis cards */}
      <Grid container spacing={3}>
        {filtered.map((a) => {
          const sc = statusConfig[a.status];
          const progress = Math.round((a.analyzed / a.copies) * 100);
          return (
            <Grid item xs={12} key={a.id}>
              <Card
                elevation={0}
                sx={{
                  border: '1px solid #F3F4F6',
                  borderRadius: 3,
                  transition: 'box-shadow 0.2s',
                  '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.06)' },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Grid container alignItems="center" spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827', mb: 0.5 }}>
                        {a.module}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={a.niveau} size="small" sx={{ backgroundColor: '#EEF2FF', color: '#4F46E5', fontWeight: 600, fontSize: '0.72rem' }} />
                        <Chip label={a.groupe} size="small" sx={{ backgroundColor: '#F3F4F6', color: '#6B7280', fontSize: '0.72rem' }} />
                        <Chip label={a.date} size="small" sx={{ backgroundColor: '#F3F4F6', color: '#6B7280', fontSize: '0.72rem' }} />
                      </Box>
                    </Grid>

                    <Grid item xs={6} md={2} sx={{ textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '0.72rem', color: '#9CA3AF', mb: 0.5 }}>COPIES</Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: '#111827' }}>{a.copies}</Typography>
                    </Grid>

                    <Grid item xs={6} md={2} sx={{ textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '0.72rem', color: '#9CA3AF', mb: 0.5 }}>CAS SIGNALÉS</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                        {a.flagged > 0 && <WarningAmberOutlined sx={{ fontSize: 16, color: '#EF4444' }} />}
                        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: a.flagged > 0 ? '#EF4444' : '#10B981' }}>
                          {a.flagged}
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Typography sx={{ fontSize: '0.72rem', color: '#9CA3AF', mb: 0.5 }}>PROGRESSION</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate" value={progress}
                          sx={{
                            flexGrow: 1, height: 6, borderRadius: 3, backgroundColor: '#F3F4F6',
                            '& .MuiLinearProgress-bar': { borderRadius: 3, backgroundColor: a.status === 'Terminé' ? '#10B981' : '#6366F1' },
                          }}
                        />
                        <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{progress}%</Typography>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={2} sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' }, gap: 1.5 }}>
                      <Chip
                        icon={sc.icon}
                        label={a.status}
                        size="small"
                        sx={{ backgroundColor: sc.bg, color: sc.color, fontWeight: 600, fontSize: '0.75rem', '& .MuiChip-icon': { color: sc.color } }}
                      />
                      {a.status === 'Terminé' && (
                        <Button
                          size="small" variant="outlined"
                          startIcon={<VisibilityOutlined sx={{ fontSize: 15 }} />}
                          onClick={() => setSelected(a)}
                          sx={{ borderRadius: 2, fontWeight: 600, fontSize: '0.78rem', borderColor: '#E5E7EB', color: '#374151', '&:hover': { borderColor: '#6366F1', color: '#6366F1', backgroundColor: '#EEF2FF' } }}
                        >
                          Détails
                        </Button>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Detail Dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#111827', pb: 1 }}>
          Détails de l'analyse
          <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF', fontWeight: 400 }}>
            {selected?.module} — {selected?.niveau} · {selected?.groupe}
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          {selected?.details.length === 0 ? (
            <Typography sx={{ color: '#9CA3AF', textAlign: 'center', py: 3 }}>Aucun cas signalé.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {selected?.details.map((d, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, border: '1px solid #F3F4F6', borderRadius: 2 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>
                      {d.etudiant1} ↔ {d.etudiant2}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{d.statut}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <SimilarityBadge value={d.similarite} />
                    <Tooltip title="Comparer les copies">
                      <IconButton 
                        size="small" 
                        onClick={() => setComparing(d)}
                        sx={{ color: '#4F46E5', backgroundColor: '#EEF2FF', '&:hover': { backgroundColor: '#E0E7FF' } }}
                      >
                        <CompareArrowsOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setSelected(null)} sx={{ borderRadius: 2, fontWeight: 600, color: '#6B7280' }}>Fermer</Button>
          <Button 
            variant="contained" 
            disableElevation 
            onClick={handleGenerateReport}
            sx={{ borderRadius: 2, fontWeight: 600, backgroundColor: '#111827' }}
          >
            Générer rapport PDF
          </Button>
        </DialogActions>
      </Dialog>

      {/* Comparison Dialog */}
      <Dialog
        open={!!comparing}
        onClose={() => setComparing(null)}
        maxWidth="lg" fullWidth
        PaperProps={{ sx: { borderRadius: 3, height: '80vh' } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Comparaison détaillée : {comparing?.etudiant1} vs {comparing?.etudiant2}
          <Chip label={`${comparing?.similarite}% similarité`} color="error" variant="outlined" sx={{ fontWeight: 700 }} />
        </DialogTitle>
        <DialogContent dividers sx={{ backgroundColor: '#F8F9FB' }}>
          {comparing && (
            <Grid container spacing={2} sx={{ height: '100%' }}>
              <Grid item xs={12} md={6}>
                <Card elevation={0} sx={{ height: '100%', borderRadius: 2, border: '1px solid #E5E7EB' }}>
                  <CardContent>
                    <Typography sx={{ fontWeight: 700, mb: 2, color: '#4F46E5' }}>Copie de {comparing.etudiant1}</Typography>
                    <Box sx={{ p: 2, backgroundColor: '#FFF', borderRadius: 1, border: '1px solid #F3F4F6', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      <p><mark style={{ backgroundColor: '#FEE2E2' }}>Algorithme de tri à bulles :</mark></p>
                      <p>function triBulles(tab) {"{"}</p>
                      <p>&nbsp;&nbsp;for(let i=0; i&lt;tab.length; i++) {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;for(let j=0; j&lt;tab.length-i-1; j++) {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<mark style={{ backgroundColor: '#FEE2E2' }}>if(tab[j] &gt; tab[j+1])</mark> {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;let tmp = tab[j];</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;tab[j] = tab[j+1];</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;tab[j+1] = tmp;</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"}"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;{"}"}</p>
                      <p>&nbsp;&nbsp;{"}"}</p>
                      <p>{"}"}</p>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card elevation={0} sx={{ height: '100%', borderRadius: 2, border: '1px solid #E5E7EB' }}>
                  <CardContent>
                    <Typography sx={{ fontWeight: 700, mb: 2, color: '#4F46E5' }}>Copie de {comparing.etudiant2}</Typography>
                    <Box sx={{ p: 2, backgroundColor: '#FFF', borderRadius: 1, border: '1px solid #F3F4F6', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      <p><mark style={{ backgroundColor: '#FEE2E2' }}>Procédure de tri à bulles :</mark></p>
                      <p>function bubbleSort(arr) {"{"}</p>
                      <p>&nbsp;&nbsp;for(let x=0; x&lt;arr.length; x++) {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;for(let y=0; y&lt;arr.length-x-1; y++) {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<mark style={{ backgroundColor: '#FEE2E2' }}>if(arr[y] &gt; arr[y+1])</mark> {"{"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;let aux = arr[y];</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;arr[y] = arr[y+1];</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;arr[y+1] = aux;</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"}"}</p>
                      <p>&nbsp;&nbsp;&nbsp;&nbsp;{"}"}</p>
                      <p>&nbsp;&nbsp;{"}"}</p>
                      <p>{"}"}</p>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setComparing(null)} sx={{ borderRadius: 2, fontWeight: 600, color: '#6B7280' }}>Fermer la comparaison</Button>
          <Button variant="contained" color="error" disableElevation sx={{ borderRadius: 2, fontWeight: 600 }}>
            Signaler Fraude
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

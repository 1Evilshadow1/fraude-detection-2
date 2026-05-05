import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Avatar,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  SearchOutlined,
  DeleteOutlined,
  BlockOutlined,
  AddOutlined,
  WarningAmberOutlined,
  InfoOutlined,
  DownloadOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { jsPDF } from 'jspdf';

const initialList = [
  { id: 1, matricule: '2021013456', nom: 'Étudiant A', module: 'Algorithmique L2', similarite: 94, date: '29 Avr 2026', motif: 'Copie identique à 94% avec Étudiant B' },
  { id: 2, matricule: '2021013482', nom: 'Étudiant B', module: 'Algorithmique L2', similarite: 94, date: '29 Avr 2026', motif: 'Copie identique à 94% avec Étudiant A' },
  { id: 3, matricule: '2020011234', nom: 'Étudiant C', module: 'Mathématiques L1', similarite: 91, date: '18 Avr 2026', motif: 'Similarité élevée avec multiple copies' },
  { id: 4, matricule: '2020011267', nom: 'Étudiant D', module: 'Mathématiques L1', similarite: 88, date: '18 Avr 2026', motif: 'Réponses identiques sur 7/10 questions' },
];

export default function ListeNoire() {
  const [list, setList] = useState(initialList);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showInfo, setShowInfo] = useState(null);

  const filtered = list.filter(
    (s) =>
      s.matricule.includes(search) ||
      s.nom.toLowerCase().includes(search.toLowerCase()) ||
      s.module.toLowerCase().includes(search.toLowerCase())
  );

  const handleRemove = () => {
    const studentName = deleteTarget?.nom;
    setList((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(`${studentName} retiré de la liste noire.`);
  };

  const handleExport = () => {
    const doc = new jsPDF();
    doc.text("Liste Noire ExamGuard AI", 10, 10);
    list.forEach((s, index) => {
      doc.text(`${index + 1}. ${s.nom} (${s.matricule}) - ${s.module} - ${s.similarite}%`, 10, 20 + (index * 10));
    });
    doc.save("Liste_Noire_ExamGuard.pdf");
    toast.success("Liste noire exportée en PDF.");
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <BlockOutlined sx={{ color: '#EF4444', fontSize: 28 }} />
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
              Liste Noire
            </Typography>
          </Box>
          <Typography sx={{ fontSize: '0.875rem', color: '#6B7280' }}>
            {list.length} étudiant(s) signalé(s) pour fraude présumée
          </Typography>
        </Box>
        <Button
          variant="contained" disableElevation
          startIcon={<DownloadOutlined />}
          onClick={handleExport}
          sx={{ borderRadius: 2, fontWeight: 600, backgroundColor: '#111827', px: 2.5, '&:hover': { backgroundColor: '#1F2937' } }}
        >
          Exporter (PDF)
        </Button>
      </Box>

      {/* Warning banner */}
      <Alert
        severity="warning"
        icon={<WarningAmberOutlined />}
        sx={{ mb: 3, borderRadius: 2, '& .MuiAlert-message': { fontSize: '0.875rem' } }}
      >
        Les étudiants listés ici ont été signalés automatiquement par le système. Toute décision disciplinaire relève de l'administration.
      </Alert>

      {/* Search */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth placeholder="Rechercher par matricule, nom ou module..."
            variant="outlined" size="small"
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchOutlined sx={{ color: '#9CA3AF', fontSize: 20 }} /></InputAdornment>,
              sx: { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E5E7EB' }, '&.Mui-focused fieldset': { borderColor: '#EF4444' } },
            }}
          />
        </CardContent>
      </Card>

      {/* Cards */}
      <Grid container spacing={3}>
        {filtered.map((s) => (
          <Grid item xs={12} sm={6} lg={4} key={s.id}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid #FEE2E2',
                borderRadius: 3,
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(239,68,68,0.08)' },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 42, height: 42, backgroundColor: '#FEF2F2', color: '#EF4444', fontWeight: 700, fontSize: '0.85rem' }}>
                      {s.nom.split(' ').map((n) => n[0]).join('')}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{s.nom}</Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Matric. {s.matricule}</Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={`${s.similarite}%`}
                    size="small"
                    sx={{ backgroundColor: '#FEF2F2', color: '#EF4444', fontWeight: 800, fontSize: '0.8rem' }}
                  />
                </Box>

                <Box sx={{ mb: 2.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                    <strong style={{ color: '#374151' }}>Module :</strong> {s.module}
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                    <strong style={{ color: '#374151' }}>Date :</strong> {s.date}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.78rem',
                      color: '#EF4444',
                      backgroundColor: '#FEF2F2',
                      p: 1,
                      borderRadius: 1.5,
                      mt: 0.5,
                    }}
                  >
                    {s.motif}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, borderTop: '1px solid #FEF2F2', pt: 2 }}>
                  <Tooltip title="Voir le détail">
                    <IconButton
                      size="small"
                      onClick={() => setShowInfo(s)}
                      sx={{ border: '1px solid #E5E7EB', borderRadius: 2, color: '#6B7280', '&:hover': { color: '#6366F1', borderColor: '#6366F1', backgroundColor: '#EEF2FF' } }}
                    >
                      <InfoOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Button
                    fullWidth variant="outlined" size="small"
                    startIcon={<DeleteOutlined sx={{ fontSize: 15 }} />}
                    onClick={() => setDeleteTarget(s)}
                    sx={{ borderRadius: 2, fontWeight: 600, fontSize: '0.78rem', borderColor: '#FCA5A5', color: '#EF4444', '&:hover': { backgroundColor: '#FEF2F2', borderColor: '#EF4444' } }}
                  >
                    Retirer de la liste
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <BlockOutlined sx={{ fontSize: 48, color: '#E5E7EB', mb: 2 }} />
          <Typography sx={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
            {search ? `Aucun résultat pour "${search}"` : 'La liste noire est vide.'}
          </Typography>
        </Box>
      )}

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, color: '#111827' }}>Retirer de la liste noire</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: '#6B7280', fontSize: '0.9rem' }}>
            Confirmer le retrait de <strong style={{ color: '#111827' }}>{deleteTarget?.nom}</strong> ({deleteTarget?.matricule}) de la liste noire ?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ color: '#6B7280', fontWeight: 600, borderRadius: 2 }}>Annuler</Button>
          <Button variant="contained" disableElevation onClick={handleRemove}
            sx={{ backgroundColor: '#EF4444', borderRadius: 2, fontWeight: 600, '&:hover': { backgroundColor: '#DC2626' } }}>
            Retirer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Info dialog */}
      <Dialog open={!!showInfo} onClose={() => setShowInfo(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, color: '#111827' }}>Détail du signalement</DialogTitle>
        <DialogContent dividers>
          {showInfo && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[
                { label: 'Étudiant', value: showInfo.nom },
                { label: 'Matricule', value: showInfo.matricule },
                { label: 'Module', value: showInfo.module },
                { label: 'Taux de similarité', value: `${showInfo.similarite}%` },
                { label: 'Date de détection', value: showInfo.date },
                { label: 'Motif', value: showInfo.motif },
              ].map((row) => (
                <Box key={row.label} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{row.label}</Typography>
                  <Typography sx={{ fontSize: '0.875rem', color: '#111827' }}>{row.value}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setShowInfo(null)} sx={{ color: '#6B7280', fontWeight: 600, borderRadius: 2 }}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Tooltip,
} from '@mui/material';
import {
  AddOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ClassOutlined,
  ScheduleOutlined,
  NumbersOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { getMatieres, createMatiere, updateMatiere, deleteMatiere } from '../../../services/adminService';

const emptyForm = { id: '', titre: '', className: '', nbrH: '', idprof: '' };

export default function AdminMatieres() {
  const [matieres, setMatieres] = useState([]);
  const [search, setSearch] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create, obj = edit
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchMatieres();
  }, []);

  const fetchMatieres = async () => {
    try {
      const response = await getMatieres();
      setMatieres(response.data || []);
    } catch (error) {
      console.error("Erreur axios lors du chargement des matières:", error);
      toast.error("Impossible de charger la liste des matières.");
    }
  };

  const filtered = matieres.filter(
    (m) =>
      (m.titre?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (m.className?.toLowerCase() || '').includes(search.toLowerCase())
  );

  const handleOpenCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setOpenDialog(true);
  };

  const handleOpenEdit = (matiere) => {
    setEditTarget(matiere);
    setForm({
      id: matiere.id,
      titre: matiere.titre || matiere.Titre || '',
      className: matiere.className || matiere.ClassName || '',
      nbrH: matiere.nbrH || matiere.NbrH || '',
      idprof: '', // Non utilisé lors de l'édition car ignoré par l'API généralement
    });
    setOpenDialog(true);
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!form.id || !form.titre || !form.className || !form.nbrH) {
      toast.warning("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (!editTarget && !form.idprof) {
      toast.warning("Veuillez renseigner l'ID du professeur.");
      return;
    }

    const payload = {
      id: parseInt(form.id, 10),
      titre: form.titre,
      className: form.className,
      nbrH: parseInt(form.nbrH, 10),
      // On envoie aussi les clés avec la même casse que l'entité Java pour éviter les soucis de désérialisation
      Titre: form.titre,
      ClassName: form.className,
      NbrH: parseInt(form.nbrH, 10),
    };

    try {
      if (editTarget) {
        await updateMatiere(editTarget.id, payload);
        toast.success(`Matière "${form.titre}" mise à jour.`);
      } else {
        await createMatiere(form.idprof, payload);
        toast.success(`Matière "${form.titre}" créée.`);
      }
      setOpenDialog(false);
      fetchMatieres();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de la matière:", error);
      toast.error("Erreur lors de l'enregistrement de la matière.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMatiere(deleteTarget.id);
      toast.success(`Matière supprimée.`);
      setDeleteTarget(null);
      fetchMatieres();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.error("Erreur lors de la suppression de la matière.");
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
            Gestion des Matières
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
            {matieres.length} matières enregistrées
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={handleOpenCreate}
          disableElevation
          sx={{
            backgroundColor: '#111827',
            borderRadius: 2,
            fontWeight: 600,
            px: 2.5,
            py: 1.2,
            '&:hover': { backgroundColor: '#1F2937' },
          }}
        >
          Ajouter une matière
        </Button>
      </Box>

      {/* Search bar */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Rechercher par titre ou par classe..."
            variant="outlined"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined sx={{ color: '#9CA3AF', fontSize: 20 }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: 2,
                backgroundColor: '#F9FAFB',
                '& fieldset': { borderColor: 'transparent' },
                '&:hover fieldset': { borderColor: '#E5E7EB' },
                '&.Mui-focused fieldset': { borderColor: '#4F46E5' },
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Matiere Cards Grid */}
      <Grid container spacing={3}>
        {filtered.map((matiere) => (
          <Grid item xs={12} sm={6} lg={4} key={matiere.id}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid #F3F4F6',
                borderRadius: 3,
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.07)',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        backgroundColor: '#EEF2FF',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ClassOutlined sx={{ color: '#4F46E5' }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>
                        {matiere.titre || matiere.Titre}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                        ID: {matiere.id}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NumbersOutlined sx={{ fontSize: 15, color: '#9CA3AF' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Classe : {matiere.className || matiere.ClassName}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ScheduleOutlined sx={{ fontSize: 15, color: '#9CA3AF' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      Volume Horaire : {matiere.nbrH || matiere.NbrH}h
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, borderTop: '1px solid #F9FAFB', pt: 2 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<EditOutlined sx={{ fontSize: 15 }} />}
                    onClick={() => handleOpenEdit(matiere)}
                    fullWidth
                    sx={{
                      borderColor: '#E5E7EB',
                      color: '#374151',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      borderRadius: 2,
                      '&:hover': { borderColor: '#4F46E5', color: '#4F46E5', backgroundColor: '#EEF2FF' },
                    }}
                  >
                    Modifier
                  </Button>
                  <Tooltip title="Supprimer">
                    <IconButton
                      size="small"
                      onClick={() => setDeleteTarget(matiere)}
                      sx={{
                        border: '1px solid #FEE2E2',
                        borderRadius: 2,
                        color: '#EF4444',
                        '&:hover': { backgroundColor: '#FEF2F2' },
                      }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography sx={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
            Aucune matière trouvée
          </Typography>
        </Box>
      )}

      {/* Dialog Création / Édition */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#111827', pb: 1 }}>
          {editTarget ? 'Modifier la matière' : 'Ajouter une matière'}
        </DialogTitle>
        <form onSubmit={handleSave}>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  ID de la matière *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Ex: 101"
                  value={form.id}
                  onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
                  disabled={!!editTarget}
                  type="number"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Titre (Nom de la matière) *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Ex: Mathématiques Avancées"
                  value={form.titre}
                  onChange={(e) => setForm((f) => ({ ...f, titre: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              {!editTarget && (
                <Grid item xs={12} sm={6}>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                    ID du Professeur *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Ex: 1"
                    value={form.idprof}
                    onChange={(e) => setForm((f) => ({ ...f, idprof: e.target.value }))}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Nom de la Classe *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Ex: 3ème Année"
                  value={form.className}
                  onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Volume Horaire (NbrH) *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="Ex: 40"
                  value={form.nbrH}
                  onChange={(e) => setForm((f) => ({ ...f, nbrH: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setOpenDialog(false)}
              sx={{ color: '#6B7280', fontWeight: 600, borderRadius: 2 }}
              type="button"
            >
              Annuler
            </Button>
            <Button
              variant="contained"
              disableElevation
              type="submit"
              sx={{
                backgroundColor: '#111827',
                borderRadius: 2,
                fontWeight: 600,
                px: 3,
                '&:hover': { backgroundColor: '#1F2937' },
              }}
            >
              {editTarget ? 'Enregistrer' : 'Créer la matière'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#111827' }}>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: '#6B7280', fontSize: '0.9rem' }}>
            Êtes-vous sûr de vouloir supprimer la matière{' '}
            <strong style={{ color: '#111827' }}>{deleteTarget?.titre || deleteTarget?.Titre}</strong> ?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ color: '#6B7280', fontWeight: 600, borderRadius: 2 }}>
            Annuler
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={handleDelete}
            sx={{ backgroundColor: '#EF4444', borderRadius: 2, fontWeight: 600, '&:hover': { backgroundColor: '#DC2626' } }}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

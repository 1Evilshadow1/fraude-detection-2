import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  AddOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EmailOutlined,
  PersonOutlined,
  BadgeOutlined,
  MoreVertOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../../../services/adminService';

// ─── Constants ────────────────────────────────────────────────────────────────
const grades = [
  'Maître assistant A',
  'Maître assistant B',
  'Maître de conférences A',
  'Maître de conférences B',
  'PROFESSEUR',
];

const departements = ['Informatique', 'Mathématiques', 'Physique', 'Réseaux', 'Électronique'];

const emptyForm = { matricule: '', nom: '', email: '', grade: '', departement: '', statut: 'Actif', mdp: '' };

export default function AdminComptes() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create, obj = edit
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await getTeachers(); 
      setTeachers(response.data || []);
    } catch (error) {
      console.error("Erreur axios lors du chargement des profs:", error);
      toast.error("Impossible de charger la liste des enseignants.");
    }
  };

  const filtered = teachers.filter(
    (t) =>
      (t.nom?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (t.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (t.departement?.toLowerCase() || '').includes(search.toLowerCase())
  );

  const handleOpenCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setOpenDialog(true);
  };

  const handleOpenEdit = (teacher) => {
    setEditTarget(teacher);
    setForm({ 
      matricule: teacher.id || '',
      nom: teacher.prenom ? `${teacher.prenom} ${teacher.nom}` : teacher.nom, 
      email: teacher.email, 
      grade: teacher.gradeAcademique, 
      departement: teacher.departement, 
      statut: teacher.actif ? 'Actif' : 'Inactif',
      mdp: ''
    });
    setOpenDialog(true);
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!form.matricule || !form.nom || !form.email) {
      toast.warning("Veuillez remplir les champs obligatoires (Matricule, Nom, Email).");
      return;
    }

    const parts = form.nom.trim().split(' ');
    const prenom = parts[0];
    const nom = parts.slice(1).join(' ') || prenom;

    const payload = {
      id: parseInt(form.matricule, 10),
      nom: nom,
      prenom: prenom,
      email: form.email,
      gradeAcademique: form.grade,
      departement: form.departement,
      actif: form.statut === 'Actif',
      role: 'PROFESSEUR', 
      mdp: form.mdp || '123456' 
    };

    try {
      if (editTarget) {
        await updateTeacher(editTarget.id, payload); 
        toast.success(`Compte mis à jour.`);
      } else {
        await createTeacher(payload); 
        toast.success(`Compte créé pour ${form.nom}.`);
      }
      setOpenDialog(false);
      fetchTeachers(); 
    } catch (error) {
      console.error("Erreur axios lors de la sauvegarde:", error);
      toast.error("Erreur lors de l'enregistrement du compte.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTeacher(deleteTarget.id); 
      toast.success(`Compte supprimé.`);
      setDeleteTarget(null);
      fetchTeachers();
    } catch (error) {
      console.error("Erreur axios lors de la suppression:", error);
      toast.error("Erreur lors de la suppression.");
    }
  };

  const avatarColors = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
  const getColor = (id) => avatarColors[(id || 0) % avatarColors.length];
  
  const getInitials = (prenom, nom) => {
    const p = prenom ? prenom.charAt(0) : '';
    const n = nom ? nom.charAt(0) : '';
    return (p + n).toUpperCase() || 'PR';
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
            Comptes Enseignants
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
            {teachers.length} enseignants enregistrés — {teachers.filter((t) => t.actif).length} actifs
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
          Ajouter un enseignant
        </Button>
      </Box>

      {/* Search bar */}
      <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Rechercher par nom, email ou département..."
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

      {/* Teacher Cards Grid */}
      <Grid container spacing={3}>
        {filtered.map((teacher) => (
          <Grid item xs={12} sm={6} lg={4} key={teacher.id}>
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
                {/* Card header */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      sx={{
                        width: 46,
                        height: 46,
                        backgroundColor: getColor(teacher.id),
                        fontWeight: 700,
                        fontSize: '0.9rem',
                      }}
                    >
                      {getInitials(teacher.prenom, teacher.nom)}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>
                        {teacher.prenom} {teacher.nom}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                        {teacher.departement}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={teacher.actif ? 'Actif' : 'Inactif'}
                    size="small"
                    sx={{
                      backgroundColor: teacher.actif ? '#ECFDF5' : '#F3F4F6',
                      color: teacher.actif ? '#10B981' : '#6B7280',
                      fontWeight: 600,
                      fontSize: '0.7rem',
                    }}
                  />
                </Box>

                {/* Info rows */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailOutlined sx={{ fontSize: 15, color: '#9CA3AF' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {teacher.email}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BadgeOutlined sx={{ fontSize: 15, color: '#9CA3AF' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      {teacher.gradeAcademique}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonOutlined sx={{ fontSize: 15, color: '#9CA3AF' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      Rôle: {teacher.role}
                    </Typography>
                  </Box>
                </Box>

                {/* Actions */}
                <Box sx={{ display: 'flex', gap: 1, borderTop: '1px solid #F9FAFB', pt: 2 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<EditOutlined sx={{ fontSize: 15 }} />}
                    onClick={() => handleOpenEdit(teacher)}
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
                      onClick={() => setDeleteTarget(teacher)}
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
            Aucun enseignant trouvé pour "{search}"
          </Typography>
        </Box>
      )}

      {/* Create / Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#111827', pb: 1 }}>
          {editTarget ? 'Modifier le compte' : 'Ajouter un enseignant'}
        </DialogTitle>
        <form onSubmit={handleSave}>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid item xs={12}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Matricule *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Ex: 2026001"
                  value={form.matricule}
                  onChange={(e) => setForm((f) => ({ ...f, matricule: e.target.value }))}
                  disabled={!!editTarget} // On empêche la modification de l'ID en mode édition
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Nom complet *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Dr. Prénom Nom"
                  value={form.nom}
                  onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Email *
                </Typography>
                <TextField
                  fullWidth
                  type="email"
                  size="small"
                  placeholder="prenom.nom@univ.dz"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              {!editTarget && (
                <Grid item xs={12}>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                    Mot de passe *
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="password"
                    placeholder="Mot de passe par défaut"
                    value={form.mdp}
                    onChange={(e) => setForm((f) => ({ ...f, mdp: e.target.value }))}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Grade
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.grade}
                  onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                >
                  {grades.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Département
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.departement}
                  onChange={(e) => setForm((f) => ({ ...f, departement: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                >
                  {departements.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                  Statut
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.statut}
                  onChange={(e) => setForm((f) => ({ ...f, statut: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                >
                  <MenuItem value="Actif">Actif</MenuItem>
                  <MenuItem value="Inactif">Inactif</MenuItem>
                </TextField>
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
              {editTarget ? 'Enregistrer' : 'Créer le compte'}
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
            Êtes-vous sûr de vouloir supprimer le compte de{' '}
            <strong style={{ color: '#111827' }}>{deleteTarget?.prenom} {deleteTarget?.nom}</strong> ? Cette action est irréversible.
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

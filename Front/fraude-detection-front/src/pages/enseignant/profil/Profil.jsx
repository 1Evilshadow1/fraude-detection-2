import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Button,
  TextField,
  MenuItem,
  Divider,
  Chip,
  IconButton,
} from '@mui/material';
import {
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  EmailOutlined,
  BadgeOutlined,
  SchoolOutlined,
  DepartureBoard,
  AssignmentOutlined,
  LockOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useAuth } from '../../../context/AuthContext';

const grades = [
  'Maître assistant A',
  'Maître assistant B',
  'Maître de conférences A',
  'Maître de conférences B',
  'Professeur',
];

const departements = ['Informatique', 'Mathématiques', 'Physique', 'Réseaux', 'Électronique'];

const stats = [
  { label: 'Examens soumis', value: 15, color: '#4F46E5', bg: '#EEF2FF' },
  { label: 'Copies analysées', value: 588, color: '#0EA5E9', bg: '#E0F2FE' },
  { label: 'Cas signalés', value: 21, color: '#EF4444', bg: '#FEF2F2' },
  { label: 'Taux moyen', value: '3.6%', color: '#F59E0B', bg: '#FFFBEB' },
];

export default function Profil() {
  const { user } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    nom: user?.nom || 'Sarah Meziane',
    email: user?.email || 's.meziane@univ.dz',
    grade: 'Maître assistant A',
    departement: user?.departement || 'Informatique',
    specialite: 'Intelligence Artificielle',
    phone: '+213 555 123 456',
  });
  const [formBak, setFormBak] = useState({ ...form });

  const handleEdit = () => { setFormBak({ ...form }); setEditMode(true); };
  const handleCancel = () => { setForm({ ...formBak }); setEditMode(false); };
  const handleSave = () => { 
    setEditMode(false); 
    toast.success("Profil mis à jour avec succès !"); 
  };

  const initials = form.nom.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>Mon Profil</Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
          Gérez vos informations personnelles et professionnelles
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left column – avatar + stats */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3, mb: 3 }}>
            <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Box sx={{ position: 'relative', mb: 2 }}>
                <Avatar
                  sx={{
                    width: 96,
                    height: 96,
                    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                    fontSize: '2rem',
                    fontWeight: 800,
                  }}
                >
                  {initials}
                </Avatar>
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', mb: 0.5 }}>
                Dr. {form.nom}
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: '#6B7280', mb: 1.5 }}>{form.grade}</Typography>
              <Chip
                label={form.departement}
                size="small"
                sx={{ backgroundColor: '#EEF2FF', color: '#4F46E5', fontWeight: 600 }}
              />
            </CardContent>
          </Card>

          {/* Stats */}
          <Grid container spacing={2}>
            {stats.map((s) => (
              <Grid item xs={6} key={s.label}>
                <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.value}</Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: '#9CA3AF', mt: 0.25 }}>{s.label}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Right column – form */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography sx={{ fontWeight: 700, color: '#111827' }}>Informations personnelles</Typography>
                {!editMode ? (
                  <Button
                    startIcon={<EditOutlined />}
                    onClick={handleEdit}
                    variant="outlined"
                    size="small"
                    sx={{ borderRadius: 2, fontWeight: 600, borderColor: '#E5E7EB', color: '#374151', '&:hover': { borderColor: '#6366F1', color: '#6366F1', backgroundColor: '#EEF2FF' } }}
                  >
                    Modifier
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      startIcon={<CloseOutlined />}
                      onClick={handleCancel}
                      size="small"
                      sx={{ borderRadius: 2, fontWeight: 600, color: '#6B7280' }}
                    >
                      Annuler
                    </Button>
                    <Button
                      startIcon={<SaveOutlined />}
                      onClick={handleSave}
                      variant="contained" disableElevation size="small"
                      sx={{ borderRadius: 2, fontWeight: 600, backgroundColor: '#111827', '&:hover': { backgroundColor: '#1F2937' } }}
                    >
                      Enregistrer
                    </Button>
                  </Box>
                )}
              </Box>

              <Grid container spacing={2.5}>
                {[
                  { label: 'Nom complet', key: 'nom', icon: <BadgeOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} /> },
                  { label: 'Email institutionnel', key: 'email', icon: <EmailOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} /> },
                  { label: 'Téléphone', key: 'phone', icon: <SchoolOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} /> },
                  { label: 'Spécialité', key: 'specialite', icon: <AssignmentOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} /> },
                ].map((field) => (
                  <Grid item xs={12} sm={6} key={field.key}>
                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>
                      {field.label}
                    </Typography>
                    {editMode ? (
                      <TextField
                        fullWidth size="small"
                        value={form[field.key]}
                        onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                      />
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, backgroundColor: '#F9FAFB', borderRadius: 2, border: '1px solid #F3F4F6' }}>
                        {field.icon}
                        <Typography sx={{ fontSize: '0.875rem', color: '#374151' }}>{form[field.key]}</Typography>
                      </Box>
                    )}
                  </Grid>
                ))}

                <Grid item xs={12} sm={6}>
                  <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Grade</Typography>
                  {editMode ? (
                    <TextField select fullWidth size="small" value={form.grade}
                      onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}>
                      {grades.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                    </TextField>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, backgroundColor: '#F9FAFB', borderRadius: 2, border: '1px solid #F3F4F6' }}>
                      <BadgeOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} />
                      <Typography sx={{ fontSize: '0.875rem', color: '#374151' }}>{form.grade}</Typography>
                    </Box>
                  )}
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Département</Typography>
                  {editMode ? (
                    <TextField select fullWidth size="small" value={form.departement}
                      onChange={(e) => setForm((f) => ({ ...f, departement: e.target.value }))}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}>
                      {departements.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                    </TextField>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, backgroundColor: '#F9FAFB', borderRadius: 2, border: '1px solid #F3F4F6' }}>
                      <SchoolOutlined sx={{ fontSize: 18, color: '#9CA3AF' }} />
                      <Typography sx={{ fontSize: '0.875rem', color: '#374151' }}>{form.departement}</Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              {/* Password section */}
              <Typography sx={{ fontWeight: 700, color: '#111827', mb: 2 }}>Sécurité</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, backgroundColor: '#F9FAFB', borderRadius: 2, border: '1px solid #F3F4F6' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <LockOutlined sx={{ color: '#9CA3AF', fontSize: 20 }} />
                  <Box>
                    <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Mot de passe</Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Dernière modification il y a 30 jours</Typography>
                  </Box>
                </Box>
                <Button size="small" variant="outlined"
                  sx={{ borderRadius: 2, fontWeight: 600, borderColor: '#E5E7EB', color: '#374151', fontSize: '0.78rem', '&:hover': { borderColor: '#6366F1', color: '#6366F1', backgroundColor: '#EEF2FF' } }}>
                  Changer
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

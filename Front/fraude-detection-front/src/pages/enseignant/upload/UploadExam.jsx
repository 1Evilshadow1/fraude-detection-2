import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Chip,
  LinearProgress,
  IconButton,
  Alert,
} from '@mui/material';
import {
  CloudUploadOutlined,
  InsertDriveFileOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ArrowForwardOutlined,
  ArrowBackOutlined,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { createExamen, deposerCopie, lancerAnalyse, downloadRapportPdf } from '../../../services/enseignantService';

const modules = [
  'Algorithmique et Structures de données',
  'Bases de données',
  'Réseaux informatiques',
  'Mathématiques discrètes',
  'Programmation orientée objet',
  'Intelligence artificielle',
  'Analyse numérique',
];

const niveaux = ['L1', 'L2', 'L3', 'M1', 'M2'];
const groupes = ['Groupe A', 'Groupe B', 'Groupe C', 'Tous les groupes'];

const steps = ['Informations', 'Importer les copies', 'Confirmation'];

export default function UploadExam() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [examenId, setExamenId] = useState(null);
  const [rapport, setRapport] = useState(null);
  const [form, setForm] = useState({ titre: '', description: '', matiere: '', dateExamen: '', dureeMinutes: 60 });

  const onDrop = useCallback((accepted) => {
    const mapped = accepted.map((f) => ({
      file: f,
      name: f.name,
      size: (f.size / 1024).toFixed(1) + ' KB',
      id: Math.random().toString(36).slice(2),
    }));
    setFiles((prev) => [...prev, ...mapped]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png'] },
    multiple: true,
  });

  const removeFile = (id) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const handleNextStep = async () => {
    if (activeStep === 0) {
      try {
        const payload = {
          titre: form.titre,
          description: form.description,
          matiere: form.matiere,
          dateExamen: form.dateExamen,
          dureeMinutes: parseInt(form.dureeMinutes, 10),
          professeurId: user?.id || 1
        };
        const response = await createExamen(payload);
        setExamenId(response.data.id);
        setActiveStep(1);
        toast.success("Examen créé. Vous pouvez maintenant importer les copies.");
      } catch (err) {
        console.error("Erreur création examen:", err);
        toast.error("Erreur lors de la création de l'examen.");
      }
    } else if (activeStep === 1) {
      handleSubmit();
    } else {
      setActiveStep((s) => s + 1);
    }
  };

  const handleSubmit = async () => {
    setUploading(true);
    setActiveStep(2); // On passe directement à l'étape 2 pour afficher le loader
    try {
      // Déposer toutes les copies en parallèle pour gagner du temps
      await Promise.all(files.map((f, i) => {
        const match = f.name.match(/^(\d+)/);
        const etudId = match ? parseInt(match[1], 10) : (i + 1);

        return deposerCopie({
          etudiantId: etudId,
          examenId: examenId,
          contenu: "Contenu simulé",
          cheminFichier: f.name
        });
      }));

      // Lancement de l'analyse en synchrone et on attend la réponse
      const response = await lancerAnalyse(examenId);
      const data = response.data;
      setRapport(data);

      const maxSimVal = data.similariteMaximale ?? 0;
      const flagged = data.nombrePairesArisque || 0;
      const historyItem = {
        id: examenId || Date.now(),
        examenId: examenId,
        module: form.matiere,
        titre: form.titre,
        copies: files.length,
        analyzed: data.nombreCopiesAnalysees || files.length,
        flagged: flagged,
        maxSim: maxSimVal,
        date: form.dateExamen || new Date().toLocaleDateString('fr-FR'),
        groupe: 'Tous les groupes',
        niveau: 'L2',
        status: 'Terminé',
        risque: flagged > 2 ? 'Élevé' : flagged > 0 ? 'Modéré' : 'Faible',
        resultats: data.resultats || []
      };

      const existing = JSON.parse(localStorage.getItem('my_rapports') || '[]');
      localStorage.setItem('my_rapports', JSON.stringify([historyItem, ...existing]));

      setUploaded(true);
      toast.success("Copies déposées et analyse IA terminée avec succès !");
    } catch (err) {
      console.error("Erreur:", err);
      toast.error("Erreur lors du dépôt ou de l'analyse.");
      setActiveStep(1); // Retour à l'étape 1 en cas d'erreur
    } finally {
      setUploading(false);
    }
  };

  const canNext =
    activeStep === 0
      ? form.titre && form.matiere && form.dateExamen && form.dureeMinutes > 0
      : activeStep === 1
      ? files.length > 0
      : false;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
          Soumettre un examen
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
          Importez les copies d'examen pour analyse de similarité
        </Typography>
      </Box>

      {/* Stepper */}
      <Stepper
        activeStep={activeStep}
        sx={{
          mb: 4,
          '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.85rem' },
          '& .MuiStepIcon-root.Mui-active': { color: '#4F46E5' },
          '& .MuiStepIcon-root.Mui-completed': { color: '#10B981' },
        }}
      >
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* ── Step 0: Info ── */}
      {activeStep === 0 && (
        <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography sx={{ fontWeight: 700, color: '#111827', mb: 0.5 }}>
              Informations de l'examen
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF', mb: 3 }}>
              Renseignez les détails de la session d'examen
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Titre de l'examen *</Typography>
                <TextField
                  fullWidth size="small"
                  placeholder="Ex: Examen Final"
                  value={form.titre}
                  onChange={(e) => setForm((f) => ({ ...f, titre: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Matière *</Typography>
                <TextField
                  select fullWidth size="small"
                  value={form.matiere}
                  onChange={(e) => setForm((f) => ({ ...f, matiere: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                >
                  {modules.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Durée (minutes) *</Typography>
                <TextField
                  type="number" fullWidth size="small"
                  value={form.dureeMinutes}
                  onChange={(e) => setForm((f) => ({ ...f, dureeMinutes: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Date d'examen *</Typography>
                <TextField
                  type="date" fullWidth size="small"
                  value={form.dateExamen}
                  onChange={(e) => setForm((f) => ({ ...f, dateExamen: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.5 }}>Description</Typography>
                <TextField
                  fullWidth size="small"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' } } }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* ── Step 1: Upload ── */}
      {activeStep === 1 && (
        <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography sx={{ fontWeight: 700, color: '#111827', mb: 0.5 }}>
              Importer les copies
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF', mb: 3 }}>
              Formats acceptés : PDF, JPG, PNG
            </Typography>

            {/* Drop zone */}
            <Box
              {...getRootProps()}
              sx={{
                border: `2px dashed ${isDragActive ? '#4F46E5' : '#E5E7EB'}`,
                borderRadius: 3,
                p: 5,
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: isDragActive ? '#EEF2FF' : '#FAFAFA',
                transition: 'all 0.2s',
                mb: 3,
              }}
            >
              <input {...getInputProps()} />
              <CloudUploadOutlined sx={{ fontSize: 48, color: isDragActive ? '#4F46E5' : '#D1D5DB', mb: 1.5 }} />
              <Typography sx={{ fontWeight: 600, color: '#374151', mb: 0.5 }}>
                {isDragActive ? 'Déposez les fichiers ici...' : 'Glissez-déposez vos fichiers'}
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF' }}>
                ou <span style={{ color: '#4F46E5', fontWeight: 600 }}>parcourir</span> depuis votre ordinateur
              </Typography>
            </Box>

            {/* File list */}
            {files.length > 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {files.map((f) => (
                  <Box
                    key={f.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      border: '1px solid #F3F4F6',
                      borderRadius: 2,
                      backgroundColor: '#FAFAFA',
                    }}
                  >
                    <InsertDriveFileOutlined sx={{ color: '#4F46E5', fontSize: 22 }} />
                    <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                      <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {f.name}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{f.size}</Typography>
                    </Box>
                    <IconButton size="small" onClick={() => removeFile(f.id)} sx={{ color: '#9CA3AF', '&:hover': { color: '#EF4444' } }}>
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                <Typography sx={{ fontSize: '0.8rem', color: '#6B7280', mt: 0.5 }}>
                  {files.length} fichier(s) sélectionné(s)
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Step 2: Confirmation ── */}
      {activeStep === 2 && (
        <Card elevation={0} sx={{ border: '1px solid #F3F4F6', borderRadius: 3 }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            {uploading ? (
              <Box>
                <Typography sx={{ fontWeight: 700, color: '#111827', mb: 1 }}>
                  Envoi en cours...
                </Typography>
                <Typography sx={{ fontSize: '0.85rem', color: '#9CA3AF', mb: 3 }}>
                  Veuillez patienter pendant l'upload de vos copies et l'analyse IA.
                </Typography>
                <LinearProgress
                  sx={{
                    borderRadius: 2,
                    height: 8,
                    backgroundColor: '#EEF2FF',
                    '& .MuiLinearProgress-bar': { backgroundColor: '#4F46E5', borderRadius: 2 },
                  }}
                />
              </Box>
            ) : (
              <Box>
                <CheckCircleOutlined sx={{ fontSize: 64, color: '#10B981', mb: 2 }} />
                <Typography sx={{ fontSize: '1.3rem', fontWeight: 800, color: '#111827', mb: 1 }}>
                  Analyse terminée avec succès !
                </Typography>
                
                {rapport && (
                  <Card variant="outlined" sx={{ my: 3, p: 2, textAlign: 'left', borderRadius: 2, backgroundColor: '#FAFAFA' }}>
                    <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 700, mb: 2, color: '#111827' }}>
                      Résumé des résultats
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Matière</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: '#374151' }}>
                          {form.matiere}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Date d'examen</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: '#374151' }}>
                          {form.dateExamen}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Copies analysées</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#374151' }}>
                          {rapport.nombreCopiesAnalysees || files.length}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Paires comparées</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#374151' }}>
                          {rapport.nombrePairesComparees || 0}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Paires à risque</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: (rapport.nombrePairesArisque > 0) ? '#EF4444' : '#10B981' }}>
                          {rapport.nombrePairesArisque || 0}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography sx={{ fontSize: '0.8rem', color: '#6B7280' }}>Similarité Max</Typography>
                        <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#F59E0B' }}>
                          {rapport.similariteMaximale ? `${rapport.similariteMaximale}%` : 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                    {rapport.details && rapport.details.length > 0 && (
                      <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #E5E7EB' }}>
                         <Typography variant="h6" sx={{ fontSize: '0.9rem', fontWeight: 700, mb: 1, color: '#111827' }}>
                           Paires signalées
                         </Typography>
                         {rapport.details.map((d, i) => (
                           <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                              <Typography sx={{ fontSize: '0.85rem', color: '#374151' }}>
                                {d.etudiant1} ↔ {d.etudiant2}
                              </Typography>
                              <Chip label={`${d.similarite}% - ${d.statut}`} size="small" color={d.similarite >= 80 ? "error" : "warning"} sx={{ fontSize: '0.7rem', height: 20 }} />
                           </Box>
                         ))}
                      </Box>
                    )}
                  </Card>
                )}

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Button
                    variant="outlined"
                    sx={{ borderRadius: 2, fontWeight: 600, borderColor: '#E5E7EB', color: '#374151' }}
                    onClick={() => { setActiveStep(0); setFiles([]); setForm({ titre: '', description: '', matiere: '', dateExamen: '', dureeMinutes: 60 }); setUploaded(false); setExamenId(null); setRapport(null); }}
                  >
                    Nouvelle soumission
                  </Button>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation buttons */}
      {activeStep < 2 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            disabled={activeStep === 0}
            onClick={() => setActiveStep((s) => s - 1)}
            startIcon={<ArrowBackOutlined />}
            sx={{ borderRadius: 2, fontWeight: 600, color: '#6B7280' }}
          >
            Retour
          </Button>
          <Button
            variant="contained" disableElevation
            disabled={!canNext}
            onClick={handleNextStep}
            endIcon={<ArrowForwardOutlined />}
            sx={{ borderRadius: 2, fontWeight: 600, backgroundColor: '#111827', px: 3, '&:hover': { backgroundColor: '#1F2937' }, '&:disabled': { backgroundColor: '#F3F4F6', color: '#D1D5DB' } }}
          >
            {activeStep === 1 ? 'Soumettre' : 'Suivant'}
          </Button>
        </Box>
      )}
    </Box>
  );
}

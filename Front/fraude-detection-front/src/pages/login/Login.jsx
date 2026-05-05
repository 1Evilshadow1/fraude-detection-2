import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  School as SchoolIcon,
  Visibility,
  VisibilityOff,
  EmailOutlined,
  LockOutlined,
  AdminPanelSettingsOutlined,
  PersonOutlined,
} from '@mui/icons-material';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const userData = await login(email, password, role);
      if (userData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/enseignant/upload');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#F8F9FB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '-30%',
          right: '-10%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-20%',
          left: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
        },
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 1.5,
              boxShadow: '0 8px 24px rgba(79,70,229,0.4)',
            }}
          >
            <SchoolIcon sx={{ color: '#fff', fontSize: 26 }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.3rem', color: '#111827', lineHeight: 1.1, letterSpacing: '-0.5px' }}>
              ExamGuard AI
            </Typography>
            <Typography sx={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 500 }}>
              Détection de similarité
            </Typography>
          </Box>
        </Box>

        <Card
          elevation={0}
          sx={{
            borderRadius: 4,
            p: 4,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 12px 40px rgba(0,0,0,0.06)',
            border: '1px solid #F3F4F6',
          }}
        >
          <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: '#111827', mb: 0.5, textAlign: 'center' }}>
            Connexion
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mb: 3.5, textAlign: 'center' }}>
            Accédez à votre espace personnalisé
          </Typography>

          {/* Role selector */}
          <Box sx={{ display: 'flex', gap: 1.5, mb: 3.5 }}>
            {[
              { val: 'admin', label: 'Administrateur', icon: <AdminPanelSettingsOutlined sx={{ fontSize: 18 }} /> },
              { val: 'enseignant', label: 'Enseignant', icon: <PersonOutlined sx={{ fontSize: 18 }} /> },
            ].map((r) => (
              <Box
                key={r.val}
                onClick={() => setRole(r.val)}
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0.5,
                  p: 1.5,
                  border: role === r.val ? '2px solid #4F46E5' : '2px solid #F3F4F6',
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  backgroundColor: role === r.val ? '#EEF2FF' : '#FAFAFA',
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
                }}
              >
                <Box sx={{ color: role === r.val ? '#4F46E5' : '#9CA3AF' }}>{r.icon}</Box>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: role === r.val ? '#4F46E5' : '#6B7280' }}>
                  {r.label}
                </Typography>
              </Box>
            ))}
          </Box>

          <form onSubmit={handleLogin}>
            <Box sx={{ mb: 2.5 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.75 }}>
                Adresse email
              </Typography>
              <TextField
                fullWidth
                placeholder={role === 'admin' ? 'admin@examguard.ai' : 'prenom.nom@univ.dz'}
                variant="outlined"
                size="small"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined sx={{ color: '#9CA3AF', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' }, '&:hover fieldset': { borderColor: '#D1D5DB' }, '&.Mui-focused fieldset': { borderColor: '#4F46E5' } },
                }}
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', mb: 0.75 }}>
                Mot de passe
              </Typography>
              <TextField
                fullWidth
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                variant="outlined"
                size="small"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: '#9CA3AF', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPassword((s) => !s)} edge="end">
                        {showPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2, backgroundColor: '#F9FAFB', '& fieldset': { borderColor: '#E5E7EB' }, '&:hover fieldset': { borderColor: '#D1D5DB' }, '&.Mui-focused fieldset': { borderColor: '#4F46E5' } },
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <input type="checkbox" id="remember" style={{ accentColor: '#4F46E5', marginRight: '8px' }} />
                <Typography component="label" htmlFor="remember" sx={{ fontSize: '0.8rem', color: '#6B7280', cursor: 'pointer' }}>
                  Se souvenir de moi
                </Typography>
              </Box>
              <MuiLink href="#" underline="hover" sx={{ color: '#4F46E5', fontWeight: 600, fontSize: '0.8rem' }}>
                Mot de passe oublié ?
              </MuiLink>
            </Box>

            {error && (
              <Typography sx={{ fontSize: '0.8rem', color: '#EF4444', mb: 2, textAlign: 'center' }}>{error}</Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disableElevation
              sx={{
                py: 1.4,
                fontSize: '0.95rem',
                fontWeight: 700,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                boxShadow: '0 4px 16px rgba(79,70,229,0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4338CA, #6D28D9)',
                  boxShadow: '0 6px 20px rgba(79,70,229,0.5)',
                },
              }}
            >
              Se connecter
            </Button>
          </form>
        </Card>

        <Typography sx={{ textAlign: 'center', mt: 3, fontSize: '0.78rem', color: '#475569' }}>
          © 2026 ExamGuard AI — Tous droits réservés
        </Typography>
      </Box>
    </Box>
  );
}

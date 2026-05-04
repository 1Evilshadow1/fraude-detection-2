import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  IconButton,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  UploadFileOutlined,
  SearchOutlined,
  AssessmentOutlined,
  BlockOutlined,
  PersonOutlined,
  School as SchoolIcon,
  LogoutOutlined,
  MenuOpen,
  Menu as MenuIcon,
  NotificationsOutlined,
} from '@mui/icons-material';

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;

const navItems = [
  { label: 'Soumettre un examen', icon: <UploadFileOutlined />, path: '/enseignant/upload' },
  { label: 'Analyse en cours', icon: <SearchOutlined />, path: '/enseignant/analyse' },
  { label: 'Rapports', icon: <AssessmentOutlined />, path: '/enseignant/rapport' },
  { label: 'Liste Noire', icon: <BlockOutlined />, path: '/enseignant/liste-noire' },
  { label: 'Mon Profil', icon: <PersonOutlined />, path: '/enseignant/profil' },
];

export default function EnseignantLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const drawerWidth = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8F9FB' }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          transition: 'width 0.25s ease',
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#0F172A',
            color: '#fff',
            border: 'none',
            overflowX: 'hidden',
            transition: 'width 0.25s ease',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Logo */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: collapsed ? 1.5 : 2.5,
            py: 2.5,
            minHeight: 64,
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <SchoolIcon sx={{ color: '#fff', fontSize: 22 }} />
          </Box>
          {!collapsed && (
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff', lineHeight: 1.2 }}>
                ExamGuard
              </Typography>
              <Typography sx={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 500 }}>
                Espace Enseignant
              </Typography>
            </Box>
          )}
        </Box>

        <Divider sx={{ borderColor: '#1E293B', mx: 2 }} />

        {/* Navigation */}
        <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Tooltip key={item.path} title={collapsed ? item.label : ''} placement="right">
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    sx={{
                      borderRadius: '10px',
                      px: collapsed ? 1.5 : 2,
                      py: 1.2,
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      backgroundColor: active ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                      '&:hover': {
                        backgroundColor: active
                          ? 'rgba(99, 102, 241, 0.2)'
                          : 'rgba(255,255,255,0.05)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: active ? '#A5B4FC' : '#64748B',
                        minWidth: collapsed ? 0 : 40,
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          fontWeight: active ? 600 : 400,
                          color: active ? '#E0E7FF' : '#94A3B8',
                        }}
                      />
                    )}
                    {active && !collapsed && (
                      <Box
                        sx={{
                          width: 4,
                          height: 20,
                          borderRadius: 2,
                          backgroundColor: '#818CF8',
                          ml: 1,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>

        <Divider sx={{ borderColor: '#1E293B', mx: 2 }} />

        {/* User profile */}
        <Box
          sx={{
            px: collapsed ? 1.5 : 2.5,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              fontSize: '0.75rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.avatar || 'EN'}
          </Avatar>
          {!collapsed && (
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
              <Typography
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#F1F5F9',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.nom || 'Enseignant'}
              </Typography>
              <Typography sx={{ fontSize: '0.7rem', color: '#64748B' }}>
                {user?.email || ''}
              </Typography>
            </Box>
          )}
          <Tooltip title="Déconnexion" placement="right">
            <IconButton onClick={handleLogout} sx={{ color: '#64748B', '&:hover': { color: '#EF4444' } }}>
              <LogoutOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Drawer>

      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Header */}
        <Box
          sx={{
            height: 64,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#fff',
            borderBottom: '1px solid #F1F5F9',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <IconButton
            onClick={() => setCollapsed((c) => !c)}
            sx={{ color: '#64748B' }}
            size="small"
          >
            {collapsed ? <MenuIcon /> : <MenuOpen />}
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton size="small" sx={{ color: '#64748B' }}>
              <NotificationsOutlined />
            </IconButton>
            <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', fontSize: '0.75rem', fontWeight: 700, ml: 1 }}>
              {user?.avatar || 'EN'}
            </Avatar>
          </Box>
        </Box>

        {/* Page content */}
        <Box sx={{ flexGrow: 1, p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

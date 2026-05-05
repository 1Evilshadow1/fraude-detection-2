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
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  DashboardOutlined,
  PeopleOutlined,
  School as SchoolIcon,
  LogoutOutlined,
  MenuOpen,
  Menu as MenuIcon,
  NotificationsOutlined,
  Settings,
  ClassOutlined,
} from '@mui/icons-material';

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;

const navItems = [
  { label: 'Dashboard', icon: <DashboardOutlined />, path: '/admin/dashboard' },
  { label: 'Comptes enseignants', icon: <PeopleOutlined />, path: '/admin/comptes' },
  { label: 'Matières', icon: <ClassOutlined />, path: '/admin/matieres' },
  { label: 'Comptes étudiants', icon: <SchoolIcon />, path: '/admin/etudiant' },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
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
        variant={isMobile ? 'temporary' : 'permanent'}
        open={!collapsed}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          transition: 'width 0.25s ease',
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#111827',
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
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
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
              <Typography sx={{ fontSize: '0.7rem', color: '#6B7280', fontWeight: 500 }}>
                Administration
              </Typography>
            </Box>
          )}
        </Box>

        <Divider sx={{ borderColor: '#1F2937', mx: 2 }} />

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
                      backgroundColor: active ? 'rgba(79, 70, 229, 0.15)' : 'transparent',
                      '&:hover': {
                        backgroundColor: active
                          ? 'rgba(79, 70, 229, 0.2)'
                          : 'rgba(255,255,255,0.05)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: active ? '#818CF8' : '#9CA3AF',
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
                          color: active ? '#E0E7FF' : '#D1D5DB',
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
                        }}
                      />
                    )}
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>

        <Divider sx={{ borderColor: '#1F2937', mx: 2 }} />

        {/* User profile at bottom */}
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
              backgroundColor: '#4F46E5',
              fontSize: '0.75rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.avatar || 'AD'}
          </Avatar>
          {!collapsed && (
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
              <Typography
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#F9FAFB',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.nom || 'Administrateur'}
              </Typography>
              <Typography sx={{ fontSize: '0.7rem', color: '#6B7280' }}>
                {user?.email || 'admin@examguard.ai'}
              </Typography>
            </Box>
          )}
          <Tooltip title="Déconnexion" placement="right">
            <IconButton onClick={handleLogout} sx={{ color: '#6B7280', '&:hover': { color: '#EF4444' } }}>
              <LogoutOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Drawer>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Top Header */}
        <Box
          sx={{
            height: 64,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#fff',
            borderBottom: '1px solid #F3F4F6',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <IconButton
            onClick={() => setCollapsed((c) => !c)}
            sx={{ color: '#6B7280' }}
            size="small"
          >
            {collapsed ? <MenuIcon /> : <MenuOpen />}
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton size="small" sx={{ color: '#6B7280' }}>
              <NotificationsOutlined />
            </IconButton>
            <IconButton size="small" sx={{ color: '#6B7280' }}>
              <Settings />
            </IconButton>
            <Avatar sx={{ width: 34, height: 34, backgroundColor: '#4F46E5', fontSize: '0.75rem', fontWeight: 700, ml: 1 }}>
              {user?.avatar || 'AD'}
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

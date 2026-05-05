import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  Chip,
} from '@mui/material';
import {
  PeopleOutlined,
  AssignmentOutlined,
  WarningAmberOutlined,
  CheckCircleOutlined,
  TrendingUp,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// ─── Mock data ───────────────────────────────────────────────────────────────
const kpiData = [
  {
    title: 'Total Enseignants',
    value: '24',
    sub: '+3 ce mois',
    icon: <PeopleOutlined />,
    color: '#4F46E5',
    bg: '#EEF2FF',
  },
  {
    title: 'Examens Analysés',
    value: '187',
    sub: '+12 cette semaine',
    icon: <AssignmentOutlined />,
    color: '#0EA5E9',
    bg: '#E0F2FE',
  },
  {
    title: 'Cas de Fraude Détectés',
    value: '34',
    sub: '18.2% du total',
    icon: <WarningAmberOutlined />,
    color: '#EF4444',
    bg: '#FEF2F2',
  },
  {
    title: 'Taux de Conformité',
    value: '81.8%',
    sub: 'Copies valides',
    icon: <CheckCircleOutlined />,
    color: '#10B981',
    bg: '#ECFDF5',
  },
];

const barData = [
  { mois: 'Jan', examens: 12, fraudes: 2 },
  { mois: 'Fév', examens: 19, fraudes: 5 },
  { mois: 'Mar', examens: 25, fraudes: 4 },
  { mois: 'Avr', examens: 31, fraudes: 7 },
  { mois: 'Mai', examens: 22, fraudes: 3 },
  { mois: 'Juin', examens: 40, fraudes: 8 },
  { mois: 'Juil', examens: 38, fraudes: 5 },
];

const pieData = [
  { name: 'Similitude élevée (>80%)', value: 34, color: '#EF4444' },
  { name: 'Similitude moyenne (50-80%)', value: 52, color: '#F59E0B' },
  { name: 'Similitude faible (<50%)', value: 101, color: '#10B981' },
];

const recentActivity = [
  { teacher: 'Dr. Amina Benali', module: 'Mathématiques L2', copies: 45, flagged: 6, date: 'Aujourd\'hui' },
  { teacher: 'Prof. Karim Ouali', module: 'Algorithmique M1', copies: 38, flagged: 2, date: 'Hier' },
  { teacher: 'Dr. Sarah Meziane', module: 'Bases de données L3', copies: 52, flagged: 10, date: 'Il y a 2j' },
  { teacher: 'Prof. Omar Brahimi', module: 'Réseaux M2', copies: 29, flagged: 1, date: 'Il y a 3j' },
  { teacher: 'Dr. Leila Mansouri', module: 'Analyse numérique L2', copies: 23, flagged: 0, date: 'Il y a 4j' },
];

// ─── Subcomponents ────────────────────────────────────────────────────────────
function KPICard({ title, value, sub, icon, color, bg }) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid #F3F4F6',
        borderRadius: 3,
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, color: '#6B7280', mb: 1 }}>
              {title}
            </Typography>
            <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: '#111827', lineHeight: 1 }}>
              {value}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
              <TrendingUp sx={{ fontSize: 14, color: '#10B981' }} />
              <Typography sx={{ fontSize: '0.75rem', color: '#6B7280' }}>{sub}</Typography>
            </Box>
          </Box>
          <Avatar sx={{ backgroundColor: bg, color, width: 48, height: 48, borderRadius: '12px' }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}

function SectionCard({ title, subtitle, children }) {
  return (
    <Card
      elevation={0}
      sx={{ border: '1px solid #F3F4F6', borderRadius: 3, height: '100%' }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 700, color: '#111827', mb: 0.5 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ fontSize: '0.78rem', color: '#9CA3AF', mb: 2.5 }}>
            {subtitle}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  return (
    <Box>
      {/* Page title */}
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827' }}>
          Tableau de bord
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#6B7280', mt: 0.5 }}>
          Vue d'ensemble de la détection de similarité — Année 2025-2026
        </Typography>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpiData.map((kpi) => (
          <Grid item xs={12} sm={6} lg={3} key={kpi.title}>
            <KPICard {...kpi} />
          </Grid>
        ))}
      </Grid>

      {/* Charts row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Bar Chart */}
        <Grid item xs={12} md={7}>
          <SectionCard
            title="Activité mensuelle"
            subtitle="Examens analysés vs cas de fraude détectés"
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData} barSize={14} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="examens" fill="#4F46E5" radius={[4, 4, 0, 0]} name="Examens" />
                <Bar dataKey="fraudes" fill="#EF4444" radius={[4, 4, 0, 0]} name="Fraudes" />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </Grid>

        {/* Pie Chart */}
        <Grid item xs={12} md={5}>
          <SectionCard
            title="Distribution des similarités"
            subtitle="Répartition par niveau de risque"
          >
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </SectionCard>
        </Grid>
      </Grid>

      {/* Recent activity */}
      <SectionCard
        title="Activité récente"
        subtitle="Derniers examens soumis par les enseignants"
      >
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Enseignant', 'Module', 'Copies', 'Cas signalés', 'Taux', 'Date'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '8px 12px',
                      textAlign: 'left',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#9CA3AF',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderBottom: '1px solid #F3F4F6',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((row, i) => {
                const rate = Math.round((row.flagged / row.copies) * 100);
                return (
                  <tr
                    key={i}
                    style={{ borderBottom: '1px solid #F9FAFB' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '14px 12px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            backgroundColor: '#EEF2FF',
                            color: '#4F46E5',
                          }}
                        >
                          {row.teacher.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </Avatar>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>
                          {row.teacher}
                        </Typography>
                      </Box>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <Typography sx={{ fontSize: '0.85rem', color: '#374151' }}>{row.module}</Typography>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <Typography sx={{ fontSize: '0.85rem', color: '#374151', textAlign: 'center' }}>
                        {row.copies}
                      </Typography>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <Chip
                        label={row.flagged === 0 ? 'Aucun' : `${row.flagged} cas`}
                        size="small"
                        sx={{
                          backgroundColor: row.flagged === 0 ? '#ECFDF5' : row.flagged > 5 ? '#FEF2F2' : '#FFFBEB',
                          color: row.flagged === 0 ? '#10B981' : row.flagged > 5 ? '#EF4444' : '#D97706',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                        }}
                      />
                    </td>
                    <td style={{ padding: '14px 12px', minWidth: 100 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={rate}
                          sx={{
                            flexGrow: 1,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#F3F4F6',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 3,
                              backgroundColor: rate > 15 ? '#EF4444' : rate > 5 ? '#F59E0B' : '#10B981',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: '0.75rem', color: '#6B7280', whiteSpace: 'nowrap' }}>
                          {rate}%
                        </Typography>
                      </Box>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF' }}>{row.date}</Typography>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Box>
      </SectionCard>
    </Box>
  );
}

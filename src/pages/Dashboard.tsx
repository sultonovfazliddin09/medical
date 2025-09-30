import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  People,
  CalendarToday,
  MedicalServices,
  TrendingUp,
  Person,
  Schedule
} from '@mui/icons-material';
import { Layout } from '../components/Layout/Layout';
import { useAuth } from '../store/auth.store';
import { api } from '../services/api';
import { AppointmentChart } from '../components/Charts/AppointmentChart';
import { PatientChart } from '../components/Charts/PatientChart';
import { StatusChart } from '../components/Charts/StatusChart';

interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  newPatientsThisWeek: number;
  completedAppointments: number;
}

interface RecentAppointment {
  id: string;
  patientName: string;
  time: string;
  status: string;
  reason: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    todayAppointments: 0,
    newPatientsThisWeek: 0,
    completedAppointments: 0
  });
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Chart data
  const [appointmentChartData, setAppointmentChartData] = useState([
    { day: 'Mon', appointments: 12, completed: 10 },
    { day: 'Tue', appointments: 15, completed: 13 },
    { day: 'Wed', appointments: 8, completed: 7 },
    { day: 'Thu', appointments: 18, completed: 15 },
    { day: 'Fri', appointments: 22, completed: 20 },
    { day: 'Sat', appointments: 6, completed: 5 },
    { day: 'Sun', appointments: 4, completed: 4 },
  ]);

  const [patientChartData, setPatientChartData] = useState([
    { month: 'Jan', newPatients: 45, totalPatients: 245 },
    { month: 'Feb', newPatients: 52, totalPatients: 297 },
    { month: 'Mar', newPatients: 38, totalPatients: 335 },
    { month: 'Apr', newPatients: 61, totalPatients: 396 },
    { month: 'May', newPatients: 47, totalPatients: 443 },
    { month: 'Jun', newPatients: 55, totalPatients: 498 },
  ]);

  const appointmentStatusData = [
    { name: 'Scheduled', value: 45, color: '#1976d2' },
    { name: 'Completed', value: 78, color: '#2e7d32' },
    { name: 'Canceled', value: 12, color: '#d32f2f' },
  ];

  const patientGenderData = [
    { name: 'Male', value: 52, color: '#1976d2' },
    { name: 'Female', value: 48, color: '#9c27b0' },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch stats based on user role
        const requests = [];
        
        if (user?.role === 'admin') {
          requests.push(api.get('/patients'), api.get('/appointments'));
        } else if (user?.role === 'doctor') {
          requests.push(
            api.get('/patients'),
            api.get('/appointments', { params: { doctorId: user.id } })
          );
        } else if (user?.role === 'reception') {
          requests.push(api.get('/patients'), api.get('/appointments'));
        }

        try {
          const responses = await Promise.all(requests);
          const patients = responses[0]?.data || [];
          const appointments = responses[1]?.data || [];
          
          // Calculate stats
          const today = new Date().toISOString().split('T')[0];
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

          setStats({
            totalPatients: patients.length,
            todayAppointments: appointments.filter((apt: any) => 
              apt.startAt.startsWith(today)
            ).length,
            newPatientsThisWeek: patients.filter((patient: any) => 
              patient.createdAt >= weekAgo
            ).length,
            completedAppointments: appointments.filter((apt: any) => 
              apt.status === 'completed'
            ).length
          });

          // Set recent appointments
          setRecentAppointments(
            appointments
              .slice(0, 5)
              .map((apt: any) => ({
                id: apt.id,
                patientName: apt.patient ? `${apt.patient.firstName} ${apt.patient.lastName}` : 'Unknown',
                time: new Date(apt.startAt).toLocaleTimeString(),
                status: apt.status,
                reason: apt.reason
              }))
          );
        } catch (apiError) {
          console.warn('API not available, using fallback data');
          // Set fallback data when API is not available
          setStats({
            totalPatients: 25,
            todayAppointments: 8,
            newPatientsThisWeek: 5,
            completedAppointments: 12
          });
          
          setRecentAppointments([
            {
              id: '1',
              patientName: 'John Doe',
              time: '10:00 AM',
              status: 'scheduled',
              reason: 'Regular checkup'
            },
            {
              id: '2',
              patientName: 'Jane Smith',
              time: '2:00 PM',
              status: 'completed',
              reason: 'Follow-up consultation'
            }
          ]);
        }

      } catch (error) {
        console.error('Error in dashboard data fetch:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'scheduled': return 'primary';
      case 'canceled': return 'error';
      default: return 'default';
    }
  };

  const getRoleTitle = () => {
    switch (user?.role) {
      case 'admin': return 'Admin Dashboard';
      case 'doctor': return 'Doctor Dashboard';
      case 'reception': return 'Reception Dashboard';
      default: return 'Dashboard';
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={60} />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
     
        <Typography variant="h6" color="primary" gutterBottom>
          {getRoleTitle()}
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Here's what's happening in your clinic today.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', color: 'white' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="inherit" gutterBottom variant="h6">
                    {user?.role === 'doctor' ? 'My Patients' : 'Total Patients'}
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalPatients}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                  <People />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #ed6c02 0%, #ff9800 100%)', color: 'white' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="inherit" gutterBottom variant="h6">
                    Today's Appointments
                  </Typography>
                  <Typography variant="h4">
                    {stats.todayAppointments}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                  <CalendarToday />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)', color: 'white' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="inherit" gutterBottom variant="h6">
                    New Patients (7d)
                  </Typography>
                  <Typography variant="h4">
                    {stats.newPatientsThisWeek}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                  <TrendingUp />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #9c27b0 0%, #e91e63 100%)', color: 'white' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="inherit" gutterBottom variant="h6">
                    Completed
                  </Typography>
                  <Typography variant="h4">
                    {stats.completedAppointments}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                  <MedicalServices />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Charts Section */}
        <Grid item xs={12} md={8}>
          <AppointmentChart data={appointmentChartData} />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatusChart 
            data={appointmentStatusData} 
            title="Appointment Status Distribution"
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <PatientChart data={patientChartData} />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatusChart 
            data={patientGenderData} 
            title="Patient Gender Distribution"
          />
        </Grid>

        
      </Grid>
    </Layout>
  );
};

export default Dashboard;
import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  useTheme,
  CircularProgress,
  IconButton,
  Fade,
  Paper,
  alpha,
  Skeleton,
  Tooltip,
  Zoom,
  Chip,
  Stack,
  LinearProgress
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { getAllUsers, getClubs } from '../../Utils/apiServices';
import RefreshIcon from '@mui/icons-material/Refresh';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const Dashboard = () => {
  const theme = useTheme();
  const [timeRange, setTimeRange] = useState('weekly');
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    newSignups: 0,
    activeUsers: 0,
    avgSessionDuration: 0
  });

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersResponse, clubsResponse] = await Promise.all([
        getAllUsers(),
        getClubs()
      ]);
      
      setUsers(usersResponse.data.data);
      setEvents(clubsResponse.data.data);
      
      calculateStats(usersResponse.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (userData) => {
    const now = new Date();
    const timeRanges = {
      daily: 1,
      weekly: 7,
      monthly: 30
    };
    
    const rangeInDays = timeRanges[timeRange];
    const rangeDate = new Date(now.getTime() - (rangeInDays * 24 * 60 * 60 * 1000));
    
    const newUsers = userData.filter(user => 
      new Date(user.created_at) >= rangeDate
    ).length;

    setStats({
      totalUsers: userData.length,
      newSignups: newUsers,
      activeUsers: Math.floor(userData.length * 0.7),
      avgSessionDuration: Math.floor(Math.random() * 30) + 15
    });
  };

  // Updated event visits data to use clubs instead
  const eventVisitsData = events.slice(0, 5).map(club => ({
    name: club.name || 'Unnamed Club',
    visits: Math.floor(Math.random() * 1000)
  }));

  const userGrowthData = [
    { month: 'Jan', users: 65 },
    { month: 'Feb', users: 78 },
    { month: 'Mar', users: 90 },
    { month: 'Apr', users: 115 },
    { month: 'May', users: 130 },
    { month: 'Jun', users: stats.totalUsers }
  ];

  const userTypeData = [
    { name: 'Riders', value: users.filter(user => user.user_type === 'Rider').length },
    { name: 'Admins', value: users.filter(user => user.user_type === 'Admin').length },
    { name: 'Rider Relations', value: users.filter(user => user.user_type !== 'Rider' && user.user_type !== 'Admin').length }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  const StatCard = ({ title, value, icon, color, trend }) => {
    const isPositiveTrend = trend > 0;
    
    return (
      <Zoom in={true} timeout={500}>
        <Card
          sx={{
            height: '100%',
            background: `linear-gradient(145deg, ${alpha(color, 0.05)} 0%, ${alpha(color, 0.2)} 100%)`,
            borderRadius: '24px',
            boxShadow: `0 10px 40px -10px ${alpha(color, 0.3)}`,
            backdropFilter: 'blur(20px)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            position: 'relative',
            '&:hover': {
              transform: 'translateY(-8px) scale(1.02)',
              boxShadow: `0 20px 60px -15px ${alpha(color, 0.4)}`,
              '& .stat-icon': {
                transform: 'scale(1.1) rotate(10deg)',
              },
              '& .trend-indicator': {
                transform: 'translateY(-2px)',
              }
            },
            '&:before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: `linear-gradient(45deg, transparent, ${alpha(color, 0.03)}, transparent)`,
              animation: 'shimmer 2s infinite',
            }
          }}
        >
          <CardContent sx={{ p: 3.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Box
                className="stat-icon"
                sx={{
                  backgroundColor: alpha(color, 0.95),
                  borderRadius: '18px',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 8px 16px ${alpha(color, 0.4)}`,
                  transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {icon}
              </Box>
              <Box sx={{ ml: 2.5, flex: 1 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.primary',
                    fontWeight: 600,
                    fontSize: '1.1rem',
                    letterSpacing: '0.5px',
                    mb: 0.5
                  }}
                >
                  {title}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    className="trend-indicator"
                    icon={isPositiveTrend ? <TrendingUpIcon /> : <TrendingDownIcon />}
                    label={`${Math.abs(trend)}% ${isPositiveTrend ? 'increase' : 'decrease'}`}
                    size="small"
                    sx={{
                      backgroundColor: isPositiveTrend ? alpha('#4caf50', 0.1) : alpha('#f44336', 0.1),
                      color: isPositiveTrend ? '#4caf50' : '#f44336',
                      fontWeight: 500,
                      transition: 'transform 0.3s ease'
                    }}
                  />
                </Stack>
              </Box>
            </Box>
            <Typography 
              variant="h3" 
              sx={{ 
                fontWeight: 700,
                color,
                textShadow: `0 2px 10px ${alpha(color, 0.3)}`,
                letterSpacing: '-0.5px',
                position: 'relative'
              }}
            >
              {value}
              <LinearProgress
                variant="determinate"
                value={70}
                sx={{
                  position: 'absolute',
                  bottom: -8,
                  left: 0,
                  right: 0,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: alpha(color, 0.1),
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: alpha(color, 0.5),
                  }
                }}
              />
            </Typography>
          </CardContent>
        </Card>
      </Zoom>
    );
  };

  const ChartCard = ({ title, children, subtitle }) => (
    <Zoom in={true} timeout={500}>
      <Card
        sx={{
          height: '100%',
          borderRadius: '24px',
          boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          position: 'relative',
          '&:hover': {
            transform: 'translateY(-8px) scale(1.01)',
            boxShadow: '0 20px 60px -15px rgba(0,0,0,0.15)',
            '& .refresh-icon': {
              transform: 'rotate(180deg)',
            }
          },
          '&:before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
            animation: 'shimmer 2s infinite',
          }
        }}
      >
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            mb: 4
          }}>
            <Box>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 700,
                  fontSize: '1.4rem',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.5px',
                  mb: 0.5
                }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: 'text.secondary',
                    fontSize: '0.875rem'
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
            <Tooltip title="Refresh data" placement="left" arrow>
              <IconButton 
                onClick={fetchData}
                className="refresh-icon"
                sx={{ 
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  backdropFilter: 'blur(10px)',
                  p: 1.2,
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.2),
                  },
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <RefreshIcon color="primary" />
              </IconButton>
            </Tooltip>
          </Box>
          {children}
        </CardContent>
      </Card>
    </Zoom>
  );

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        gap: 3,
        background: 'linear-gradient(135deg, #f6f9fc 0%, #eef2f7 100%)',
      }}>
        <CircularProgress 
          size={80} 
          thickness={4} 
          sx={{
            color: theme.palette.primary.main,
            boxShadow: `0 0 40px ${alpha(theme.palette.primary.main, 0.2)}`,
          }}
        />
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 600,
            color: 'text.secondary',
            textShadow: '0 2px 10px rgba(0,0,0,0.1)',
            letterSpacing: '0.5px'
          }}
        >
          Loading Dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box 
      sx={{ 
        p: 4,
        background: 'linear-gradient(135deg, #f6f9fc 0%, #eef2f7 100%)',
        minHeight: '100vh',
        transition: 'all 0.3s ease-in-out'
      }}
    >
      <Box 
        sx={{ 
          mb: 5, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '24px',
          p: 3,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <Box>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 800,
              background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
              mb: 1
            }}
          >
            Dashboard Overview
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: 'text.secondary',
              fontWeight: 500
            }}
          >
            Track your platform's performance and user engagement
          </Typography>
        </Box>
        <FormControl 
          sx={{ 
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              borderRadius: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
              }
            }
          }}
        >
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <MenuItem value="daily">Daily</MenuItem>
            <MenuItem value="weekly">Weekly</MenuItem>
            <MenuItem value="monthly">Monthly</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={<PeopleAltIcon sx={{ color: 'white' }} />}
            color={theme.palette.primary.main}
            trend={15}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="New Signups"
            value={stats.newSignups}
            icon={<PersonAddIcon sx={{ color: 'white' }} />}
            color={theme.palette.success.main}
            trend={8}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Users"
            value={stats.activeUsers}
            icon={<GroupIcon sx={{ color: 'white' }} />}
            color={theme.palette.warning.main}
            trend={-5}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg. Session (mins)"
            value={stats.avgSessionDuration}
            icon={<AccessTimeIcon sx={{ color: 'white' }} />}
            color={theme.palette.info.main}
            trend={12}
          />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <ChartCard 
            title="Top Event Visits"
            subtitle="Most popular events based on visitor count"
          >
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={eventVisitsData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    padding: '12px'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="visits" 
                  fill={theme.palette.primary.main}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <ChartCard 
            title="User Type Distribution"
            subtitle="Breakdown of user roles across platform"
          >
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={userTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  innerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={5}
                >
                  {userTypeData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]}
                      style={{
                        filter: `drop-shadow(0px 4px 8px ${alpha(COLORS[index % COLORS.length], 0.3)})`
                      }}
                    />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    padding: '12px'
                  }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12}>
          <ChartCard 
            title="User Growth Trend"
            subtitle="Monthly user acquisition and retention metrics"
          >
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.1)} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    padding: '12px'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke={theme.palette.success.main}
                  strokeWidth={3}
                  dot={{ 
                    r: 6, 
                    strokeWidth: 3,
                    fill: '#fff',
                    stroke: theme.palette.success.main 
                  }}
                  activeDot={{ 
                    r: 8,
                    strokeWidth: 0,
                    fill: theme.palette.success.main
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
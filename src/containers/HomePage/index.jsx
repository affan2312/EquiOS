import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getRiderResults } from "../../utils/apiServices";
import { Box, Typography, Grid, Paper, Card, CardContent } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GenericTable from "../../components/GenericTable";
import Avatar from '@mui/material/Avatar';
import { styled } from '@mui/material/styles';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: 16,
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  background: 'linear-gradient(145deg, #ffffff 0%, #f9fafb 100%)',
}));

const StatsCard = styled(Card)(({ theme }) => ({
  height: '100%',
  textAlign: 'center',
  padding: theme.spacing(2),
  borderRadius: 12,
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-4px)',
  },
}));

const HomePage = () => {
  // const { riderId } = useParams();
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState([]);
  const [medals, setMedals] = useState({ gold: 0, silver: 0, bronze: 0 });
  const [userProfile, setUserProfile] = useState({});

  const riderId = JSON.parse(localStorage.getItem("user")).id;
  useEffect(() => {
    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem("user"));
    setUserProfile(userData);
    
    const fetchResults = async () => {
      try {
        
        const response = await getRiderResults(riderId);
        setResults(response.data.data);
        processStats(response.data.data);
        calculateMedals(response.data.data);

      } catch (error) {
        console.error("Error fetching rider results:", error);
      }
    };

    fetchResults();
  }, [riderId]);


  const calculateMedals = (data) => {
    const medalCount = {
      gold: 0,
      silver: 0,
      bronze: 0,
    };

    data.forEach((result) => {
      if (result.rank === 1) medalCount.gold++;
      if (result.rank === 2) medalCount.silver++;
      if (result.rank === 3) medalCount.bronze++;
    });

    setMedals(medalCount);
  };

  const processStats = (data) => {
    const heightStats = {};

    data.forEach((result) => {
      if (result.categoryName) {
        if (!heightStats[result.categoryName]) {
          heightStats[result.categoryName] = {
            total: 0,
            cleared: 0,
          };
        }
        heightStats[result.categoryName].total += 1;
        if (result.cleared) {
          heightStats[result.categoryName].cleared += 1;
        }
      }
    });

    const processedStats = Object.entries(heightStats).map(
      ([height, stats]) => ({
        height,
        initialRounds: stats.total,
        clearRounds: stats.cleared,
        clearRate: `${Math.round((stats.cleared / stats.total) * 100)}%`,
      })
    );

    setStats(processedStats);
  };

  const columns = [
    {
      label: "Height",
      field: "height",
    },
    {
      label: "Initial rounds",
      field: "initialRounds",
    },
    {
      label: "Clear rounds",
      field: "clearRounds",
    },
    {
      label: "Clear rate",
      field: "clearRate",
    },
  ];

  const mobileConfig = [
    {
      label: "Height",
      field: "height",
    },
    {
      label: "Initial rounds",
      field: "initialRounds",
    },
    {
      label: "Clear rounds",
      field: "clearRounds",
    },
    {
      label: "Clear rate",
      field: "clearRate",
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
      <StyledPaper elevation={0} sx={{ mb: 4 }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <Avatar
              src={userProfile.profile_picture}
              alt={userProfile.name}
              sx={{
                width: 180,
                height: 180,
                margin: 'auto',
                border: '4px solid white',
                boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
              }}
            />
          </Grid>
          <Grid item xs={12} md={9}>
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 600 }}>
              {userProfile.name}
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              {userProfile.email}
            </Typography>
            {userProfile.age && (
              <Typography variant="body1" color="text.secondary">
                Age: {userProfile.age}
              </Typography>
            )}
          </Grid>
        </Grid>
      </StyledPaper>

      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
        Achievements
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <StatsCard>
            <CardContent>
              <EmojiEventsIcon sx={{ color: "#FFD700", fontSize: 56, mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {medals.gold}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Gold Medals
              </Typography>
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatsCard>
            <CardContent>
              <EmojiEventsIcon sx={{ color: "#C0C0C0", fontSize: 56, mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {medals.silver}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Silver Medals
              </Typography>
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatsCard>
            <CardContent>
              <EmojiEventsIcon sx={{ color: "#CD7F32", fontSize: 56, mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {medals.bronze}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Bronze Medals
              </Typography>
            </CardContent>
          </StatsCard>
        </Grid>
      </Grid>

      <StyledPaper elevation={0}>
        <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
          Performance Stats
        </Typography>
        <GenericTable
          columns={columns}
          data={stats}
          mobileConfig={mobileConfig}
        />
      </StyledPaper>
    </Box>
  );
};

export default HomePage;

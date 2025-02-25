import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getRiderResults } from "../../utils/apiServices";
import { Box, Typography, Grid, Paper, Card, CardContent } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GenericTable from "../../components/GenericTable";
import Avatar from '@mui/material/Avatar';
import { styled } from '@mui/material/styles';
import { updateUser,uploadImage } from "../../utils/apiServices";


const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: 16,
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  background: 'linear-gradient(145deg, #ffffff 0%, #f9fafb 100%)',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(2),
  }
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
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(1),
  }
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

  const handleImageUpload = async (e) => {
    try {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('pdf', file);
      const imageResponse = await uploadImage(formData);
      const imageUrl = imageResponse.data.file[0];

      // Update user profile with new image URL
      const updateResponse = await updateUser({
        id: userProfile.id,
        profile_picture: imageUrl
      });

      // Update local state and localStorage
      const updatedUserData = {
        ...userProfile,
        profile_picture: imageUrl
      };
      setUserProfile(updatedUserData);
      localStorage.setItem("user", JSON.stringify(updatedUserData));
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, margin: '0 auto' }}>
      {/* Desktop View */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <StyledPaper elevation={0} sx={{ mb: 4 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                id="profile-image-upload"
                onChange={handleImageUpload}
              />
              <label htmlFor="profile-image-upload">
                <Avatar
                  src={userProfile.profile_picture}
                  alt={userProfile.name}
                  sx={{
                    width: 180,
                    height: 180,
                    margin: 'auto',
                    border: '4px solid white',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
                    cursor: 'pointer'
                  }}
                />
              </label>
            </Grid>
            <Grid item xs={12} md={9}>
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 600 }}>
                {userProfile.user_id}
              </Typography>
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

        {/* Rest of desktop view remains unchanged */}
        <StyledPaper elevation={0} sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            Achievements
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Existing medal cards */}
            <Grid item xs={12}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center',
                gap: 3,
                mt: 2 
              }}>
                <Box sx={{ textAlign: 'center' }}>
                  <EmojiEventsIcon sx={{ color: "#FFD700", fontSize: 40 }} />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {medals.gold}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Gold
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <EmojiEventsIcon sx={{ color: "#C0C0C0", fontSize: 40 }} />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {medals.silver}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Silver
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <EmojiEventsIcon sx={{ color: "#CD7F32", fontSize: 40 }} />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {medals.bronze}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Bronze
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </StyledPaper>
      </Box>

      {/* Mobile View */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        <StyledPaper elevation={0} sx={{ mb: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              id="profile-image-upload"
              onChange={handleImageUpload}
            />
            <label htmlFor="profile-image-upload">
              <Avatar
                src={userProfile.profile_picture}
                alt={userProfile.name}
                sx={{
                  width: 120,
                  height: 120,
                  margin: 'auto',
                  border: '4px solid white',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
                  cursor: 'pointer'
                }}
              />
            </label>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              {userProfile.user_id}
            </Typography>
            <Typography variant="h5" sx={{ 
              mt: 2,
              fontWeight: 600,
            }}>
              {userProfile.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              {userProfile.email}
            </Typography>
            {userProfile.age && (
              <Typography variant="body2" color="text.secondary">
                Age: {userProfile.age}
              </Typography>
            )}

            {/* Mobile Medals Section */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center',
              gap: 3,
              mt: 3
            }}>
              <Box sx={{ textAlign: 'center' }}>
                <EmojiEventsIcon sx={{ color: "#FFD700", fontSize: 32 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {medals.gold}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Gold
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <EmojiEventsIcon sx={{ color: "#C0C0C0", fontSize: 32 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {medals.silver}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Silver
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <EmojiEventsIcon sx={{ color: "#CD7F32", fontSize: 32 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {medals.bronze}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Bronze
                </Typography>
              </Box>
            </Box>
          </Box>
        </StyledPaper>
      </Box>

      {/* Performance Stats Section (shown on both mobile and desktop) */}
      <StyledPaper elevation={0}>
        <Typography variant="h4" gutterBottom sx={{ 
          mb: 3, 
          fontWeight: 600,
          fontSize: { xs: '1.5rem', md: '2.125rem' },
          textAlign: { xs: 'center', md: 'left' }
        }}>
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

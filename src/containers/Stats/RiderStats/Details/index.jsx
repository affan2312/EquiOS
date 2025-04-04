import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getRiderResults } from "../../../../utils/apiServices";
import { Box, Typography, Grid, ToggleButton, ToggleButtonGroup } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GenericTable from "../../../../components/GenericTable";
import BackButton from '../../../../components/BackButton';

const RiderDetails = () => {
  const { riderId } = useParams();
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState([]);
  const [medals, setMedals] = useState({ gold: 0, silver: 0, bronze: 0 });
  const [discipline, setDiscipline] = useState('jumping');
  const [placementDiscipline, setPlacementDiscipline] = useState('jumping');

  useEffect(() => {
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
      // Convert rank to number and check if it's a valid number
      const rank = parseInt(result.rank);
      if (!isNaN(rank)) { // Only count if rank is a valid number
        if (rank === 1) medalCount.gold++;
        if (rank === 2) medalCount.silver++;
        if (rank === 3) medalCount.bronze++;
      }
    });

    setMedals(medalCount);
  };

  const processStats = (data) => {
    const jumpingStats = {};
    const dressageStats = {};
    const placementStats = {
      jumping: {},
      dressage: {}
    };

    data.forEach((result) => {
      const isJumping = result.eventType === 'Jumping';
      const categoryName = result.categoryName;
      
      // Skip if no category name
      if (!categoryName) return;

      // Initialize placement stats for the category
      const disciplineStats = isJumping ? placementStats.jumping : placementStats.dressage;
      if (!disciplineStats[categoryName]) {
        disciplineStats[categoryName] = {
          starts: 0,
          top10: 0,
          wins: 0
        };
      }

      // Always increment starts count regardless of rank
      disciplineStats[categoryName].starts++;

      // Process placement stats only for valid ranks
      const rank = parseInt(result.rank);
      if (!isNaN(rank)) {
        if (rank <= 10) disciplineStats[categoryName].top10++;
        if (rank === 1) disciplineStats[categoryName].wins++;
      }

      // Process jumping/dressage stats for all entries
      if (isJumping) {
        if (!jumpingStats[categoryName]) {
          jumpingStats[categoryName] = {
            total: 0,
            cleared: 0,
            scores: [],
          };
        }
        
        jumpingStats[categoryName].total += 1;
        if (result.cleared) {
          jumpingStats[categoryName].cleared += 1;
        }
      } else {
        // Dressage stats processing
        if (!dressageStats[categoryName]) {
          dressageStats[categoryName] = {
            total: 0,
            cleared: 0,
            scores: [],
          };
        }
        
        dressageStats[categoryName].total += 1;
        if (result.percentage) {
          dressageStats[categoryName].scores.push(result.percentage);
        }
      }
    });

    const processedJumpingStats = Object.entries(jumpingStats).map(
      ([height, stats]) => ({
        height,
        initialRounds: stats.total,
        clearRounds: stats.cleared,
        clearRate: `${Math.round((stats.cleared / stats.total) * 100)}%`,
      })
    );

    const processedDressageStats = Object.entries(dressageStats).map(
      ([height, stats]) => ({
        height,
        initialRounds: stats.total,
        averageScore: `${Math.round(stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length)}%`,
        bestScore: `${Math.max(...stats.scores)}%`,
      })
    );

    // Process placement stats into array format
    const processedPlacementStats = {
      jumping: Object.entries(placementStats.jumping).map(([category, stats]) => ({
        event: category,
        starts: stats.starts,
        top10: stats.top10,
        top10Percentage: `${Math.round((stats.top10 / stats.starts) * 100) || 0}%`,
        wins: stats.wins,
        winPercentage: `${Math.round((stats.wins / stats.starts) * 100) || 0}%`,
      })),
      dressage: Object.entries(placementStats.dressage).map(([category, stats]) => ({
        event: category,
        starts: stats.starts,
        top10: stats.top10,
        top10Percentage: `${Math.round((stats.top10 / stats.starts) * 100) || 0}%`,
        wins: stats.wins,
        winPercentage: `${Math.round((stats.wins / stats.starts) * 100) || 0}%`,
      }))
    };

    setStats({ 
      jumping: processedJumpingStats, 
      dressage: processedDressageStats,
      placement: processedPlacementStats 
    });
  };

  const jumpingColumns = [
    { label: "Event", field: "height" },
    { label: "Starts", field: "initialRounds" },
    { label: "Clear rounds", field: "clearRounds" },
    { label: "Clear rate", field: "clearRate" },
  ];

  const dressageColumns = [
    { label: "Event", field: "height" },
    { label: "Starts", field: "initialRounds" },
    { label: "Average Score (%)", field: "averageScore" },
    { label: "Best Score (%)", field: "bestScore" },
  ];

  const placementColumns = [
    { label: "Event", field: "event" },
    { label: "Starts", field: "starts" },
    { 
      label: (
        <div style={{ lineHeight: '1.2' }}>
          Top 10<br />Finishes
        </div>
      ), 
      field: "top10" 
    },
    { 
      label: (
        <div style={{ lineHeight: '1.2' }}>
          Top 10<br />Finishes (%)
        </div>
      ), 
      field: "top10Percentage" 
    },
    { label: "Wins", field: "wins" },
    { 
      label: (
        <div style={{ lineHeight: '1.2' }}>
          Win<br />Percentage (%)
        </div>
      ), 
      field: "winPercentage" 
    }
  ];

  const handleDisciplineChange = (event, newDiscipline) => {
    if (newDiscipline !== null) {
      setDiscipline(newDiscipline);
    }
  };

  const handlePlacementDisciplineChange = (event, newDiscipline) => {
    if (newDiscipline !== null) {
      setPlacementDiscipline(newDiscipline);
    }
  };

  return (
    <>
      <BackButton />
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Typography 
              variant="h4" 
              gutterBottom
              sx={{
                fontSize: {
                  xs: '1.5rem',  // Smaller font size on mobile
                  sm: '2.125rem' // Default h4 size on larger screens
                }
              }}
            >
              Achievements
            </Typography>
          </Grid>
          <Grid item xs={4} sx={{ textAlign: "center" }}>
            <EmojiEventsIcon sx={{ color: "#FFD700", fontSize: 40 }} />
            <Typography variant="h6">Gold: {medals.gold}</Typography>
          </Grid>
          <Grid item xs={4} sx={{ textAlign: "center" }}>
            <EmojiEventsIcon sx={{ color: "#C0C0C0", fontSize: 40 }} />
            <Typography variant="h6">Silver: {medals.silver}</Typography>
          </Grid>
          <Grid item xs={4} sx={{ textAlign: "center" }}>
            <EmojiEventsIcon sx={{ color: "#CD7F32", fontSize: 40 }} />
            <Typography variant="h6">Bronze: {medals.bronze}</Typography>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Typography 
            variant="h4"
            sx={{
              fontSize: {
                xs: '1.5rem',
                sm: '2.125rem'
              }
            }}
          >
            Performance Stats
          </Typography>
          <ToggleButtonGroup
            value={discipline}
            exclusive
            onChange={handleDisciplineChange}
            aria-label="discipline"
            size="small"
          >
            <ToggleButton value="jumping" aria-label="jumping">
              Jumping
            </ToggleButton>
            <ToggleButton value="dressage" aria-label="dressage">
              Dressage
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {(!stats.jumping?.length && !stats.dressage?.length) ? (
          <Box sx={{ 
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
          }}>
              <img 
                  src="https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/61501211958002-empty.jpeg"
                  alt="No data found"
                  style={{
                      width: '100%',
                      maxWidth: {
                        xs: '280px',  // Smaller width on mobile
                        sm: '400px'   // Original width on larger screens
                      },
                      height: 'auto',
                      marginBottom: '16px',
                      objectFit: 'contain'  // Ensure image maintains aspect ratio
                  }}
              />
              <Typography variant="h5" align="center">
                  No data found
              </Typography>
          </Box>
        ) : (
          <>
            {discipline === 'jumping' ? (
              <GenericTable
                columns={jumpingColumns}
                data={stats.jumping || []}
                mobileConfig={jumpingColumns}
              />
            ) : (
              <GenericTable
                columns={dressageColumns}
                data={stats.dressage || []}
                mobileConfig={dressageColumns}
              />
            )}
          </>
        )}

        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Typography 
              variant="h5"
              sx={{ 
                fontSize: '1.3rem',
              }}
            >
              Placement Stats
            </Typography>
            <ToggleButtonGroup
              value={placementDiscipline}
              exclusive
              onChange={handlePlacementDisciplineChange}
              aria-label="placement-discipline"
              size="small"
            >
              <ToggleButton value="jumping" aria-label="jumping">
                Jumping
              </ToggleButton>
              <ToggleButton value="dressage" aria-label="dressage">
                Dressage
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          
          {(!stats.placement?.jumping?.length && !stats.placement?.dressage?.length) ? (
            <Box sx={{ 
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}>
              <img 
                src="https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/61501211958002-empty.jpeg"
                alt="No data found"
                style={{
                  width: '100%',
                  maxWidth: {
                    xs: '280px',  // Smaller width on mobile
                    sm: '400px'   // Original width on larger screens
                  },
                  height: 'auto',
                  marginBottom: '16px',
                  objectFit: 'contain'  // Ensure image maintains aspect ratio
                }}
              />
              <Typography variant="h5" align="center">
                No data found
              </Typography>
            </Box>
          ) : (
            <GenericTable
              columns={placementColumns}
              data={stats.placement?.[placementDiscipline] || []}
              mobileConfig={placementColumns}
            />
          )}
        </Box>
      </Box>
    </>
  );
};

export default RiderDetails;

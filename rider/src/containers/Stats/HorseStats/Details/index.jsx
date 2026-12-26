import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getHorseResults } from "../../../../utils/apiServices";
import { Box, Typography, Grid, ToggleButton, ToggleButtonGroup } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GenericTable from "../../../../components/GenericTable";
import BackButton from '../../../../components/BackButton';

const HorseDetails = () => {
  const { horseId } = useParams();
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState([]);
  const [medals, setMedals] = useState({ gold: 0, silver: 0, bronze: 0 });
  const [discipline, setDiscipline] = useState('jumping');
  const [placementDiscipline, setPlacementDiscipline] = useState('jumping');

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await getHorseResults(horseId);
        setResults(response.data.data);
        processStats(response.data.data);
        calculateMedals(response.data.data);
      } catch (error) {
        console.error("Error fetching horse results:", error);
      }
    };

    fetchResults();
  }, [horseId]);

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

    // First initialize all categories
    data.forEach((result) => {
      const categoryName = result.categoryName;
      if (!categoryName) return;

      const isJumping = result.eventType === 'Jumping';
      
      // Initialize jumping/dressage stats
      if (isJumping) {
        if (!jumpingStats[categoryName]) {
          jumpingStats[categoryName] = {
            total: 0,
            cleared: 0,
            scores: [],
          };
        }
        if (!placementStats.jumping[categoryName]) {
          placementStats.jumping[categoryName] = {
            starts: 0,
            top10: 0,
            wins: 0
          };
        }
      }
    });

    // Then process all data
    data.forEach((result) => {
      const categoryName = result.categoryName;
      if (!categoryName) return;

      const isJumping = result.eventType === 'Jumping';
      
      if (isJumping) {
        // Always update total counts
        jumpingStats[categoryName].total += 1;
        placementStats.jumping[categoryName].starts += 1;

        // Update cleared count if applicable
        if (result.cleared) {
          jumpingStats[categoryName].cleared += 1;
        }

        // Only update placement stats if rank is valid
        const rank = parseInt(result.rank);
        if (!isNaN(rank)) {
          if (rank <= 10) placementStats.jumping[categoryName].top10++;
          if (rank === 1) placementStats.jumping[categoryName].wins++;
        }
      }
    });

    // Helper function to sort heights
    const sortHeights = (heights) => {
      return Object.keys(heights).sort((a, b) => {
        const heightA = parseFloat(a.replace('m', ''));
        const heightB = parseFloat(b.replace('m', ''));
        return heightA - heightB;
      });
    };

    const processedJumpingStats = sortHeights(jumpingStats).map(
      (height) => ({
        height,
        initialRounds: jumpingStats[height].total,
        clearRounds: jumpingStats[height].cleared,
        clearRate: `${Math.round((jumpingStats[height].cleared / jumpingStats[height].total) * 100)}%`,
      })
    );

    const processedPlacementStats = {
      jumping: sortHeights(placementStats.jumping).map((category) => {
        const stats = placementStats.jumping[category];
        return {
          event: category,
          starts: stats.starts,
          top10: stats.top10,
          top10Percentage: `${Math.round((stats.top10 / stats.starts) * 100) || 0}%`,
          wins: stats.wins,
          winPercentage: `${Math.round((stats.wins / stats.starts) * 100) || 0}%`,
        };
      }),
      dressage: []
    };

    setStats({ 
      jumping: processedJumpingStats, 
      dressage: [],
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
      <BackButton style={{ marginTop: '10%' }}/>
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Typography 
              variant="h4" 
              gutterBottom
              sx={{ 
                fontSize: { 
                  xs: '1.75rem',  // Smaller on mobile
                  sm: '2.125rem'  // Default h4 size on larger screens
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

        <Box sx={{ mb: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Typography 
              variant="h4"
              sx={{ 
                fontSize: { 
                  xs: '1.75rem',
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
                        maxWidth: '400px',
                        height: 'auto',
                        marginBottom: '16px'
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
        </Box>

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
                  maxWidth: '400px',
                  height: 'auto',
                  marginBottom: '16px'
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

export default HorseDetails;

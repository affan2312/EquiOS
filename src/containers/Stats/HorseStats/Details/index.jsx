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
      if (result.rank === 1) medalCount.gold++;
      if (result.rank === 2) medalCount.silver++;
      if (result.rank === 3) medalCount.bronze++;
    });

    setMedals(medalCount);
  };

  const processStats = (data) => {
    const jumpingStats = {};
    const dressageStats = {};
    const placementStats = {
      jumping: { starts: 0, top10: 0, wins: 0 },
      dressage: { starts: 0, top10: 0, wins: 0 }
    };

    data.forEach((result) => {
      const isJumping = result.eventType === 'Jumping';
      // Update placement stats
      const disciplineStats = isJumping ? placementStats.jumping : placementStats.dressage;
      disciplineStats.starts++;
      if (result.rank <= 10) disciplineStats.top10++;
      if (result.rank === 1) disciplineStats.wins++;

      // Existing stats processing
      if (result.categoryName) {
        const statsObject = isJumping ? jumpingStats : dressageStats;

        if (!statsObject[result.categoryName]) {
          statsObject[result.categoryName] = {
            total: 0,
            cleared: 0,
            scores: [],
          };
        }
        
        statsObject[result.categoryName].total += 1;
        if (result.cleared) {
          statsObject[result.categoryName].cleared += 1;
        }
        if (result.percentage) {
          statsObject[result.categoryName].scores.push(result.percentage);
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

    const processedPlacementStats = [
      {
        event: 'Jumping',
        starts: placementStats.jumping.starts,
        top10: placementStats.jumping.top10,
        top10Percentage: `${Math.round((placementStats.jumping.top10 / placementStats.jumping.starts) * 100) || 0}%`,
        wins: placementStats.jumping.wins,
        winPercentage: `${Math.round((placementStats.jumping.wins / placementStats.jumping.starts) * 100) || 0}%`,
      },
      {
        event: 'Dressage',
        starts: placementStats.dressage.starts,
        top10: placementStats.dressage.top10,
        top10Percentage: `${Math.round((placementStats.dressage.top10 / placementStats.dressage.starts) * 100) || 0}%`,
        wins: placementStats.dressage.wins,
        winPercentage: `${Math.round((placementStats.dressage.wins / placementStats.dressage.starts) * 100) || 0}%`,
      }
    ];

    setStats({ 
      jumping: processedJumpingStats, 
      dressage: processedDressageStats,
      placement: processedPlacementStats 
    });
  };

  const jumpingColumns = [
    { label: "Height", field: "height" },
    { label: "Initial rounds", field: "initialRounds" },
    { label: "Clear rounds", field: "clearRounds" },
    { label: "Clear rate", field: "clearRate" },
  ];

  const dressageColumns = [
    { label: "Height", field: "height" },
    { label: "Initial rounds", field: "initialRounds" },
    { label: "Average Score (%)", field: "averageScore" },
    { label: "Best Score (%)", field: "bestScore" },
  ];

  const placementColumns = [
    { label: "Event", field: "event" },
    { label: "Starts", field: "starts" },
    { label: "Top 10 Finishes", field: "top10" },
    { label: "Top 10 Finishes (%)", field: "top10Percentage" },
    { label: "Wins", field: "wins" },
    { label: "Win Percentage (%)", field: "winPercentage" },
  ];

  const handleDisciplineChange = (event, newDiscipline) => {
    if (newDiscipline !== null) {
      setDiscipline(newDiscipline);
    }
  };

  return (
    <>
      <BackButton style={{ marginTop: '10%' }}/>
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Typography variant="h4" gutterBottom>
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
            <Typography variant="h4">Performance Stats</Typography>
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

        <Box sx={{ mt: 6 }}>
          <Typography variant="h4" sx={{ mb: 3 }}>Placement Stats</Typography>
          <GenericTable
            columns={placementColumns}
            data={stats.placement || []}
            mobileConfig={placementColumns}
          />
        </Box>
      </Box>
    </>
  );
};

export default HorseDetails;

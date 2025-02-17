import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getRiderResults } from "../../../../utils/apiServices";
import { Box, Typography, Grid } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GenericTable from "../../../../components/GenericTable";

const RiderDetails = () => {
  const { riderId } = useParams();
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState([]);
  const [medals, setMedals] = useState({ gold: 0, silver: 0, bronze: 0 });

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

      <Typography variant="h4" gutterBottom>
        Performance Stats
      </Typography>

      {stats.length === 0 ? (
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
          columns={columns}
          data={stats}
          mobileConfig={mobileConfig}
        />
      )}
    </Box>
  );
};

export default RiderDetails;

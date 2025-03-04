import React, { useEffect, useState } from "react";
import { getHorseStats } from "../../../utils/apiServices";
import { Box } from "@mui/material";
import GenericTable from "../../../components/GenericTable";
import { useNavigate } from "react-router-dom";
import { calculateAge } from "../../../utils/helper/helper";

const HorseStats = () => {
  const navigate = useNavigate();
  const [horseStats, setHorseStats] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    getHorseStats().then((res) => {
      setHorseStats(res.data?.data);
    });
  }, []);

  const filteredHorseStats = horseStats.filter(horse => 
    (horse.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (horse.breed?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      label: "Image",
      field: "image",
      render: (row) => (
        <img
          src={row.image || "https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/3524835576024872-horse.jpg"}
          alt={row.name}
          style={{
            width: "100px",
            height: "60px",
            objectFit: "contain",
            borderRadius: "50%",
            border: "2px solid #eee"
          }}
        />
      ),
    },
    {
      label: "Horse ID",
      field: "horse_id",
      render: (row) => (
        <span
          onClick={() => navigate(`/horse-stats/${row.id}`)}
          style={{
            cursor: "pointer",
            color: "#1976d2",
            textDecoration: "underline",
          }}
        >
          {row.horse_id}
        </span>
      ),
    },
    {
      label: "Name",
      field: "name",
    },
    {
      label: "Breed",
      field: "breed",
    },
    {
      label: "Age",
      field: "age",
      render: (row) => calculateAge(row.dob),
    },
    {
      label: "Gender",
      field: "gender",
      // render: (row) => (row.gender ? "Male" : "Female"),
    },
  ];

  const mobileConfig = [
    {
      label: "Image",
      field: "image",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/horse-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          <img
            src={row.image || "https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/3524835576024872-horse.jpg"}
            alt={row.name}
            style={{
              width: "60px",
              height: "60px",
              objectFit: "cover",
              borderRadius: "50%",
              border: "2px solid #eee",
              marginBottom: "8px",
            }}
          />
        </Box>
      ),
    },
    {
      label: "Name",
      field: "name",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/horse-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.name}
        </Box>
      ),
    },
    {
      label: "Breed",
      field: "breed",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/horse-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.breed}
        </Box>
      ),
    },
    {
      label: "Age",
      field: "age",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/horse-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.age}
        </Box>
      ),
    },
    {
      label: "Gender",
      field: "gender",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/horse-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.gender}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ 
        mb: 2, 
        display: 'flex', 
        justifyContent: 'flex-end',
        position: { xs: 'sticky', sm: 'static' },
        top: { xs: '48px', sm: 'auto' },
        backgroundColor: 'white',
        zIndex: 999,
        padding: { xs: '8px 16px', sm: 0 },
      }}>
        <input
          type="text"
          placeholder="Search horses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '350px',
            padding: '12px 16px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '8px',
            marginBottom: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        />
      </Box>
      <GenericTable
        columns={columns}
        data={filteredHorseStats}
        mobileConfig={mobileConfig}
      />
    </Box>
  );
};

export default HorseStats;

import React, { useEffect, useState } from "react";
import { getHorseStats } from "../../../utils/apiServices";
import { Box } from "@mui/material";
import GenericTable from "../../../components/GenericTable";
import { useNavigate } from "react-router-dom";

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
    horse.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    horse.breed.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      label: "Image",
      field: "image",
      render: (row) => (
        <img
          src={row.image || "/placeholder-horse.jpg"}
          alt={row.name}
          style={{
            width: "100px",
            height: "60px",
            objectFit: "contain",
          }}
        />
      ),
    },
    {
      label: "Name",
      field: "name",
      render: (row) => (
        <span
          onClick={() => navigate(`/horse-stats/${row.id}`)}
          style={{
            cursor: "pointer",
            color: "#1976d2",
            textDecoration: "underline",
          }}
        >
          {row.name}
        </span>
      ),
    },
    {
      label: "Breed",
      field: "breed",
    },
    {
      label: "Age",
      field: "age",
    },
    {
      label: "Gender",
      field: "gender",
      render: (row) => (row.gender ? "Male" : "Female"),
    },
  ];

  const mobileConfig = [
    {
      label: "Image",
      field: "image",
      renderMobile: (row) => (
        <img
          src={row.image || "/placeholder-horse.jpg"}
          alt={row.name}
          style={{
            width: "100%",
            height: "140px",
            objectFit: "contain",
            marginBottom: "8px",
          }}
        />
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
    },
    {
      label: "Gender",
      field: "gender",
      render: (row) => (row.gender ? "Male" : "Female"),
    },
  ];

  return (
    <Box>
      <Box sx={{ 
        mb: 2, 
        display: 'flex', 
        justifyContent: 'flex-end' 
      }}>
        <input
          type="text"
          placeholder="Search horses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '250px',
            padding: '8px 12px',
            fontSize: '14px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            marginBottom: '16px'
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

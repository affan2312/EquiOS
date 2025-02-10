import { useEffect, useState } from "react";
import { getRiderStats } from "../../../utils/apiServices";
import { Box } from "@mui/material";
import GenericTable from "../../../components/GenericTable";
import { useNavigate } from "react-router-dom";

const RiderStats = () => {
  const [riderStats, setRiderStats] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getRiderStats().then((res) => {
      setRiderStats(res.data?.data);
    });
  }, []);

  const filteredRiderStats = riderStats.filter(rider => 
    rider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rider.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      label: "Profile Picture",
      field: "profile_picture",
      render: (row) => (
        <img
          src={row.profile_picture || "/placeholder-rider.jpg"}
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
          onClick={() => navigate(`/rider-stats/${row.id}`)}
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
      label: "Email",
      field: "email",
    },
    {
      label: "Age",
      field: "age",
    },
    {
      label: "User ID",
      field: "user_id",
    },
  ];

  const mobileConfig = [
    {
      label: "Profile Picture",
      field: "profile_picture",
      renderMobile: (row) => (
        <img
          src={row.profile_picture || "/placeholder-rider.jpg"}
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
      label: "Email",
      field: "email",
    },
    {
      label: "Age",
      field: "age",
    },
    {
      label: "User ID",
      field: "user_id",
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
          placeholder="Search riders..."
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
        data={filteredRiderStats}
        mobileConfig={mobileConfig}
      />
    </Box>
  );
};

export default RiderStats;

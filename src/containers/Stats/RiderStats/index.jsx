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
          src={row.profile_picture || "https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/6592488658498039-default_image.avif"}
          alt={row.name}
          style={{
            width: "100px",
            height: "60px",
            objectFit: "contain",
            borderRadius: "50%",
          }}
        />
      ),
    },
    {
      label: "User ID",
      field: "user_id",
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
      label: "Name",
      field: "name",
     
    },
    // {
    //   label: "Email",
    //   field: "email",
    // },
    {
      label: "Age",
      field: "age",
      render: (row) => {
        const dob = new Date(row.dob);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age--;
        }
        return age;
      },
    },
   
  ];

  const mobileConfig = [
    {
      label: "Profile Picture",
      field: "profile_picture",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/rider-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          <img
            src={row.profile_picture || "https://flamestorageken42.blob.core.windows.net/flame-storage-ken42/6592488658498039-default_image.avif"}
            alt={row.name}
            style={{
              width: "100%",
              height: "140px",
              objectFit: "contain",
              marginBottom: "8px",
              borderRadius: "50%",
            }}
          />
        </Box>
      ),
    },
    {
      label: "User ID",
      field: "user_id",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/rider-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.user_id}
        </Box>
      ),
    },
    {
      label: "Name",
      field: "name",
      renderMobile: (row) => (
        <Box onClick={() => navigate(`/rider-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
          {row.name}
        </Box>
      ),
    },
    // {
    //   label: "Email",
    //   field: "email",
    //   renderMobile: (row) => (
    //     <Box onClick={() => navigate(`/rider-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
    //       {row.email}
    //     </Box>
    //   ),
    // },
    {
      label: "Age",
      field: "age",
      renderMobile: (row) => {
        const dob = new Date(row.dob);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age--;
        }
        return (
          <Box onClick={() => navigate(`/rider-stats/${row.id}`)} sx={{ cursor: 'pointer' }}>
            {age}
          </Box>
        );
      },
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
          placeholder="Search riders..."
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
        data={filteredRiderStats}
        mobileConfig={mobileConfig}
      />
    </Box>
  );
};

export default RiderStats;

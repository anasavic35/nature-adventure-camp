import React from "react";
import { 
  Button, 
  Typography, 
  Box,
  IconButton,
  Menu,
  MenuItem
} from "@mui/material";
import { ArrowRight, User } from "phosphor-react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleLogout = async () => {
    try {
      await signOut();
      setAnchorEl(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const navigationButtons = [
    {
      title: "Vidi sve aktivnosti",
      action: () => navigate('/admin/activities')
    },
    {
      title: "Vidi sve ture", 
      action: () => navigate('/admin/tours')
    },
    {
      title: "Vidi često postavljena pitanja",
      action: () => navigate('/admin/faq')
    },
    {
      title: 'Vidi "Naše vrednosti" odeljak',
      action: () => navigate('/admin/values')
    },
    {
      title: 'Vidi "Naš tim" odeljak',
      action: () => navigate('/admin/team')
    },
    {
      title: "Vidi sve čipove",
      action: () => navigate('/admin/tags')
    }
  ];

  return (
    <Box sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      padding: "40px 16px",
      paddingBottom: "120px", // Space for bottom navigation
      position: "relative",
      height: "auto",
      background: "transparent",

    }}>
      {/* Header with user info and logout */}
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        marginBottom: "20px"
      }}>
        <Typography sx={{
          fontSize: "20px",
          color: "#000000",
          fontFamily: "'Satoshi', sans-serif !important",
          fontWeight: 400
        }}>
          Nature Adventure Camp
        </Typography>
        
        <IconButton
          onClick={handleMenuClick}
          sx={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            backgroundColor: "#f5f5f5",
            "&:hover": {
              backgroundColor: "#e0e0e0"
            }
          }}
        >
          <User size={20} color="#666" />
        </IconButton>
        
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          sx={{
            '& .MuiPaper-root': {
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0',
              marginTop: '8px'
            }
          }}
        >
          <MenuItem 
            onClick={handleMenuClose}
            sx={{
              padding: '12px 16px',
              '&:hover': {
                backgroundColor: '#f5f5f5'
              }
            }}
          >
            <Typography sx={{ 
              fontSize: "0.875rem", 
              color: "#666",
              fontFamily: "'Satoshi', sans-serif !important"
            }}>
              {user?.email}
            </Typography>
          </MenuItem>
          <MenuItem 
            onClick={handleLogout} 
            sx={{ 
              color: "#d32f2f",
              padding: '12px 16px',
              fontFamily: "'Satoshi', sans-serif !important",
              '&:hover': {
                backgroundColor: '#ffebee'
              }
            }}
          >
            Odjavi se
          </MenuItem>
        </Menu>
      </Box>

      {/* Main Content Frame */}
      <Box sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        padding: "0px 0px 20px",
        gap: "4px",
        width: "100%",
        height:"auto"
              }}>
        {/* Welcome Title */}
        <Typography sx={{
          width: "239px",
          height: "51px",
          fontSize: "32px",
          lineHeight: "120%",
          color: "#000000",
          marginBottom: "4px",
          letterSpacing: "-0.5px",
          fontFamily: "'Satoshi', sans-serif !important",
          fontWeight: 700
        }}>
          Zdravo Veseline,
        </Typography>

        {/* Description Frame */}
        <Box sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          padding: "0px",
          gap: "10px",
          width: "343px",
          height: "104px"
        }}>
          <Typography sx={{
            width: "343px",
            height: "104px",
            fontSize: "16px",
            lineHeight: "160%",
            color: "#000000",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 400
          }}>
            Klikom na neko dugme otvoriće ti se panel sa više detalja gde možeš da ažuriraš, obrišeš, dodaš novi content. Srećno :)
          </Typography>
        </Box>
      </Box>

      {/* Navigation Buttons Frame */}
      <Box sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        padding: "0px",
        gap: "16px",
        width: "100%",
        height: "470px",
       
      }}>
        {navigationButtons.map((button, index) => (
          <Button
            key={index}
            onClick={button.action}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "18px",
              gap: "10px",
              width: "100%",
              height: "65px",
              background: "#F5F4F5",
              border: "1px solid #E6E6E7",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#E8E8E9"
              }
            }}
          >
            <Typography sx={{
              flex: 1,
              textAlign: "left",
              fontSize: "18px",
              lineHeight: "160%",
              color: "#222222",
              fontFamily: "'Satoshi', sans-serif !important",
              fontWeight: 400
            }}>
              {button.title}
            </Typography>
            
            <ArrowRight size={16} color="#222222" weight="bold" />
          </Button>
        ))}
      </Box>
    </Box>
  );
}

export default Dashboard;

import React, { useState, useEffect } from "react";
import {
  Button,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from "@mui/material";
import { Trash, PencilSimple, Plus, ArrowLeft, User } from "phosphor-react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { translateText } from "../../lib/geminiTranslation";

interface Tag {
  id: string;
  name: string;
  name_sr?: string | null;
  name_bs?: string | null;
  name_de?: string | null;
  name_en?: string | null;
}

function Tags() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tagToEdit, setTagToEdit] = useState<Tag | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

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

  const fetchTags = async () => {
    try {
      const { data, error } = await supabase
        .from("tags")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching tags:", error);
      } else {
        setTags(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (tag: Tag) => {
    setTagToDelete(tag);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!tagToDelete) {
      return;
    }

    try {
      const { error } = await supabase
        .from("tags")
        .delete()
        .eq("id", tagToDelete.id);

      if (error) {
        console.error("Error deleting tag:", error);
      } else {
        setTags(tags.filter((tag) => tag.id !== tagToDelete.id));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setDeleteDialogOpen(false);
      setTagToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTagToDelete(null);
  };

  const handleEditClick = (tag: Tag) => {
    setTagToEdit(tag);
    setEditFormData({
      name: tag.name || "",
    });
    setEditError(null);
    setEditDialogOpen(true);
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setTagToEdit(null);
    setEditFormData({
      name: "",
    });
    setEditError(null);
  };

  const handleEditSave = async () => {
    if (!tagToEdit) return;

    setEditLoading(true);
    setEditError(null);

    try {
      // Translate name to all languages using Gemini
      console.log("🔄 Translating tag name:", editFormData.name);
      const nameTranslations = editFormData.name
        ? await translateText(editFormData.name)
        : { sr: "", bs: "", de: "", en: "" };

      const updateData = {
        name: editFormData.name,
        name_sr: editFormData.name,
        name_bs: nameTranslations.bs,
        name_de: nameTranslations.de,
        name_en: nameTranslations.en,
      };

      console.log("💾 Update data:", updateData);

      const { error } = await supabase
        .from("tags")
        .update(updateData)
        .eq("id", tagToEdit.id);

      if (error) {
        console.error("Error updating tag:", error);
        setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
      } else {
        // Update local state
        setTags(
          tags.map((tag) =>
            tag.id === tagToEdit.id ? { ...tag, ...updateData } : tag
          )
        );
        handleEditCancel();
      }
    } catch (error) {
      console.error("Error:", error);
      setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleAddClick = () => {
    setAddFormData({
      name: "",
    });
    setAddError(null);
    setAddDialogOpen(true);
  };

  const handleAddCancel = () => {
    setAddDialogOpen(false);
    setAddFormData({
      name: "",
    });
    setAddError(null);
  };

  const handleAddSave = async () => {
    setAddLoading(true);
    setAddError(null);

    try {
      // Translate name to all languages using Gemini
      console.log("🔄 Translating tag name:", addFormData.name);
      const nameTranslations = addFormData.name
        ? await translateText(addFormData.name)
        : { sr: "", bs: "", de: "", en: "" };

      const insertData = {
        name: addFormData.name,
        name_sr: addFormData.name,
        name_bs: nameTranslations.bs,
        name_de: nameTranslations.de,
        name_en: nameTranslations.en,
      };

      console.log("💾 Insert data:", insertData);

      const { data, error } = await supabase
        .from("tags")
        .insert([insertData])
        .select();

      if (error) {
        console.error("Error adding tag:", error);
        setAddError("Greška pri dodavanju oznake. Pokušajte ponovo.");
      } else {
        // Add to local state
        if (data && data[0]) {
          setTags([data[0], ...tags]);
        }
        handleAddCancel();
      }
    } catch (error) {
      console.error("Error:", error);
      setAddError("Greška pri dodavanju oznake. Pokušajte ponovo.");
    } finally {
      setAddLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const instructions = [
    "Izlistane su sve oznake.",
    'Klikom na dugme "Obriši oznaku", će obrisati oznaku.',
    'Klikom na dugme "Izmeni oznaku", će ti omogućiti da izmeniš neke informacije o oznaci, posle klikneš na "Sačuvaj izmene" i izmene će biti sačuvane.',
    'Klikom na dugme "Dodaj novu oznaku", otvoriće ti se panel gde možeš da dodaš novu oznaku.',
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        padding: "40px 16px",
        gap: "20px",
        position: "relative",
        minHeight: "100vh",
        background: "transparent",
        margin: "0 auto",
      }}
    >
      {/* Header with back button and user menu */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          marginBottom: "20px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <IconButton
            onClick={() => navigate("/admin/dashboard")}
            sx={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: "#f5f5f5",
              "&:hover": {
                backgroundColor: "#e0e0e0",
              },
            }}
          >
            <ArrowLeft size={20} color="#666" />
          </IconButton>
          <Typography
            sx={{
              fontSize: "1.25rem",
              color: "#000000",
              fontFamily: "'Satoshi', sans-serif !important",
              fontWeight: 400,
            }}
          >
            Sve oznake
          </Typography>
        </Box>

        <IconButton
          onClick={handleMenuClick}
          sx={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            backgroundColor: "#f5f5f5",
            "&:hover": {
              backgroundColor: "#e0e0e0",
            },
          }}
        >
          <User size={20} color="#666" />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          sx={{
            "& .MuiPaper-root": {
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              border: "1px solid #e0e0e0",
              marginTop: "8px",
            },
          }}
        >
          <MenuItem
            onClick={handleMenuClose}
            sx={{
              padding: "12px 16px",
              "&:hover": {
                backgroundColor: "#f5f5f5",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "0.875rem",
                color: "#666",
                fontFamily: "'Satoshi', sans-serif !important",
              }}
            >
              {user?.email}
            </Typography>
          </MenuItem>
          <MenuItem
            onClick={handleLogout}
            sx={{
              color: "#d32f2f",
              padding: "12px 16px",
              fontFamily: "'Satoshi', sans-serif !important",
              "&:hover": {
                backgroundColor: "#ffebee",
              },
            }}
          >
            Odjavi se
          </MenuItem>
        </Menu>
      </Box>

      {/* Main Content Frame */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          padding: "0px 0px 20px",
          gap: "4px",
          width: "100%",
        }}
      >
        {/* Welcome Title */}
        <Typography
          sx={{
            fontSize: "2rem",
            lineHeight: "160%",
            color: "#000000",
            marginBottom: "4px",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 700,
          }}
        >
          Zdravo Veseline,
        </Typography>

        {/* Instructions Frame */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            padding: "0px",
            gap: "10px",
            width: "100%",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              padding: "0px",
              gap: "16px",
              width: "100%",
            }}
          >
            {instructions.map((instruction, index) => (
              <Typography
                key={index}
                sx={{
                  width: "100%",
                  fontSize: "1rem",
                  lineHeight: "160%",
                  color: "#000000",
                  fontFamily: "'Montserrat', sans-serif !important",
                  fontWeight: 400,
                }}
              >
                👉 {instruction}
              </Typography>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Add New Tag Button */}
      <Button
        onClick={handleAddClick}
        sx={{
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          padding: "14px 18px",
          gap: "10px",
          width: "100%",
          height: "auto",
          background: "#F5F4F5",
          border: "1px solid #E6E6E7",
          borderRadius: "24px",
          textTransform: "none",
          "&:hover": {
            background: "#E8E8E9",
          },
        }}
      >
        <Box
          sx={{
            width: "2rem",
            height: "2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Plus size={24} color="#000000" weight="bold" />
        </Box>

        <Typography
          sx={{
            fontSize: "1.125rem",
            lineHeight: "160%",
            color: "#222222",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 400,
          }}
        >
          Dodaj novu oznaku
        </Typography>
      </Button>

      {/* Tags List */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          padding: "0px",
          width: "100%",
        }}
      >
        {/* Header Row */}
        <Box
          sx={{
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-start",
            padding: "10px",
            gap: "10px",
            width: "100%",
            height: "auto",
            borderBottom: "1px solid #E6E6E7",
          }}
        >
          <Typography
            sx={{
              fontSize: "1.125rem",
              lineHeight: "160%",
              color: "#000000",
              fontFamily: "'Satoshi', sans-serif !important",
              fontWeight: 500,
            }}
          >
            Naziv oznake
          </Typography>
        </Box>

        {/* Tags Rows */}
        {loading ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Učitavanje oznaka...</Typography>
          </Box>
        ) : tags.length === 0 ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Nema oznaka.</Typography>
          </Box>
        ) : (
          tags.map((tag) => (
            <Box
              key={tag.id}
              sx={{
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 10px",
                gap: "10px",
                width: "100%",
                height: "auto",
                borderBottom: "1px solid #E6E6E7",
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  lineHeight: "160%",
                  color: "#000000",
                  fontFamily: "'Montserrat', sans-serif !important",
                  fontWeight: 400,
                }}
              >
                {tag.name}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  padding: "0px",
                  gap: "6px",
                  width: "auto",
                  height: "auto",
                }}
              >
                {/* Delete Button */}
                <Button
                  onClick={() => handleDeleteClick(tag)}
                  sx={{
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "left",
                    alignItems: "center",
                    padding: "4px 10px 4px 8px",
                    gap: "4px",
                    width: "auto",
                    height: "auto",
                    background: "#F5F4F5",
                    border: "1px solid #E6E6E7",
                    borderRadius: "16px",
                    textTransform: "none",
                    "&:hover": {
                      background: "#ffebee",
                      borderColor: "#f44336",
                    },
                  }}
                >
                  <Trash size={16} color="#000000" weight="bold" />
                  <Typography
                    sx={{
                      fontSize: "0.875rem",
                      lineHeight: "160%",
                      color: "#000000",
                      fontFamily: "'Satoshi', sans-serif !important",
                      fontWeight: 400,
                    }}
                  >
                    Obriši
                  </Typography>
                </Button>

                {/* Edit Button */}
                <Button
                  onClick={() => handleEditClick(tag)}
                  sx={{
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "left",
                    alignItems: "center",
                    padding: "4px 10px 4px 8px",
                    gap: "4px",
                    width: "auto",
                    height: "auto",
                    background: "#F5F4F5",
                    border: "1px solid #E6E6E7",
                    borderRadius: "16px",
                    textTransform: "none",
                    "&:hover": {
                      background: "#e3f2fd",
                      borderColor: "#2196f3",
                    },
                  }}
                >
                  <PencilSimple size={16} color="#000000" weight="bold" />
                  <Typography
                    sx={{
                      fontSize: "0.875rem",
                      lineHeight: "160%",
                      color: "#000000",
                      fontFamily: "'Satoshi', sans-serif !important",
                      fontWeight: 400,
                    }}
                  >
                    Izmeni
                  </Typography>
                </Button>
              </Box>
            </Box>
          ))
        )}
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="sm"
        disableEscapeKeyDown
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "24px",
            padding: "20px",
            maxWidth: "90%",
            margin: "auto",
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontSize: "20px",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 500,
            color: "#000000",
            padding: "0 0 16px 0",
          }}
        >
          Potvrdi brisanje
        </DialogTitle>
        <DialogContent sx={{ padding: "0 0 20px 0" }}>
          <Typography
            sx={{
              fontSize: "16px",
              lineHeight: "160%",
              color: "#000000",
              fontFamily: "'Montserrat', sans-serif !important",
              fontWeight: 400,
              textAlign: "center",
            }}
          >
            Da li ste sigurni da želite da obrišete oznaku "{tagToDelete?.name}
            "?
          </Typography>
        </DialogContent>
        <DialogActions
          sx={{
            display: "flex",
            gap: "12px",
            padding: "0",
            justifyContent: "center",
          }}
        >
          <Button
            onClick={handleDeleteCancel}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#F5F4F5",
              border: "1px solid #E6E6E7",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#E8E8E9",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#222222",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              Otkaži
            </Typography>
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#ffebee",
              border: "1px solid #f44336",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#ffcdd2",
                borderColor: "#d32f2f",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#d32f2f",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              Obriši
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Tag Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="sm"
        disableEscapeKeyDown
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "24px",
            padding: "20px",
            maxWidth: "90%",
            margin: "auto",
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontSize: "1.25rem",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 500,
            color: "#000000",
            padding: "0 0 16px 0",
          }}
        >
          Izmeni oznaku
        </DialogTitle>
        <DialogContent sx={{ padding: "0 0 20px 0", overflow: "visible" }}>
          {editError && (
            <Alert severity="error" sx={{ marginBottom: "16px" }}>
              {editError}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Name Field */}
            <TextField
              label="Naziv oznake"
              value={editFormData.name}
              onChange={(e) =>
                setEditFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              fullWidth
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            display: "flex",
            gap: "12px",
            padding: "0",
            justifyContent: "center",
          }}
        >
          <Button
            onClick={handleEditCancel}
            disabled={editLoading}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#F5F4F5",
              border: "1px solid #E6E6E7",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#E8E8E9",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#222222",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              Otkaži
            </Typography>
          </Button>
          <Button
            onClick={handleEditSave}
            disabled={editLoading || !editFormData.name.trim()}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#e3f2fd",
              border: "1px solid #2196f3",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#bbdefb",
                borderColor: "#1976d2",
              },
              "&:disabled": {
                background: "#f5f5f5",
                borderColor: "#e0e0e0",
                color: "#999",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#1976d2",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              {editLoading ? "Čuvanje..." : "Sačuvaj izmene"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Tag Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="sm"
        disableEscapeKeyDown
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "24px",
            padding: "20px",
            maxWidth: "90%",
            margin: "auto",
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontSize: "1.25rem",
            fontFamily: "'Satoshi', sans-serif !important",
            fontWeight: 500,
            color: "#000000",
            padding: "0 0 16px 0",
          }}
        >
          Dodaj novu oznaku
        </DialogTitle>
        <DialogContent sx={{ padding: "0 0 20px 0", overflow: "visible" }}>
          {addError && (
            <Alert severity="error" sx={{ marginBottom: "16px" }}>
              {addError}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Name Field */}
            <TextField
              label="Naziv oznake"
              value={addFormData.name}
              onChange={(e) =>
                setAddFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              fullWidth
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            display: "flex",
            gap: "12px",
            padding: "0",
            justifyContent: "center",
          }}
        >
          <Button
            onClick={handleAddCancel}
            disabled={addLoading}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#F5F4F5",
              border: "1px solid #E6E6E7",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#E8E8E9",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#222222",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              Otkaži
            </Typography>
          </Button>
          <Button
            onClick={handleAddSave}
            disabled={addLoading || !addFormData.name.trim()}
            sx={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              padding: "14px 18px",
              gap: "10px",
              width: "auto",
              height: "auto",
              background: "#e3f2fd",
              border: "1px solid #2196f3",
              borderRadius: "24px",
              textTransform: "none",
              "&:hover": {
                background: "#bbdefb",
                borderColor: "#1976d2",
              },
              "&:disabled": {
                background: "#f5f5f5",
                borderColor: "#e0e0e0",
                color: "#999",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#1976d2",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              {addLoading ? "Dodavanje..." : "Dodaj oznaku"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Tags;

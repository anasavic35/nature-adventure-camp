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
import {
  convertToWebPOptimized,
  formatFileSize,
  calculateCompressionRatio,
} from "../../utils/imageConversion";

interface TeamMember {
  id: string;
  nameSurname: string;
  description: string;
  image_url?: string | null;
}

function Team() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<TeamMember | null>(null);
  const [editFormData, setEditFormData] = useState({
    nameSurname: "",
    description: "",
    image_url: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editImageUploading, setEditImageUploading] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    nameSurname: "",
    description: "",
    image_url: "",
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addImageUploading, setAddImageUploading] = useState(false);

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

  const fetchTeamMembers = async () => {
    try {
      const { data, error } = await supabase
        .from("team")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching team members:", error);
        console.error(
          "Error details:",
          error.message,
          error.details,
          error.hint
        );
      } else {
        setTeamMembers(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (member: TeamMember) => {
    setMemberToDelete(member);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!memberToDelete) {
      return;
    }

    try {
      const { error } = await supabase
        .from("team")
        .delete()
        .eq("id", memberToDelete.id);

      if (error) {
        console.error("Error deleting team member:", error);
      } else {
        setTeamMembers(
          teamMembers.filter((member) => member.id !== memberToDelete.id)
        );
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setDeleteDialogOpen(false);
      setMemberToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setMemberToDelete(null);
  };

  const handleEditClick = (member: TeamMember) => {
    setMemberToEdit(member);
    setEditFormData({
      nameSurname: member.nameSurname || "",
      description: member.description || "",
      image_url: member.image_url || "",
    });
    setEditError(null);
    setEditDialogOpen(true);
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setMemberToEdit(null);
    setEditFormData({
      nameSurname: "",
      description: "",
      image_url: "",
    });
    setEditError(null);
  };

  const handleEditSave = async () => {
    if (!memberToEdit) return;

    setEditLoading(true);
    setEditError(null);

    try {
      // Translate description to all languages using Gemini
      console.log("🔄 Translating description:", editFormData.description);
      const descriptionTranslations = editFormData.description
        ? await translateText(editFormData.description)
        : { sr: "", bs: "", de: "", en: "" };

      const updateData = {
        nameSurname: editFormData.nameSurname,
        description_sr: editFormData.description,
        description_bs: descriptionTranslations.bs,
        description_de: descriptionTranslations.de,
        description_en: descriptionTranslations.en,
        image_url: editFormData.image_url || null,
      };

      console.log("💾 Update data:", updateData);

      const { error } = await supabase
        .from("team")
        .update(updateData)
        .eq("id", memberToEdit.id);

      if (error) {
        console.error("Error updating team member:", error);
        setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
      } else {
        // Update local state
        setTeamMembers(
          teamMembers.map((member) =>
            member.id === memberToEdit.id
              ? { ...member, ...updateData }
              : member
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
      nameSurname: "",
      description: "",
      image_url: "",
    });
    setAddError(null);
    setAddDialogOpen(true);
  };

  const handleAddCancel = () => {
    setAddDialogOpen(false);
    setAddFormData({
      nameSurname: "",
      description: "",
      image_url: "",
    });
    setAddError(null);
  };

  const handleAddImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setAddImageUploading(true);
      setAddError(null);

      // Convert to WebP format with size optimization
      console.log(`Original file size: ${formatFileSize(file.size)}`);
      const webpFile = await convertToWebPOptimized(file, 500);
      console.log(`WebP file size: ${formatFileSize(webpFile.size)}`);

      const compressionRatio = calculateCompressionRatio(
        file.size,
        webpFile.size
      );
      console.log(
        `Compression ratio: ${(compressionRatio * 100).toFixed(1)}% reduction`
      );

      // Create unique file name with .webp extension
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}.webp`;

      // Upload WebP file to Supabase Storage
      const { error } = await supabase.storage
        .from("team_images")
        .upload(fileName, webpFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        console.error("Error uploading image:", error);
        setAddError("Greška pri upload-u slike. Pokušajte ponovo.");
        return;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("team_images")
        .getPublicUrl(fileName);

      // Update form data with the public URL
      setAddFormData((prev) => ({
        ...prev,
        image_url: urlData.publicUrl,
      }));

      console.log("WebP image uploaded successfully:", urlData.publicUrl);
    } catch (error) {
      console.error("Error:", error);
      setAddError("Greška pri upload-u slike. Pokušajte ponovo.");
    } finally {
      setAddImageUploading(false);
    }
  };

  const handleAddSave = async () => {
    setAddLoading(true);
    setAddError(null);

    try {
      // Translate description to all languages using Gemini
      console.log("🔄 Translating description:", addFormData.description);
      const descriptionTranslations = addFormData.description
        ? await translateText(addFormData.description)
        : { sr: "", bs: "", de: "", en: "" };

      const insertData = {
        nameSurname: addFormData.nameSurname,
        description_sr: addFormData.description,
        description_bs: descriptionTranslations.bs,
        description_de: descriptionTranslations.de,
        description_en: descriptionTranslations.en,
        image_url: addFormData.image_url || null,
      };

      console.log("💾 Insert data:", insertData);

      const { data, error } = await supabase
        .from("team")
        .insert([insertData])
        .select();

      if (error) {
        console.error("Error adding team member:", error);
        setAddError("Greška pri dodavanju člana tima. Pokušajte ponovo.");
      } else {
        // Add to local state
        if (data && data[0]) {
          setTeamMembers([data[0], ...teamMembers]);
        }
        handleAddCancel();
      }
    } catch (error) {
      console.error("Error:", error);
      setAddError("Greška pri dodavanju člana tima. Pokušajte ponovo.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setEditImageUploading(true);
      setEditError(null);

      // Convert to WebP format with size optimization
      console.log(`Original file size: ${formatFileSize(file.size)}`);
      const webpFile = await convertToWebPOptimized(file, 500);
      console.log(`WebP file size: ${formatFileSize(webpFile.size)}`);

      const compressionRatio = calculateCompressionRatio(
        file.size,
        webpFile.size
      );
      console.log(
        `Compression ratio: ${(compressionRatio * 100).toFixed(1)}% reduction`
      );

      // Create unique file name with .webp extension
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}.webp`;

      // Upload WebP file to Supabase Storage
      const { error } = await supabase.storage
        .from("team_images")
        .upload(fileName, webpFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        console.error("Error uploading image:", error);
        setEditError("Greška pri upload-u slike. Pokušajte ponovo.");
        return;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("team_images")
        .getPublicUrl(fileName);

      // Update form data with the public URL
      setEditFormData((prev) => ({
        ...prev,
        image_url: urlData.publicUrl,
      }));

      console.log("WebP image uploaded successfully:", urlData.publicUrl);
    } catch (error) {
      console.error("Error:", error);
      setEditError("Greška pri upload-u slike. Pokušajte ponovo.");
    } finally {
      setEditImageUploading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const instructions = [
    "Izlistani su svi članovi tima.",
    'Klikom na dugme "Obriši člana", će obrisati člana tima.',
    'Klikom na dugme "Izmeni člana", će ti omogućiti da izmeniš neke informacije o članu tima, posle klikneš na "Sačuvaj izmene" i izmene će biti sačuvane.',
    'Klikom na dugme "Dodaj novog člana", otvoriće ti se panel gde možeš da dodaš novog člana tima.',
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
            Članovi tima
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

      {/* Add New Team Member Button */}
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
          Dodaj novog člana
        </Typography>
      </Button>

      {/* Team Members List */}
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
            Ime člana
          </Typography>
        </Box>

        {/* Team Members Rows */}
        {loading ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Učitavanje članova...</Typography>
          </Box>
        ) : teamMembers.length === 0 ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Nema članova tima.</Typography>
          </Box>
        ) : (
          teamMembers.map((member) => (
            <Box
              key={member.id}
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
                {member.nameSurname}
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
                  onClick={() => handleDeleteClick(member)}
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
                  onClick={() => handleEditClick(member)}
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
            Da li ste sigurni da želite da obrišete člana "
            {memberToDelete?.nameSurname}"?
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

      {/* Edit Team Member Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="md"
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
          Izmeni člana tima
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
              label="Ime i prezime"
              value={editFormData.nameSurname}
              onChange={(e) =>
                setEditFormData((prev) => ({
                  ...prev,
                  nameSurname: e.target.value,
                }))
              }
              fullWidth
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Description Field */}
            <TextField
              label="Opis"
              value={editFormData.description}
              onChange={(e) =>
                setEditFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              fullWidth
              multiline
              rows={3}
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Image Upload Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  marginBottom: "8px",
                  color: "#666",
                }}
              >
                Slika člana tima
              </Typography>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: "none" }}
                id="member-image-upload"
              />
              <label htmlFor="member-image-upload">
                <Button
                  component="span"
                  variant="outlined"
                  disabled={editImageUploading}
                  sx={{
                    borderRadius: "12px",
                    textTransform: "none",
                    border: "1px dashed #ccc",
                    width: "100%",
                    padding: "12px",
                    "&:hover": {
                      borderColor: "#2196f3",
                      backgroundColor: "#f5f5f5",
                    },
                    "&:disabled": {
                      backgroundColor: "#f5f5f5",
                      color: "#999",
                    },
                  }}
                >
                  {editImageUploading
                    ? "Upload-ovanje slike..."
                    : editFormData.image_url
                    ? "Slika uploadovana ✓"
                    : "Kliknite da odaberete sliku"}
                </Button>
              </label>
              {editFormData.image_url && (
                <Typography
                  sx={{
                    fontSize: "0.75rem",
                    color: "#666",
                    marginTop: "4px",
                    wordBreak: "break-all",
                  }}
                >
                  {editFormData.image_url}
                </Typography>
              )}
            </Box>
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
                fontWeight: 400,
              }}
            >
              Otkaži
            </Typography>
          </Button>
          <Button
            onClick={handleEditSave}
            disabled={
              editLoading ||
              !editFormData.nameSurname.trim() ||
              !editFormData.description.trim()
            }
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

      {/* Add Team Member Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="md"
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
          Dodaj novog člana tima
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
              label="Ime i prezime"
              value={addFormData.nameSurname}
              onChange={(e) =>
                setAddFormData((prev) => ({
                  ...prev,
                  nameSurname: e.target.value,
                }))
              }
              fullWidth
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Description Field */}
            <TextField
              label="Opis"
              value={addFormData.description}
              onChange={(e) =>
                setAddFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              fullWidth
              multiline
              rows={4}
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Image Upload Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  marginBottom: "8px",
                  color: "#666",
                }}
              >
                Slika člana tima
              </Typography>
              <input
                type="file"
                accept="image/*"
                onChange={handleAddImageUpload}
                style={{ display: "none" }}
                id="add-image-upload"
              />
              <label htmlFor="add-image-upload">
                <Button
                  component="span"
                  variant="outlined"
                  disabled={addImageUploading}
                  sx={{
                    borderRadius: "12px",
                    textTransform: "none",
                    border: "1px dashed #ccc",
                    width: "100%",
                    padding: "12px",
                    "&:hover": {
                      borderColor: "#2196f3",
                      backgroundColor: "#f5f5f5",
                    },
                    "&:disabled": {
                      backgroundColor: "#f5f5f5",
                      color: "#999",
                    },
                  }}
                >
                  {addImageUploading
                    ? "Upload-ovanje slike..."
                    : addFormData.image_url
                    ? "Slika uploadovana ✓"
                    : "Kliknite da odaberete sliku"}
                </Button>
              </label>
              {addFormData.image_url && (
                <Typography
                  sx={{
                    fontSize: "0.75rem",
                    color: "#666",
                    marginTop: "4px",
                    wordBreak: "break-all",
                  }}
                >
                  {addFormData.image_url}
                </Typography>
              )}
            </Box>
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
            disabled={
              addLoading ||
              !addFormData.nameSurname.trim() ||
              !addFormData.description.trim()
            }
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
              {addLoading ? "Dodavanje..." : "Dodaj člana tima"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Team;

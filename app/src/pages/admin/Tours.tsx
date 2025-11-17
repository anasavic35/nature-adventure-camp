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
  Checkbox,
  FormControlLabel,
  FormGroup,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { sr } from "date-fns/locale";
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

interface Tag {
  id: string;
  name: string;
}

interface Tour {
  id: string;
  name: string;
  name_sr?: string;
  name_bs?: string;
  name_de?: string;
  name_en?: string;
  description?: string;
  description_sr?: string;
  description_bs?: string;
  description_de?: string;
  description_en?: string;
  price?: number;
  location?: string;
  location_sr?: string;
  location_bs?: string;
  location_de?: string;
  location_en?: string;
  image_url?: string;
  start_date?: string;
  end_date?: string;
  created_at: string;
  tags?: Tag[];
}

function Tours() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tourToDelete, setTourToDelete] = useState<Tour | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tourToEdit, setTourToEdit] = useState<Tour | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    price: "",
    location: "",
    image_url: "",
    start_date: null as Date | null,
    end_date: null as Date | null,
    selectedTags: [] as string[],
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editImageUploading, setEditImageUploading] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
    description: "",
    price: "",
    location: "",
    image_url: "",
    start_date: null as Date | null,
    end_date: null as Date | null,
    selectedTags: [] as string[],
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

  const fetchTours = async () => {
    try {
      const { data, error } = await supabase
        .from("tours")
        .select(
          `
          *,
          tour_tags(
            tags(
              id,
              name
            )
          )
        `
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching tours:", error);
        console.error(
          "Error details:",
          error.message,
          error.details,
          error.hint
        );
      } else {
        // Transform the data to extract tags from the nested structure
        const transformedTours = (data || []).map((tour: any) => ({
          ...tour,
          tags: tour.tour_tags?.map((tt: any) => tt.tags).filter(Boolean) || [],
        }));
        setTours(transformedTours);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const { data, error } = await supabase
        .from("tags")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching tags:", error);
      } else {
        setAvailableTags(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleDeleteClick = (tour: Tour) => {
    setTourToDelete(tour);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!tourToDelete) {
      return;
    }

    try {
      // 1) Remove tag relations to satisfy FK constraints
      const { error: tagsError } = await supabase
        .from("tour_tags")
        .delete()
        .eq("tour_id", tourToDelete.id);

      if (tagsError) {
        console.error("Error deleting tour tag relations:", tagsError);
        // Continue to attempt deleting tour to surface original error if any
      }

      // 2) Delete the tour itself
      const { error } = await supabase
        .from("tours")
        .delete()
        .eq("id", tourToDelete.id);

      if (error) {
        console.error("Error deleting tour:", error);
      } else {
        setTours(tours.filter((tour) => tour.id !== tourToDelete.id));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setDeleteDialogOpen(false);
      setTourToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTourToDelete(null);
  };

  const handleEditClick = (tour: Tour) => {
    setTourToEdit(tour);
    setEditFormData({
      name: tour.name_sr || tour.name || "",
      description: tour.description_sr || tour.description || "",
      price: tour.price?.toString() || "",
      location: tour.location_sr || tour.location || "",
      image_url: tour.image_url || "",
      start_date: tour.start_date ? new Date(tour.start_date) : null,
      end_date: tour.end_date ? new Date(tour.end_date) : null,
      selectedTags: tour.tags?.map((tag) => tag.id) || [],
    });
    setEditError(null);
    setEditDialogOpen(true);
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setTourToEdit(null);
    setEditFormData({
      name: "",
      description: "",
      price: "",
      location: "",
      image_url: "",
      start_date: null,
      end_date: null,
      selectedTags: [],
    });
    setEditError(null);
  };

  const handleEditSave = async () => {
    if (!tourToEdit) return;

    try {
      setEditLoading(true);
      setEditError(null);

      // Translate name, description, and location to all languages using Gemini
      console.log("🔄 Translating name:", editFormData.name);
      const nameTranslations = editFormData.name
        ? await translateText(editFormData.name)
        : { sr: "", bs: "", de: "", en: "" };

      // Add delay between requests to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("🔄 Translating description:", editFormData.description);
      const descriptionTranslations = editFormData.description
        ? await translateText(editFormData.description)
        : { sr: "", bs: "", de: "", en: "" };

      // Add delay between requests to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("🔄 Translating location:", editFormData.location);
      const locationTranslations = editFormData.location
        ? await translateText(editFormData.location)
        : { sr: "", bs: "", de: "", en: "" };

      const updateData: any = {
        // Old columns (for backward compatibility)
        name: editFormData.name,
        description: editFormData.description || null,
        location: editFormData.location || null,
        // New language-specific columns
        name_sr: editFormData.name,
        name_bs: nameTranslations.bs,
        name_de: nameTranslations.de,
        name_en: nameTranslations.en,
        description_sr: editFormData.description || null,
        description_bs: descriptionTranslations.bs || null,
        description_de: descriptionTranslations.de || null,
        description_en: descriptionTranslations.en || null,
        price: editFormData.price ? parseFloat(editFormData.price) : null,
        location_sr: editFormData.location || null,
        location_bs: locationTranslations.bs || null,
        location_de: locationTranslations.de || null,
        location_en: locationTranslations.en || null,
        image_url: editFormData.image_url || null,
      };

      // Add start_date if provided
      if (editFormData.start_date) {
        updateData.start_date = editFormData.start_date
          .toISOString()
          .split("T")[0];
      }

      // Add end_date if provided
      if (editFormData.end_date) {
        updateData.end_date = editFormData.end_date.toISOString().split("T")[0];
      }

      console.log("💾 Update data:", updateData);

      const { error } = await supabase
        .from("tours")
        .update(updateData)
        .eq("id", tourToEdit.id);

      if (error) {
        console.error("Error updating tour:", error);
        setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
        return;
      }

      // Update tour_tags relations
      // First, delete existing tags
      await supabase.from("tour_tags").delete().eq("tour_id", tourToEdit.id);

      // Then, insert new tags
      if (editFormData.selectedTags.length > 0) {
        const tourTagsData = editFormData.selectedTags.map((tagId) => ({
          tour_id: tourToEdit.id,
          tag_id: tagId,
        }));

        const { error: tagsError } = await supabase
          .from("tour_tags")
          .insert(tourTagsData);

        if (tagsError) {
          console.error("Error updating tour tags:", tagsError);
        }
      }

      // Refresh tours to get updated tags
      await fetchTours();
      handleEditCancel();
    } catch (error) {
      console.error("Error:", error);
      setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
    } finally {
      setEditLoading(false);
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
        .from("tours")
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
        .from("tours")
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

  const handleAddClick = () => {
    setAddFormData({
      name: "",
      description: "",
      price: "",
      location: "",
      image_url: "",
      start_date: null,
      end_date: null,
      selectedTags: [],
    });
    setAddError(null);
    setAddDialogOpen(true);
  };

  const handleAddCancel = () => {
    setAddDialogOpen(false);
    setAddFormData({
      name: "",
      description: "",
      price: "",
      location: "",
      image_url: "",
      start_date: null,
      end_date: null,
      selectedTags: [],
    });
    setAddError(null);
  };

  const handleAddSave = async () => {
    try {
      setAddLoading(true);
      setAddError(null);

      // Translate name, description, and location to all languages using Gemini
      console.log("🔄 Translating name:", addFormData.name);
      const nameTranslations = addFormData.name
        ? await translateText(addFormData.name)
        : { sr: "", bs: "", de: "", en: "" };

      // Add delay between requests to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("🔄 Translating description:", addFormData.description);
      const descriptionTranslations = addFormData.description
        ? await translateText(addFormData.description)
        : { sr: "", bs: "", de: "", en: "" };

      // Add delay between requests to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("🔄 Translating location:", addFormData.location);
      const locationTranslations = addFormData.location
        ? await translateText(addFormData.location)
        : { sr: "", bs: "", de: "", en: "" };

      const insertData: any = {
        // Old columns (for backward compatibility)
        name: addFormData.name,
        description: addFormData.description,
        location: addFormData.location,
        // New language-specific columns
        name_sr: addFormData.name,
        name_bs: nameTranslations.bs,
        name_de: nameTranslations.de,
        name_en: nameTranslations.en,
        description_sr: addFormData.description,
        description_bs: descriptionTranslations.bs,
        description_de: descriptionTranslations.de,
        description_en: descriptionTranslations.en,
        price: addFormData.price ? parseFloat(addFormData.price) : null,
        location_sr: addFormData.location,
        location_bs: locationTranslations.bs,
        location_de: locationTranslations.de,
        location_en: locationTranslations.en,
        image_url: addFormData.image_url || null,
      };

      // Add start_date if provided
      if (addFormData.start_date) {
        insertData.start_date = addFormData.start_date
          .toISOString()
          .split("T")[0];
      }

      // Add end_date if provided
      if (addFormData.end_date) {
        insertData.end_date = addFormData.end_date.toISOString().split("T")[0];
      }

      console.log("💾 Insert data:", insertData);

      const { data, error } = await supabase
        .from("tours")
        .insert([insertData])
        .select();

      if (error) {
        console.error("Error adding tour:", error);
        setAddError("Greška pri dodavanju ture. Pokušajte ponovo.");
        return;
      }

      // Add tour_tags relations
      if (data && data.length > 0 && addFormData.selectedTags.length > 0) {
        const newTourId = data[0].id;
        const tourTagsData = addFormData.selectedTags.map((tagId) => ({
          tour_id: newTourId,
          tag_id: tagId,
        }));

        const { error: tagsError } = await supabase
          .from("tour_tags")
          .insert(tourTagsData);

        if (tagsError) {
          console.error("Error adding tour tags:", tagsError);
        }
      }

      // Refresh tours to get updated tags
      await fetchTours();
      handleAddCancel();
    } catch (error) {
      console.error("Error:", error);
      setAddError("Greška pri dodavanju ture. Pokušajte ponovo.");
    } finally {
      setAddLoading(false);
    }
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
        .from("tours")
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
        .from("tours")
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

  useEffect(() => {
    fetchTours();
    fetchTags();
  }, []);

  const instructions = [
    "Izlistane su sve ture.",
    'Klikom na dugme "Obriši turu", će obrisati turu.',
    'Klikom na dugme "Izmeni turu", će ti omogućiti da izmeniš neke informacije o turi, posle klikneš na "Sačuvaj izmene" i izmene će biti sačuvane.',
    'Klikom na dugme "Dodaj novu turu", otvoriće ti se panel gde možeš da dodaš novu turu.',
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
            Sve ture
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

      {/* Add New Tour Button */}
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
          Dodaj novu turu
        </Typography>
      </Button>

      {/* Tours List */}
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
            Naziv ture
          </Typography>
        </Box>

        {/* Tours Rows */}
        {loading ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Učitavanje tura...</Typography>
          </Box>
        ) : tours.length === 0 ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Nema tura.</Typography>
          </Box>
        ) : (
          tours.map((tour) => (
            <Box
              key={tour.id}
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
                {tour.name_sr || tour.name}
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
                  onClick={() => handleDeleteClick(tour)}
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
                  onClick={() => handleEditClick(tour)}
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

      {/* Edit Tour Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {}}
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
          Izmeni turu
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
              label="Naziv ture"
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
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Price Field */}
            <TextField
              label="Cena (€)"
              type="number"
              value={editFormData.price}
              onChange={(e) =>
                setEditFormData((prev) => ({ ...prev, price: e.target.value }))
              }
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Start Date Field */}
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={sr}
            >
              <DatePicker
                label="Početni datum"
                value={editFormData.start_date}
                onChange={(newValue) =>
                  setEditFormData((prev) => ({
                    ...prev,
                    start_date: newValue,
                  }))
                }
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px !important",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderRadius: "12px !important",
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>

            {/* End Date Field */}
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={sr}
            >
              <DatePicker
                label="Krajnji datum (opciono)"
                value={editFormData.end_date}
                onChange={(newValue) =>
                  setEditFormData((prev) => ({
                    ...prev,
                    end_date: newValue,
                  }))
                }
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px !important",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderRadius: "12px !important",
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>

            {/* Location Field */}
            <TextField
              label="Lokacija"
              value={editFormData.location}
              onChange={(e) =>
                setEditFormData((prev) => ({
                  ...prev,
                  location: e.target.value,
                }))
              }
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Tags Selection */}
            <Box>
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  marginBottom: "8px",
                  color: "#666",
                }}
              >
                Oznake (Tags)
              </Typography>
              <FormGroup
                sx={{
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "12px",
                  maxHeight: "200px",
                  overflowY: "auto",
                }}
              >
                {availableTags.map((tag) => (
                  <FormControlLabel
                    key={tag.id}
                    control={
                      <Checkbox
                        checked={editFormData.selectedTags.includes(tag.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditFormData((prev) => ({
                              ...prev,
                              selectedTags: [...prev.selectedTags, tag.id],
                            }));
                          } else {
                            setEditFormData((prev) => ({
                              ...prev,
                              selectedTags: prev.selectedTags.filter(
                                (id) => id !== tag.id
                              ),
                            }));
                          }
                        }}
                      />
                    }
                    label={tag.name}
                  />
                ))}
              </FormGroup>
            </Box>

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
                Slika ture
              </Typography>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: "none" }}
                id="image-upload"
              />
              <label htmlFor="image-upload">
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

      {/* Add Tour Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => {}}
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
          Dodaj novu turu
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
              label="Naziv ture"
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
              rows={3}
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Price Field */}
            <TextField
              label="Cena (€)"
              type="number"
              value={addFormData.price}
              onChange={(e) =>
                setAddFormData((prev) => ({ ...prev, price: e.target.value }))
              }
              fullWidth
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Start Date Field */}
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={sr}
            >
              <DatePicker
                label="Početni datum"
                value={addFormData.start_date}
                onChange={(newValue) =>
                  setAddFormData((prev) => ({
                    ...prev,
                    start_date: newValue,
                  }))
                }
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                    sx: {
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px !important",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderRadius: "12px !important",
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>

            {/* End Date Field */}
            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={sr}
            >
              <DatePicker
                label="Krajnji datum (opciono)"
                value={addFormData.end_date}
                onChange={(newValue) =>
                  setAddFormData((prev) => ({
                    ...prev,
                    end_date: newValue,
                  }))
                }
                slotProps={{
                  textField: {
                    fullWidth: true,
                    sx: {
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px !important",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderRadius: "12px !important",
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>

            {/* Location Field */}
            <TextField
              label="Lokacija"
              value={addFormData.location}
              onChange={(e) =>
                setAddFormData((prev) => ({
                  ...prev,
                  location: e.target.value,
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

            {/* Tags Selection */}
            <Box>
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  marginBottom: "8px",
                  color: "#666",
                }}
              >
                Oznake (Tags)
              </Typography>
              <FormGroup
                sx={{
                  padding: "12px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "12px",
                  maxHeight: "200px",
                  overflowY: "auto",
                }}
              >
                {availableTags.map((tag) => (
                  <FormControlLabel
                    key={tag.id}
                    control={
                      <Checkbox
                        checked={addFormData.selectedTags.includes(tag.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAddFormData((prev) => ({
                              ...prev,
                              selectedTags: [...prev.selectedTags, tag.id],
                            }));
                          } else {
                            setAddFormData((prev) => ({
                              ...prev,
                              selectedTags: prev.selectedTags.filter(
                                (id) => id !== tag.id
                              ),
                            }));
                          }
                        }}
                      />
                    }
                    label={tag.name}
                  />
                ))}
              </FormGroup>
            </Box>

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
                Slika ture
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
              !addFormData.name.trim() ||
              !addFormData.description.trim() ||
              !addFormData.price.trim() ||
              !addFormData.start_date ||
              !addFormData.location.trim()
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
              {addLoading ? "Dodavanje..." : "Dodaj turu"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>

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
            Da li ste sigurni da želite da obrišete turu "
            {tourToDelete?.name_sr || tourToDelete?.name}"?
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
    </Box>
  );
}

export default Tours;

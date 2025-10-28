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
  CircularProgress,
} from "@mui/material";
import { Trash, PencilSimple, Plus, ArrowLeft, User } from "phosphor-react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { translateText } from "../../lib/geminiTranslation";

interface FAQItem {
  id: string;
  question_sr: string;
  question_bs?: string | null;
  question_de?: string | null;
  question_en?: string | null;
  answer_sr?: string | null;
  answer_bs?: string | null;
  answer_de?: string | null;
  answer_en?: string | null;
}

function FAQ() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState<FAQItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [faqToEdit, setFaqToEdit] = useState<FAQItem | null>(null);
  const [editFormData, setEditFormData] = useState({
    question: "",
    answer: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    question: "",
    answer: "",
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

  const fetchFAQs = async () => {
    try {
      const { data, error } = await supabase
        .from("faq")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching FAQs:", error);
      } else {
        setFaqs(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (faq: FAQItem) => {
    setFaqToDelete(faq);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!faqToDelete) {
      return;
    }

    try {
      const { error } = await supabase
        .from("faq")
        .delete()
        .eq("id", faqToDelete.id);

      if (error) {
        console.error("Error deleting FAQ:", error);
      } else {
        setFaqs(faqs.filter((faq) => faq.id !== faqToDelete.id));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setDeleteDialogOpen(false);
      setFaqToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setFaqToDelete(null);
  };

  const handleEditClick = (faq: FAQItem) => {
    setFaqToEdit(faq);
    setEditFormData({
      question: faq.question_sr || "",
      answer: faq.answer_sr || "",
    });
    setEditError(null);
    setEditDialogOpen(true);
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setFaqToEdit(null);
    setEditFormData({
      question: "",
      answer: "",
    });
    setEditError(null);
  };

  const handleEditSave = async () => {
    if (!faqToEdit) return;

    setEditLoading(true);
    setEditError(null);

    try {
      // Translate to all languages using Gemini
      console.log("🔄 Translating question:", editFormData.question);
      const questionTranslations = await translateText(editFormData.question);

      console.log("🔄 Translating answer:", editFormData.answer);
      const answerTranslations = editFormData.answer
        ? await translateText(editFormData.answer)
        : { sr: "", bs: "", de: "", en: "" };

      const updateData = {
        question_sr: editFormData.question,
        question_bs: questionTranslations.bs,
        question_de: questionTranslations.de,
        question_en: questionTranslations.en,
        answer_sr: editFormData.answer || null,
        answer_bs: answerTranslations.bs || null,
        answer_de: answerTranslations.de || null,
        answer_en: answerTranslations.en || null,
      };

      console.log("💾 Update data:", updateData);

      const { error } = await supabase
        .from("faq")
        .update(updateData)
        .eq("id", faqToEdit.id);

      if (error) {
        console.error("Error updating FAQ:", error);
        setEditError("Greška pri čuvanju izmena. Pokušajte ponovo.");
      } else {
        setFaqs(
          faqs.map((faq) =>
            faq.id === faqToEdit.id ? { ...faq, ...updateData } : faq
          )
        );
        handleEditCancel();
      }
    } catch (error) {
      console.error("Error:", error);
      setEditError("Greška pri prevođenju ili čuvanju. Pokušajte ponovo.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleAddClick = () => {
    setAddFormData({
      question: "",
      answer: "",
    });
    setAddError(null);
    setAddDialogOpen(true);
  };

  const handleAddCancel = () => {
    setAddDialogOpen(false);
    setAddFormData({
      question: "",
      answer: "",
    });
    setAddError(null);
  };

  const handleAddSave = async () => {
    setAddLoading(true);
    setAddError(null);

    try {
      // Translate to all languages using Gemini
      console.log("🔄 Translating question:", addFormData.question);
      const questionTranslations = await translateText(addFormData.question);

      console.log("🔄 Translating answer:", addFormData.answer);
      const answerTranslations = addFormData.answer
        ? await translateText(addFormData.answer)
        : { sr: "", bs: "", de: "", en: "" };

      const insertData = {
        question_sr: addFormData.question,
        question_bs: questionTranslations.bs,
        question_de: questionTranslations.de,
        question_en: questionTranslations.en,
        answer_sr: addFormData.answer || null,
        answer_bs: answerTranslations.bs || null,
        answer_de: answerTranslations.de || null,
        answer_en: answerTranslations.en || null,
      };

      console.log("💾 Insert data:", insertData);

      const { data, error } = await supabase
        .from("faq")
        .insert([insertData])
        .select();

      if (error) {
        console.error("Error adding FAQ:", error);
        setAddError("Greška pri dodavanju pitanja. Pokušajte ponovo.");
      } else {
        if (data && data[0]) {
          setFaqs([data[0], ...faqs]);
        }
        handleAddCancel();
      }
    } catch (error) {
      console.error("Error:", error);
      setAddError("Greška pri prevođenju ili čuvanju. Pokušajte ponovo.");
    } finally {
      setAddLoading(false);
    }
  };

  useEffect(() => {
    fetchFAQs();
  }, []);

  const instructions = [
    "Izlistana su sva često postavljana pitanja.",
    "Unesi pitanje i odgovor NA SRPSKOM - prevod na druge jezike se dešava automatski! 🌍",
    'Klikni "Dodaj pitanje" i aplikacija automatski prevodi na bosanski, nemački i engleski.',
    "Korisnici će videti sadržaj na jeziku koji izaberu.",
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
            Često postavljana pitanja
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

      {/* Add New FAQ Button */}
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
          Dodaj novo pitanje
        </Typography>
      </Button>

      {/* FAQs List */}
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
            Pitanje (Srpski)
          </Typography>
        </Box>

        {/* FAQs Rows */}
        {loading ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Učitavanje pitanja...</Typography>
          </Box>
        ) : faqs.length === 0 ? (
          <Box sx={{ padding: "20px", textAlign: "center" }}>
            <Typography>Nema pitanja.</Typography>
          </Box>
        ) : (
          faqs.map((faq) => (
            <Box
              key={faq.id}
              sx={{
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 10px",
                gap: "10px",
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
                {faq.question_sr}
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
                  onClick={() => handleDeleteClick(faq)}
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
                  onClick={() => handleEditClick(faq)}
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
            Da li ste sigurni da želite da obrišete pitanje "
            {faqToDelete?.question_sr}"?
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

      {/* Edit FAQ Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {}}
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
          Izmeni pitanje
        </DialogTitle>
        <DialogContent sx={{ padding: "0 0 20px 0", overflow: "visible" }}>
          {editError && (
            <Alert severity="error" sx={{ marginBottom: "16px" }}>
              {editError}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Question Field */}
            <TextField
              label="Pitanje (Srpski)"
              value={editFormData.question}
              onChange={(e) =>
                setEditFormData((prev) => ({
                  ...prev,
                  question: e.target.value,
                }))
              }
              fullWidth
              required
              helperText="Prevod na druge jezike se dešava automatski 🌍"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Answer Field */}
            <TextField
              label="Odgovor (Srpski)"
              value={editFormData.answer}
              onChange={(e) =>
                setEditFormData((prev) => ({ ...prev, answer: e.target.value }))
              }
              fullWidth
              multiline
              rows={4}
              helperText="Prevod na druge jezike se dešava automatski 🌍"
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
            disabled={editLoading || !editFormData.question.trim()}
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
            {editLoading && (
              <CircularProgress size={16} sx={{ color: "#1976d2", mr: 1 }} />
            )}
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#1976d2",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              {editLoading ? "Prevođenje i čuvanje..." : "Sačuvaj izmene"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add FAQ Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => {}}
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
          Dodaj novo pitanje
        </DialogTitle>
        <DialogContent sx={{ padding: "0 0 20px 0", overflow: "visible" }}>
          {addError && (
            <Alert severity="error" sx={{ marginBottom: "16px" }}>
              {addError}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Question Field */}
            <TextField
              label="Pitanje (Srpski) *"
              value={addFormData.question}
              onChange={(e) =>
                setAddFormData((prev) => ({
                  ...prev,
                  question: e.target.value,
                }))
              }
              fullWidth
              required
              helperText="Prevod na druge jezike se dešava automatski 🌍"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            {/* Answer Field */}
            <TextField
              label="Odgovor (Srpski)"
              value={addFormData.answer}
              onChange={(e) =>
                setAddFormData((prev) => ({ ...prev, answer: e.target.value }))
              }
              fullWidth
              multiline
              rows={4}
              helperText="Prevod na druge jezike se dešava automatski 🌍"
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
            disabled={addLoading || !addFormData.question.trim()}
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
            {addLoading && (
              <CircularProgress size={16} sx={{ color: "#1976d2", mr: 1 }} />
            )}
            <Typography
              sx={{
                fontSize: "1rem",
                lineHeight: "160%",
                color: "#1976d2",
                fontFamily: "'Satoshi', sans-serif !important",
                fontWeight: 500,
              }}
            >
              {addLoading ? "Prevođenje i čuvanje..." : "Dodaj pitanje"}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default FAQ;

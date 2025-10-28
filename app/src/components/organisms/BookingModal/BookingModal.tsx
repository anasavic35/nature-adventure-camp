import React, { useState } from "react";
import { X, Compass } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import FootprintsIcon from "../../atoms/FootprintsIcon/FootprintsIcon";
import "./BookingModal.css";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tourName: string;
  onSubmit: (formData: BookingFormData) => void;
}

interface BookingFormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  tourName,
  onSubmit,
}) => {
  const { currentLanguage, t } = useLanguage();
  const [formData, setFormData] = useState<BookingFormData>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const [errors, setErrors] = useState<Partial<BookingFormData>>({});
  const [isClosing, setIsClosing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen && !isClosing) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name as keyof BookingFormData]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateField = (name: keyof BookingFormData, value: string) => {
    let message = "";
    if (!value.trim()) {
      if (name === "firstName")
        message = t("booking.firstNameRequired") || t("firstNameRequired");
      if (name === "lastName")
        message = t("booking.lastNameRequired") || t("lastNameRequired");
      if (name === "phone")
        message = t("booking.phoneRequired") || t("phoneRequired");
      if (name === "email")
        message = t("booking.emailRequired") || t("emailRequired");
    } else if (name === "email") {
      if (!/\S+@\S+\.\S+/.test(value))
        message = t("booking.emailInvalid") || t("emailInvalid");
    } else if (name === "phone") {
      if (!/[+0-9()\-\s]{7,}/.test(value))
        message = t("booking.phoneInvalid") || t("phoneRequired");
    }

    setErrors((prev) => ({ ...prev, [name]: message }));
    return !message;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateField(name as keyof BookingFormData, value);
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<BookingFormData> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t("firstNameRequired");
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = t("lastNameRequired");
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t("phoneRequired");
    }

    if (!formData.email.trim()) {
      newErrors.email = t("emailRequired");
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t("emailInvalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      // Show success screen
      setIsSubmitted(true);
      // Reset form after successful submission
      setFormData({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
      });
      // Auto close after 3 seconds
      setTimeout(() => {
        handleClose();
      }, 3000);
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setIsSubmitted(false); // Reset submission state
      onClose();
    }, 300); // Animation duration
  };

  const getPlaceholder = (field: string) => {
    const placeholders = {
      firstName: currentLanguage === "en" ? "First Name" : "Ime",
      lastName: currentLanguage === "en" ? "Last Name" : "Prezime",
      phone: currentLanguage === "en" ? "Phone Number" : "Broj telefona",
      email: "Email",
    };
    return placeholders[field as keyof typeof placeholders];
  };

  const getTitle = () => {
    if (currentLanguage === "en") {
      return `Book tour: ${tourName}`;
    } else if (currentLanguage === "de") {
      return `Tour buchen: ${tourName}`;
    } else if (currentLanguage === "bs") {
      return `Rezerviši turu: ${tourName}`;
    }
    return `Rezerviši turu: ${tourName}`;
  };

  const getDescription = () => {
    if (currentLanguage === "en") {
      return "Fill out the form and our team will contact you as soon as possible.";
    } else if (currentLanguage === "de") {
      return "Füllen Sie das Formular aus und unser Team wird Sie so schnell wie möglich kontaktieren.";
    } else if (currentLanguage === "bs") {
      return "Popuni formu i naš tim će vas kontaktirati u najkraćem roku.";
    }
    return "Popuni formu i naš tim će vas kontaktirati u najkraćem roku.";
  };

  const getButtonText = () => {
    if (currentLanguage === "en") {
      return "Book";
    } else if (currentLanguage === "de") {
      return "Buchen";
    } else if (currentLanguage === "bs") {
      return "Rezerviši";
    }
    return "Rezerviši";
  };

  const getSuccessMessage = () => {
    if (currentLanguage === "en") {
      return "The first step towards your adventure has been successfully taken!";
    } else if (currentLanguage === "de") {
      return "Der erste Schritt zu deinem Abenteuer wurde erfolgreich gemacht!";
    } else if (currentLanguage === "bs") {
      return "Prvi korak ka tvojoj avanturi je uspešno napravljen!";
    }
    return "Prvi korak ka tvojoj avanturi je uspešno napravljen!";
  };

  return (
    <div className={`booking-modal-overlay ${isClosing ? "closing" : ""}`}>
      <div
        className={`booking-modal ${isClosing ? "closing" : ""}`}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
      >
        {/* Close Button */}
        <div className="booking-modal-header">
          <button
            className="booking-modal-close"
            onClick={handleClose}
            aria-label={t("close")}
            type="button"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* Success Screen */}
        {isSubmitted ? (
          <div className="booking-modal-success">
            <div className="booking-modal-success-icon">
              <FootprintsIcon size={120} className="success-footprints" />
            </div>
            <h2 className="booking-modal-success-message">
              {getSuccessMessage()}
            </h2>
          </div>
        ) : (
          <>
            {/* Title and Description */}
            <div className="booking-modal-content">
              <h2 id="booking-modal-title" className="booking-modal-title">
                {getTitle()}
              </h2>
              <p className="booking-modal-description">{getDescription()}</p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="booking-modal-form">
                <div className="booking-modal-inputs">
                  <div className="booking-modal-input-group">
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      placeholder=" "
                      className={`booking-modal-input ${
                        errors.firstName ? "error" : ""
                      }`}
                      aria-label={getPlaceholder("firstName")}
                      required
                    />
                    <label className="booking-modal-label">
                      {getPlaceholder("firstName")}
                    </label>
                    <span className="booking-modal-error" aria-live="polite">
                      {errors.firstName || "\u00A0"}
                    </span>
                  </div>

                  <div className="booking-modal-input-group">
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      placeholder=" "
                      className={`booking-modal-input ${
                        errors.lastName ? "error" : ""
                      }`}
                      aria-label={getPlaceholder("lastName")}
                      required
                    />
                    <label className="booking-modal-label">
                      {getPlaceholder("lastName")}
                    </label>
                    <span className="booking-modal-error" aria-live="polite">
                      {errors.lastName || "\u00A0"}
                    </span>
                  </div>

                  <div className="booking-modal-input-group">
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      placeholder=" "
                      className={`booking-modal-input ${
                        errors.phone ? "error" : ""
                      }`}
                      pattern="[+0-9()\-\s]{7,}"
                      inputMode="tel"
                      aria-label={getPlaceholder("phone")}
                      required
                    />
                    <label className="booking-modal-label">
                      {getPlaceholder("phone")}
                    </label>
                    <span className="booking-modal-error" aria-live="polite">
                      {errors.phone || "\u00A0"}
                    </span>
                  </div>

                  <div className="booking-modal-input-group">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      placeholder=" "
                      className={`booking-modal-input ${
                        errors.email ? "error" : ""
                      }`}
                      aria-label={getPlaceholder("email")}
                      required
                    />
                    <label className="booking-modal-label">
                      {getPlaceholder("email")}
                    </label>
                    <span className="booking-modal-error" aria-live="polite">
                      {errors.email || "\u00A0"}
                    </span>
                  </div>
                </div>

                <button type="submit" className="booking-modal-submit">
                  <span>{getButtonText()}</span>
                  <Compass size={20} weight="regular" aria-hidden="true" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingModal;

import React, { useState, useEffect } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import Accordion from "../../molecules/Accordion/Accordion";
import "./FAQSection.css";

interface FAQItem {
  id: string;
  question_sr?: string;
  answer_sr?: string;
  question_bs?: string;
  answer_bs?: string;
  question_de?: string;
  answer_de?: string;
  question_en?: string;
  answer_en?: string;
  question?: string;
  answer?: string;
  title?: string;
  description?: string;
}

interface AccordionItem {
  question: string;
  answer: string;
}

const FAQSection: React.FC = () => {
  const { currentLanguage } = useLanguage();
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFAQ = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("faq")
          .select("*")
          .order("id", { ascending: true });

        if (error) {
          throw error;
        }

        setFaqItems(data || []);
      } catch (err) {
        console.error("Error fetching FAQ:", err);
        setError("Failed to load FAQ items");
      } finally {
        setLoading(false);
      }
    };

    fetchFAQ();
  }, []);

  const getLocalizedText = (
    item: FAQItem,
    field: "question" | "answer"
  ): string => {
    // Try localized field first (e.g., question_en, answer_de)
    const localizedField = `${field}_${currentLanguage}` as keyof FAQItem;
    const localizedValue = item[localizedField] as string;

    // Fallback to Serbian (our primary language)
    const serbianField = `${field}_sr` as keyof FAQItem;
    const serbianValue = item[serbianField] as string;

    // Fallback to Bosnian
    const bosnianField = `${field}_bs` as keyof FAQItem;
    const bosnianValue = item[bosnianField] as string;

    // Try old simple field names (question/answer) for backward compatibility
    const simpleField = field as keyof FAQItem;
    const simpleValue = item[simpleField] as string;

    // Try alternative field names (title/description)
    const altField = field === "question" ? "title" : "description";
    const altValue = item[altField as keyof FAQItem] as string;

    // Return first available value
    return String(
      localizedValue ||
        serbianValue ||
        bosnianValue ||
        simpleValue ||
        altValue ||
        ""
    );
  };

  const getTitle = () => {
    if (currentLanguage === "en") {
      return "Frequently Asked Questions";
    } else if (currentLanguage === "de") {
      return "Häufig gestellte Fragen";
    }
    return "Često postavljena pitanja";
  };

  if (loading) {
    return (
      <section className="faq-section" aria-labelledby="faq-section-title">
        <div className="faq-container">
          <h2 id="faq-section-title" className="faq-title">
            {getTitle()}
          </h2>
          <div className="faq-loading" role="status" aria-live="polite">
            Loading...
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="faq-section" aria-labelledby="faq-section-title">
        <div className="faq-container">
          <h2 id="faq-section-title" className="faq-title">
            {getTitle()}
          </h2>
          <div className="faq-error" role="alert">
            {error}
          </div>
        </div>
      </section>
    );
  }

  // Show message if no FAQ items available
  if (faqItems.length === 0) {
    return (
      <section className="faq-section" aria-labelledby="faq-section-title">
        <div className="faq-container">
          <h2 id="faq-section-title" className="faq-title">
            {getTitle()}
          </h2>
          <div className="faq-content">
            <p
              style={{
                textAlign: "center",
                color: "var(--color-text-dark)",
                fontFamily: "var(--font-family-primary)",
              }}
            >
              Nema dostupnih FAQ stavki trenutno.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const accordionItems: AccordionItem[] = faqItems.map((item) => ({
    question: getLocalizedText(item, "question"),
    answer: getLocalizedText(item, "answer"),
  }));

  return (
    <section className="faq-section" aria-labelledby="faq-section-title">
      <div className="faq-container">
        <h2 id="faq-section-title" className="faq-title">
          {getTitle()}
        </h2>
        <div className="faq-content">
          <Accordion items={accordionItems} />
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

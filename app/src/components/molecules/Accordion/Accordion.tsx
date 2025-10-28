import React, { useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import "./Accordion.css";

interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen?: boolean;
  onToggle?: () => void;
}

interface AccordionProps {
  items: AccordionItemProps[];
  className?: string;
}

const AccordionItem: React.FC<AccordionItemProps & { itemId: string }> = ({
  question,
  answer,
  isOpen = false,
  onToggle,
  itemId,
}) => {
  const questionId = `accordion-question-${itemId}`;
  const answerId = `accordion-answer-${itemId}`;

  return (
    <div className={`accordion-item ${isOpen ? "open" : ""}`} role="listitem">
      <button
        className="accordion-question"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={answerId}
        id={questionId}
        type="button"
      >
        <span className="accordion-question-text">{question}</span>
        <CaretDown
          size={24}
          weight="regular"
          className={`accordion-icon ${isOpen ? "rotated" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        className={`accordion-answer ${isOpen ? "open" : ""}`}
        id={answerId}
        role="region"
        aria-labelledby={questionId}
      >
        <div className="accordion-answer-content">{answer}</div>
      </div>
    </div>
  );
};

const Accordion: React.FC<AccordionProps> = ({ items, className = "" }) => {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const handleToggle = (index: number) => {
    setOpenIndexes(
      (prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index) // Remove if already open
          : [...prev, index] // Add if closed
    );
  };

  return (
    <div className={`accordion ${className}`} role="list">
      {items && items.length > 0 ? (
        items.map((item, index) => (
          <AccordionItem
            key={index}
            itemId={`${index}`}
            question={item.question}
            answer={item.answer}
            isOpen={openIndexes.includes(index)}
            onToggle={() => handleToggle(index)}
          />
        ))
      ) : (
        <div>No FAQ items available</div>
      )}
    </div>
  );
};

export default Accordion;

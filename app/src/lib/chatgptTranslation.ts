/**
 * ChatGPT Translation Service
 *
 * Automatically translates Serbian text to Bosnian, German, and English
 * using OpenAI's ChatGPT API (GPT-3.5-turbo)
 */

export type SupportedLanguage = "sr" | "bs" | "de" | "en";

interface TranslationResult {
  sr: string;
  bs: string;
  de: string;
  en: string;
}

/**
 * Translates text from Serbian to all supported languages using ChatGPT
 * @param text - Text to translate (in Serbian)
 * @returns Object with translations for all languages
 */
export async function translateText(text: string): Promise<TranslationResult> {
  // If text is empty, return empty strings
  if (!text || text.trim() === "") {
    return {
      sr: "",
      bs: "",
      de: "",
      en: "",
    };
  }

  const apiKey = process.env.REACT_APP_OPENAI_API_KEY;

  if (!apiKey) {
    console.warn(
      "OpenAI API key not found. Using Serbian text for all languages."
    );
    return {
      sr: text,
      bs: text,
      de: text,
      en: text,
    };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a professional translator. Translate the Serbian text to Bosnian, German, and English.
Return ONLY a JSON object with this exact format (no additional text):
{
  "bs": "bosnian translation",
  "de": "german translation",
  "en": "english translation"
}

Rules:
- Keep proper nouns (names, places) unchanged
- Maintain the same tone and style
- For Bosnian: use Latin script, keep it very close to Serbian (mostly same)
- For German: use formal tone
- For English: use natural, fluent English`,
          },
          {
            role: "user",
            content: text,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("OpenAI API error:", errorData);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const translationsText = data.choices[0].message.content;

    // Parse the JSON response
    const translations = JSON.parse(translationsText);

    return {
      sr: text, // Keep original Serbian text
      bs: translations.bs || text,
      de: translations.de || text,
      en: translations.en || text,
    };
  } catch (error) {
    console.error("Translation error:", error);
    // Return original text for all languages if translation fails
    return {
      sr: text,
      bs: text,
      de: text,
      en: text,
    };
  }
}

/**
 * Translates multiple fields at once
 * Useful for translating question + answer together
 */
export async function translateFields(fields: {
  [key: string]: string;
}): Promise<{ [key: string]: TranslationResult }> {
  const result: { [key: string]: TranslationResult } = {};

  for (const [fieldName, fieldValue] of Object.entries(fields)) {
    if (fieldValue && fieldValue.trim() !== "") {
      result[fieldName] = await translateText(fieldValue);
    } else {
      result[fieldName] = {
        sr: "",
        bs: "",
        de: "",
        en: "",
      };
    }
  }

  return result;
}

/**
 * Example usage:
 *
 * const translations = await translateText("Zdravo svima");
 * // Returns:
 * // {
 * //   sr: "Zdravo svima",
 * //   bs: "Zdravo svima",
 * //   de: "Hallo zusammen",
 * //   en: "Hello everyone"
 * // }
 *
 * // For multiple fields:
 * const result = await translateFields({
 *   question: "Šta je planinarenje?",
 *   answer: "Planinarenje je aktivnost..."
 * });
 * // Returns:
 * // {
 * //   question: { sr: "...", bs: "...", de: "...", en: "..." },
 * //   answer: { sr: "...", bs: "...", de: "...", en: "..." }
 * // }
 */

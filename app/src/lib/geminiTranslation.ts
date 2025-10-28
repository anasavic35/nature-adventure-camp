/**
 * Google Gemini Translation Service (FREE!)
 *
 * Automatically translates Serbian text to Bosnian, German, and English
 * using Google's Gemini API (completely FREE!)
 */

export type SupportedLanguage = "sr" | "bs" | "de" | "en";

interface TranslationResult {
  sr: string;
  bs: string;
  de: string;
  en: string;
}

/**
 * Translates text from Serbian to all supported languages using Gemini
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

  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;

  if (!apiKey) {
    console.warn(
      "Gemini API key not found. Using Serbian text for all languages."
    );
    return {
      sr: text,
      bs: text,
      de: text,
      en: text,
    };
  }

  try {
    console.log("🌍 Starting Gemini translation for:", text);

    // Retry logic for API overload
    let response;
    let lastError;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`🔄 Attempt ${attempt}/3 for translation`);

        response = await fetch(
          `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Translate from Serbian to Bosnian, German, and English. Return only JSON:
{"bs":"...","de":"...","en":"..."}

Text: ${text}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 2000,
              },
            }),
          }
        );

        // If successful, break out of retry loop
        if (response.ok) {
          break;
        }

        // If 503 (overloaded), wait and retry
        if (response.status === 503) {
          console.log(
            `⏳ API overloaded, waiting ${attempt * 2} seconds before retry...`
          );
          await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
          lastError = new Error(`API overloaded (attempt ${attempt})`);
          continue;
        }

        // For other errors, don't retry
        break;
      } catch (error) {
        lastError = error;
        if (attempt < 3) {
          console.log(
            `⏳ Network error, waiting ${attempt * 2} seconds before retry...`
          );
          await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
        }
      }
    }

    if (!response) {
      throw new Error("Failed to get response from Gemini API after retries");
    }

    console.log("📡 Gemini API response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Gemini API error:", errorData);
      throw new Error(
        `Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    console.log("📦 Gemini API response:", data);

    // Check if response has the expected structure
    if (!data.candidates || !data.candidates[0]) {
      throw new Error("Invalid API response structure");
    }

    const candidate = data.candidates[0];
    console.log("📋 Candidate:", candidate);

    // Extract text from the response
    let translationsText = "";
    if (
      candidate.content &&
      candidate.content.parts &&
      candidate.content.parts[0] &&
      candidate.content.parts[0].text
    ) {
      translationsText = candidate.content.parts[0].text.trim();
    } else {
      console.error(
        "❌ Candidate structure:",
        JSON.stringify(candidate, null, 2)
      );
      throw new Error("No text content in API response");
    }

    console.log("📝 Raw translation text:", translationsText);

    // Clean the response - remove markdown code blocks
    let cleanedText = translationsText;
    if (cleanedText.includes("```json")) {
      cleanedText = cleanedText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "");
    } else if (cleanedText.includes("```")) {
      cleanedText = cleanedText.replace(/```\n?/g, "");
    }

    // Remove any extra whitespace
    cleanedText = cleanedText.trim();

    console.log("🧹 Cleaned text:", cleanedText);

    // Try to parse the JSON response
    let translations;
    try {
      translations = JSON.parse(cleanedText);
      console.log("✅ Parsed translations:", translations);
    } catch (parseError) {
      console.error("❌ JSON parse error:", parseError);
      console.error("❌ Failed to parse text:", cleanedText);

      // If parsing fails, try to extract JSON manually
      const jsonMatch = cleanedText.match(
        /\{[^}]*"bs"[^}]*"de"[^}]*"en"[^}]*\}/
      );
      if (jsonMatch) {
        translations = JSON.parse(jsonMatch[0]);
        console.log("✅ Extracted translations:", translations);
      } else {
        throw new Error(
          `Failed to parse JSON: ${cleanedText.substring(0, 200)}`
        );
      }
    }

    return {
      sr: text, // Keep original Serbian text
      bs: translations.bs || text,
      de: translations.de || text,
      en: translations.en || text,
    };
  } catch (error) {
    console.error("❌ Translation error:", error);
    console.log("🔄 Falling back to original text for all languages");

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

export interface ReadingValidationInput {
  input: string;
  lastValue?: number;
}

export interface ReadingValidationOutput {
  valid: boolean;
  value?: number;
  error?: string;
}

export const validateReading = ({
  input,
  lastValue,
}: ReadingValidationInput): ReadingValidationOutput => {
  const normalized = input.trim();
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/.test(normalized)) {
    return {
      valid: false,
      error: "Bitte einen gültigen Zählerstand eingeben (z. B. 11900,5).",
    };
  }

  const value = Number(normalized.replaceAll(".", "").replace(",", "."));
  if (!Number.isFinite(value) || value > 999999999) {
    return { valid: false, error: "Der Zählerstand ist zu groß." };
  }
  if (lastValue !== undefined && value < lastValue) {
    return {
      valid: false,
      error: "Der neue Zählerstand darf nicht kleiner als der letzte sein.",
    };
  }
  return { valid: true, value };
}

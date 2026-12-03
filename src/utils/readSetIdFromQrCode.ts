import { questionSets } from "@/data/questionSets";

const QR_CODE_PREFIX = "cybercheck:set:";

export function readSetIdFromQRCode(scannedText: string): string | null {
  const cleanedText = scannedText.trim();

  if (cleanedText.startsWith(QR_CODE_PREFIX) === false) {
    return null;
  }

  const possibleSetId = cleanedText.slice(QR_CODE_PREFIX.length);

  const matchingSet = questionSets.find(
    (questionSet) => questionSet.id === possibleSetId,
  );

  if (matchingSet === undefined) {
    return null;
  }

  return matchingSet.id;
}

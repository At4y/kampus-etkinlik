// API "GG-AA-YYYY" verir ve ister, tarih kutusu ise "YYYY-AA-GG" ister.
// Bu iki fonksiyon aradaki çeviriyi yapar.
export function apiToInputDate(date: string): string {
  const [day, month, year] = date.split("-");
  return `${year}-${month}-${day}`;
}

export function inputToApiDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}-${month}-${year}`;
}

// Ekranda uzun biçimde göstermek için, API biçimindeki tarihi alır
export function formatDate(date: string): string {
  return new Date(apiToInputDate(date)).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
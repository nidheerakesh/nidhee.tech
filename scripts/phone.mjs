/** True when text holds a run of ten or more digits that is not made of dates. */
export function hasPhone(text) {
  const plain = text
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\u00a0/g, " ")
    .replace(/(?<![\d+])(?:(?:0?[1-9]|1[0-2])[./ ])?(?:19|20)\d\d(?!\d)/g, "date");
  return (plain.match(/\d[\d\s()./-]{8,}\d/g) ?? []).some((run) => run.replace(/\D/g, "").length >= 10);
}

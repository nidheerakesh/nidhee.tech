/** One meaning in two wordings. Screen readers always get the plain one. */
export function SideText({ sweet, dark, plain = sweet }: { sweet: string; dark: string; plain?: string }) {
  return (
    <>
      <span className="on-sweet" aria-hidden="true">{sweet}</span>
      <span className="on-dark" aria-hidden="true">{dark}</span>
      <span className="sr-only">{plain}</span>
    </>
  );
}

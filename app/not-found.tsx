import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="project">
        <h1 className="page-title">No such slice</h1>
        <p className="statement">This page does not exist, or it has moved.</p>
        <p className="back"><Link href="/">Back to the home page</Link></p>
      </main>
      <SiteFooter />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { diagrams } from "@/components/diagrams";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { projects } from "@/content/projects";

const featured = projects.filter((p) => p.featured);
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => featured.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = featured.find((p) => p.slug === slug);
  return { title: project?.title, description: project?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = featured.findIndex((p) => p.slug === slug);
  const project = featured[index];
  if (!project) notFound();
  const next = featured[(index + 1) % featured.length]!;
  const Diagram = diagrams[slug];

  return (
    <>
      <SiteHeader />
      <main className="project">
        <p className="back"><Link href="/#projects">All projects</Link></p>
        <p className="kicker">{project.kind}, {project.year}</p>
        <h1 className="page-title">{project.title}</h1>
        <p className="statement">{project.summary}</p>
        {project.award && <p className="award">{project.award}</p>}
        <ul className="contact-links">
          {project.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
        </ul>

        <dl className="metrics">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
              {m.caveat && <dd className="caveat">{m.caveat}</dd>}
            </div>
          ))}
        </dl>
        {project.role && <div className="role"><h2>My part</h2><p>{project.role}</p></div>}

        <h2>The problem</h2>
        <p>{project.problem}</p>
        <h2 id="how">How it works</h2>
        {Diagram && <Diagram />}
        <ol className="steps">{project.how?.map((step) => <li key={step}>{step}</li>)}</ol>
        <h2>What to know about the results</h2>
        <ul className="points">{project.limitations?.map((l) => <li key={l}>{l}</li>)}</ul>
        {project.history && <><h2>Where it came from</h2><p>{project.history}</p></>}
        <h2>Built with</h2>
        <p>{project.stack.join(", ")}</p>
        <p className="next">Next project: <Link href={`/projects/${next.slug}/`}>{next.title}</Link></p>
      </main>
      <SiteFooter />
    </>
  );
}

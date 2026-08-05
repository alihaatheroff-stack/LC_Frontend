import { Link } from "react-router-dom";
import { V1SystemPublicHeader } from "./V1SystemPublicHeader";
import { SYSTEM_FEATURES } from "./systemFeatures";

export default function V1Index() {
  const items = [
    { label: "Intro / Welcome", to: "/v1welcome" },
    ...SYSTEM_FEATURES.map((f) => ({ label: `${f.number}. ${f.navLabel}`, to: `/v1system/feature/${f.slug}` })),
    { label: "A-Z Testimony", to: "/v1system/a-z-testimony" },
    { label: "Contact", to: "/v1system/contact" },
  ];
  return (
    <div className="min-h-screen bg-background">
      <V1SystemPublicHeader />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-bold underline underline-offset-4 mb-8">INDEX</h1>
        <ul className="grid md:grid-cols-2 gap-2">
          {items.map((i) => (
            <li key={i.to}>
              <Link to={i.to} className="block px-4 py-3 rounded-md border bg-card hover:bg-muted transition-colors">
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

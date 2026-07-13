import { Link } from "react-router-dom";

import BrandLogo from "@/components/BrandLogo";

const documents = {
  terms: {
    title: "Terms of Service",
    intro: "These terms describe the expected use of the MeetSphere public beta.",
    sections: [
      ["Respectful use", "Use MeetSphere for lawful one-to-one language practice. Harassment, impersonation, spam, and attempts to bypass safety controls are prohibited."],
      ["Your account", "Keep your sign-in details secure and provide profile information you have the right to share. You are responsible for activity performed through your account."],
      ["Public beta", "Features may change while the service is in beta. We may restrict access when necessary to protect users, investigate abuse, or maintain the service."],
      ["Content and calls", "You retain responsibility for messages, profile information, files, and call activity you share. Do not upload content that violates another person's rights."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "MeetSphere collects only the information needed to operate profiles, connections, conversations, calls, and safety workflows.",
    sections: [
      ["Information we use", "Account identity, profile preferences, connection activity, moderation reports, and technical service logs are used to provide and protect the product."],
      ["Service providers", "Supabase processes authentication and application data. Stream processes chat and video data. Hosting providers process operational logs."],
      ["Your controls", "You can edit profile information, block or report users, and permanently delete your account. MeetSphere uses the city and country you provide for partner discovery, but does not request precise device coordinates."],
      ["Retention", "Data is retained while your account is active and as needed for security, legal obligations, and abuse prevention. The production policy will specify exact retention windows before public launch."],
    ],
  },
};

const LegalPage = ({ type }) => {
  const document = documents[type];
  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b bg-card"><div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between px-4 sm:px-6"><BrandLogo /><Link to="/signup" className="text-sm font-semibold text-primary hover:underline">Create account</Link></div></header>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <p className="text-sm font-semibold text-primary">MeetSphere public beta</p>
        <h1 className="mt-2 text-3xl font-bold">{document.title}</h1>
        <p className="mt-4 max-w-[70ch] text-muted-foreground">{document.intro}</p>
        <p className="mt-2 text-xs text-muted-foreground">Last updated: July 14, 2026</p>
        <div className="mt-10 space-y-8">
          {document.sections.map(([title, content]) => <section key={title}><h2 className="text-lg font-semibold">{title}</h2><p className="mt-2 leading-7 text-muted-foreground">{content}</p></section>)}
        </div>
      </article>
    </main>
  );
};

export default LegalPage;

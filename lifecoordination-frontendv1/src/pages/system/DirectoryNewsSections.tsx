import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { LivePledgeActions } from "./LivePledgeActions";
import AiSectionPledgePopup from "./AiSectionPledgePopup";

type PlatformFeatureBlockProps = {
  title: string;
  body: string;
  ctaLabel?: string;
  ctaTo?: string;
  imageSrc: string;
  imageAlt: string;
  /** image left (like System) vs text left (like Outdoor) */
  imageFirst?: boolean;
  /** Prefer top crop for tall/square sources so faces stay visible */
  imagePosition?: "center" | "top";
  onPledge?: () => void;
};

const PlatformFeatureBlock = ({
  title,
  body,
  ctaLabel,
  ctaTo,
  imageSrc,
  imageAlt,
  imageFirst = true,
  imagePosition = "center",
  onPledge,
}: PlatformFeatureBlockProps) => {
  const imageCol = (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] bg-zinc-50 w-full aspect-[16/9]">
      <img
        src={imageSrc}
        alt={imageAlt}
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover ${
          imagePosition === "top" ? "object-top" : "object-center"
        }`}
      />
    </div>
  );

  const textCol = (
    <div className="text-left w-full">
      <h3 className="text-xl md:text-2xl lg:text-3xl font-black uppercase tracking-[0.06em] text-zinc-900">
        {title}
      </h3>
      <p className="mt-3 text-base md:text-lg leading-relaxed text-zinc-600 max-w-none">{body}</p>
      {ctaLabel && ctaTo ? (
        <Link
          to={ctaTo}
          className="mt-4 inline-flex items-center gap-1.5 text-base md:text-lg font-semibold text-primary hover:text-primary/80 transition-colors"
        >
          {ctaLabel}
          <ArrowUpRight className="h-5 w-5" />
        </Link>
      ) : null}
    </div>
  );

  return (
    <section className="bg-white py-6 md:py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-center w-full">
          {imageFirst ? (
            <>
              <div className="order-1">{imageCol}</div>
              <div className="order-2">{textCol}</div>
            </>
          ) : (
            <>
              <div className="order-2 md:order-1">{textCol}</div>
              <div className="order-1 md:order-2">{imageCol}</div>
            </>
          )}
        </div>
        <LivePledgeActions onPledge={onPledge} />
      </div>
    </section>
  );
};

type Props = { onPledge?: () => void };

export const DirectoryEvolutionSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Directory Evolution"
    body="The First Directory That Curates for the Kingdom. Search with purpose — churches, services, mentors, and kingdom resources aligned to your walk. No more noise. Just what builds the Body and advances the mission."
    ctaLabel="Enter the Directory"
    ctaTo="/directory"
    imageSrc="/images/directory.jpg"
    imageAlt="Directory evolution — curated kingdom search"
    imageFirst
    onPledge={onPledge}
  />
);

export const SpherePlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Sphere"
    body="Your Faith Network, Connected. Sphere is a safe space for believers to connect, share, and grow together. Build meaningful relationships across a global community guided by biblical values — relatives, acquaintances, and kingdom connections united as one Body."
    ctaLabel="Enter Sphere"
    ctaTo="/sphere"
    imageSrc="/images/sphere.png"
    imageAlt="Sphere — interconnected faith community network"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const NewsPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="News"
    body="LCNN, Good News, Actually. Tired of scrolling through crisis after crisis? Get a feed that reports hope, revival, and kingdom progress — truth without despair, urgency without fear."
    ctaLabel="Get Your Positive Feed"
    ctaTo="/news"
    imageSrc="/images/news.jpg"
    imageAlt="Global good news network"
    imageFirst
    onPledge={onPledge}
  />
);

export const AppStorePlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="App Store"
    body="Your Tools Should Serve Your Mission. The mainstream app store promotes distraction, compromise, and data exploitation. Our App Store is different—a curated, clean, faith-first marketplace where every application aligns with Kingdom values. Discover productivity tools without privacy invasions, entertainment without immorality, and discipleship resources designed for growth. Reclaim your digital toolkit."
    ctaLabel="Explore the Curated Collection"
    ctaTo="/app-store"
    imageSrc="/images/app-store.jfif"
    imageAlt="Faith-first curated app store"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const TreasuryPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Treasury"
    body="Governance, Clarity, Control. Complex networks require unified financial oversight. Our platform provides real-time visibility and secure management of all funds — donations, platform revenue, operational budgets, and project funding. Track every dollar, streamline allocation, and maintain fiscal integrity as you scale."
    ctaLabel="Access Financial Dashboard"
    ctaTo="/treasury"
    imageSrc="/images/treasury.png"
    imageAlt="Treasury vault and financial oversight"
    imageFirst
    onPledge={onPledge}
  />
);

export const CareerPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Career"
    body="Where Career Meets Character. Move beyond the resume. Our Career Platform highlights who you are, not just what you've done. Employers here value integrity, drive, and cultural fit as much as experience. Whether you're seeking flexibility, leadership, or a role with deeper meaning — find opportunities that respect the whole professional."
    ctaLabel="Build Your Purpose-Driven Profile"
    ctaTo="/career"
    imageSrc="/images/career.png"
    imageAlt="Purpose-driven career growth"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const DatingPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Dating"
    body="Date With Your Values at the Center. If you believe relationships should reflect who you are and who you aspire to be you've found your community. We facilitate meaningful connections for individuals committed to integrity, faith, and purposeful partnership. No games. No compromise. Just authentic possibility."
    ctaLabel="Start Your Journey"
    ctaTo="/soulmate"
    imageSrc="/images/dating.png"
    imageAlt="Values-centered dating connections"
    imageFirst
    onPledge={onPledge}
  />
);

export const StreamPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Stream"
    body="Go Live With Purpose. Share worship, teaching, testimony, and community moments in real time — without the noise, compromise, or algorithms of secular platforms. Stream connects believers face-to-face across the globe for gatherings that build faith, not distraction."
    ctaLabel="Start Streaming"
    ctaTo="/video"
    imageSrc="/images/stream.png"
    imageAlt="Stream — live faith broadcasting"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const OfficePlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Office"
    body="Your Work, Your Tools, Your Standards. Reclaim your workflow. Our complete Office environment offers secure document creation, cloud storage, encrypted communication, and shared calendaring all designed to protect your data, respect your values, and enhance collaboration for teams and organizations making a difference."
    ctaLabel="Start Working Securely"
    ctaTo="/office"
    imageSrc="/images/office.avif"
    imageAlt="Secure office collaboration tools"
    imageFirst
    onPledge={onPledge}
  />
);

export const LearnTeachPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Learn, Teach"
    body="Your Classroom, Reimagined for Truth. From homeschool to higher learning, we provide the tools for faith-integrated education at every level. Access customizable curriculum, recorded and live teaching, interactive assignments, and parent/teacher resources all within a safe, ad-free environment that supports discipleship as much as academics."
    ctaLabel="Start Learning or Teaching"
    ctaTo="/learn"
    imageSrc="/images/learn.png"
    imageAlt="Faith-integrated learning platform"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const VotingPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Voting"
    body="Your Voice, Your Community, Your Standards. Take back the power of decision-making. Our Voting Platform offers end-to-end encryption, verifiable results, and tamper-proof auditing so every vote counts and every voice is heard. Built for ministries, organizations, and groups who value transparency, security, and self-governance."
    ctaLabel="Explore Secure Voting"
    ctaTo="/voting"
    imageSrc="/images/VOTING.png"
    imageAlt="Secure community voting"
    imageFirst
    onPledge={onPledge}
  />
);

export const DataBankPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Data-Bank"
    body="Your Intelligence, Amplified. Data is more than information — it's insight, foresight, and the fuel for innovation. Our Data-Bank is the secure, centralized foundation for research, analytics, and AI-driven tools designed to serve your mission. From real-time collaboration to predictive strategy, we're building the infrastructure for a smarter, more purposeful future."
    ctaLabel="Explore Data & AI Capabilities"
    ctaTo="/ai-research"
    imageSrc="/images/data-bank.png"
    imageAlt="Data-Bank research and analytics"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const CloudServicePlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Cloud Service"
    body="Secure Hosting and Storage, Built for Your Values. Your resources deserve a digital home that reflects what matters to you. Our Cloud Service delivers safe file storage, reliable hosting, and customizable organization so you can manage projects, share content, and grow your work on a platform you can trust."
    ctaLabel="Discover Tailored Cloud Tools"
    ctaTo="/satellite-cloud"
    imageSrc="/images/cloud.jpg"
    imageAlt="Values-aligned cloud hosting"
    imageFirst
    onPledge={onPledge}
  />
);

export const SecurityPlatformSection = ({ onPledge }: Props) => (
  <PlatformFeatureBlock
    title="Security"
    body="Protected by Design. Aligned by Conviction. We don't just react to threats — we architect against them. Our security model combines advanced encryption, identity-based access control, and proactive content curation to maintain a digital space that is both technically secure and morally consistent. This is safe technology, built on strong values."
    ctaLabel="Understand Our Security Architecture"
    ctaTo="/platforms?category=security"
    imageSrc="/images/security.jpg"
    imageAlt="Security architecture and encryption"
    imageFirst={false}
    onPledge={onPledge}
  />
);

export const ArtificialIntelligencePlatformSection = ({ onPledge }: Props) => (
  <AiSectionPledgePopup>
    <PlatformFeatureBlock
      title="Artificial Intelligence"
      body="Life Coordination's Stance on Artificial Intelligence. Think of AI not as a tool, but as a suit of armor. In the wrong hands, it becomes a weapon of manipulation, data exploitation, and spiritual compromise — a digital 'evil Ranger' piloted by those who seek dominance, not discipleship. But in our hands, AI is power harnessed for holy purpose. It becomes the mind of the faithful digital ranger: protecting privacy, guiding growth, curating truth, and operating under the direct authority of God-honoring values. We do not fear AI. We redeem its use. Here, artificial intelligence serves as an extension of divine intention — a force for clarity, connection, and coordinated revival, giving zero foothold to the enemy. This is where technology wears the white helmet."
      imageSrc="/images/ai-fight.png"
      imageAlt="AI redeemed for holy purpose"
      imageFirst
      imagePosition="top"
      onPledge={onPledge}
    />
  </AiSectionPledgePopup>
);

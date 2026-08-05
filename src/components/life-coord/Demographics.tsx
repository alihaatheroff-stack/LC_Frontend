import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  BookOpen, 
  Users, 
  Globe, 
  Heart, 
  Target, 
  Gauge, 
  UserCheck, 
  Baby, 
  DollarSign, 
  Home, 
  Lock, 
  CheckCircle2,
  Sparkles,
  GraduationCap,
  MessageCircle,
  Building2,
  HandHeart,
  Shield,
  TrendingUp,
  MapPin,
  HeartHandshake,
  Scale,
  Award,
  UserCircle,
  Calendar,
  Flag,
  Church,
  Cross,
  Lightbulb,
  Eye,
  Image as ImageIcon,
  FileCheck,
  AlertCircle,
  CheckSquare,
  Compass,
  ArrowRight,
  Star,
  Zap,
  Crown,
  Sword,
  Megaphone,
  Hammer,
  Globe2,
  UserCog,
  Infinity
} from "lucide-react";

export default function Demographics() {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Compass className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Demographic Capture</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight">
              Your Personalized
              <span className="block text-primary mt-2">Spiritual Journey</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Life Coordination walks with YOU on your spiritual, emotional, relational, and practical life path—no matter your age, background, or where you come from.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" className="text-lg px-8">
                Begin Your Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 space-y-16">
        {/* Why Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <FileText className="h-4 w-4 mr-2" />
              Why It Matters
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Why Capture Church Demographics?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              To provide guidance and resources that fit your needs exactly, we need to know who you are.
            </p>
          </div>

          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                One Body, Many Members
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <blockquote className="border-l-4 border-primary pl-6 py-4 bg-primary/5 rounded-r-lg italic text-lg">
                "For just as each of us has one body with many members, and these members do not all have the same function..."
                <footer className="mt-2 text-base not-italic text-muted-foreground flex items-center gap-2">
                  <Cross className="h-4 w-4" />
                  <span>1 Corinthians 12:12-14</span>
                </footer>
              </blockquote>
              <p className="text-base leading-relaxed">
                God made each of us one body but eventually separated through evolution and traditions. The Single Sign-On (SSO) demographic system helps us trace each story, so guidance and resources you receive fit your needs exactly.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 mt-1">
                      <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Tailored Biblical Teaching</h3>
                      <p className="text-sm text-muted-foreground">Content that matches your learning style and maturity level</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 mt-1">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Doctrine Maturity Level</h3>
                      <p className="text-sm text-muted-foreground">Resources aligned with your spiritual growth stage</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 mt-1">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Cultural & Economic Background</h3>
                      <p className="text-sm text-muted-foreground">Honoring your unique life context and circumstances</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 mt-1">
                      <HeartHandshake className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Personalized Approach</h3>
                      <p className="text-sm text-muted-foreground">No generic, one-size-fits-all solutions—just for you</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Bible Versions Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Sparkles className="h-4 w-4 mr-2" />
              Your Choice Matters
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Which Bible Version Do You Want Easily Accessible?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We must hear from YOU! Your preference helps us better elevate your faith.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="p-3 rounded-lg bg-primary/10 w-fit mb-2">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>King James Version (KJV)</CardTitle>
                <CardDescription>Poetic beauty and traditional language</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">The classic translation that has inspired generations with its majestic prose and timeless elegance.</p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="p-3 rounded-lg bg-primary/10 w-fit mb-2">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>New International Version (NIV)</CardTitle>
                <CardDescription>Clearer, modern language</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Contemporary translation that makes God's Word accessible and understandable for today's readers.</p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="p-3 rounded-lg bg-primary/10 w-fit mb-2">
                  <ImageIcon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Audio & Visual Guides</CardTitle>
                <CardDescription>Multi-sensory learning experience</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Engage with Scripture through audio Bibles, visual aids, infographics, and video teachings.</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cross className="h-6 w-6 text-primary" />
                Bible Versions: Your Faith, Your Way
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Different people connect with God's Word differently. Some find comfort in traditional Bible translations; others prefer contemporary language. Some read best with visual, image aids, while others focus better on pure text.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-background/50 border">
                  <div className="flex items-start gap-3">
                    <ImageIcon className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Visual Learners</p>
                      <p className="text-sm text-muted-foreground">Understand scripture better with images, infographics, and video teachings.</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border">
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Text-Focused Readers</p>
                      <p className="text-sm text-muted-foreground">Prefer a clean, distraction-free text experience to dive deep into God's Word.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="font-semibold mb-2">At Life Coordination, you choose:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Your preferred Bible version (KJV, NIV, ESV, NASB, or others)</li>
                  <li>Whether you want visual support or a pure reading experience</li>
                  <li>Audio options for on-the-go learning</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Doctrine Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Building2 className="h-4 w-4 mr-2" />
              Unity in Diversity
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Why Non-Denominational? Why Other Doctrines?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Life Coordination welcomes all teachings. Our goal is unity in Christ while respecting diversity.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Non-Denominational
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Emphasizes a direct relationship with Jesus without institutional barriers. Focus on the core message of the Gospel and personal connection with Christ.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Other Doctrines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Respects various biblical interpretations and traditions, fostering healthy dialogue. We honor Apostolic, Baptist, Catholic, Methodist, Presbyterian, and more.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/50 border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                Doctrine Recognition
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                We recognize different doctrinal backgrounds: Apostolic, Baptist, Catholic, Non-Denominational, Methodist, Presbyterian, Lutheran, Pentecostal, and more. This helps ensure that:
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-start gap-2">
                  <Cross className="h-5 w-5 text-primary mt-0.5" />
                  <p className="text-sm">Your spiritual journey respects your beliefs</p>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <p className="text-sm">Teachings align with your faith tradition, nurturing your growth</p>
                </div>
                <div className="flex items-start gap-2">
                  <HeartHandshake className="h-5 w-5 text-primary mt-0.5" />
                  <p className="text-sm">Building bridges, not walls, as Jesus taught (Luke 9:50)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Transformational Pledge Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Target className="h-4 w-4 mr-2" />
              Your Commitment
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Transformational Pledge: Personalize JN's
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Commit to your personalized spiritual journey with Life Coordination
            </p>
          </div>

          <Card className="border-2 shadow-lg bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Star className="h-6 w-6 text-primary" />
                The Transformational Pledge
              </CardTitle>
              <CardDescription>Your commitment to personalizing your journey</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-lg leading-relaxed">
                The Transformational Pledge is your personal commitment to engage fully with Life Coordination's personalized approach. By taking this pledge, you're committing to:
              </p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Active Participation</p>
                      <p className="text-sm text-muted-foreground">Engage with resources tailored specifically for you</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Honest Self-Assessment</p>
                      <p className="text-sm text-muted-foreground">Provide accurate demographic information for better guidance</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Spiritual Growth</p>
                      <p className="text-sm text-muted-foreground">Commit to your journey of faith and transformation</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Community Engagement</p>
                      <p className="text-sm text-muted-foreground">Connect with others on similar spiritual paths</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button size="lg" className="w-full md:w-auto">
                  Take the Pledge
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Maturity Levels Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Award className="h-4 w-4 mr-2" />
              Your Growth Path
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Committed, Doctrinal, Maturity Levels
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Track your spiritual maturity across different dimensions of your faith journey
            </p>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gauge className="h-6 w-6 text-primary" />
                Maturity Assessment Framework
              </CardTitle>
              <CardDescription>Understanding where you are and where God is calling you next</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <p>
                Our maturity level system helps you understand your current spiritual state and identify areas for growth. Each level represents a different stage of commitment and understanding in your faith journey.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Doctrinal Maturity
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Your understanding of biblical doctrine, theology, and scriptural interpretation. From basic knowledge to deep theological insight.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Heart className="h-4 w-4 text-primary" />
                    Spiritual Maturity
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Your depth of relationship with God, prayer life, and spiritual disciplines. From new believer to mature disciple.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Relational Maturity
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Your ability to love others, serve the community, and build healthy relationships. From self-focused to others-focused.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    Practical Maturity
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Your application of faith in daily life, work, and decision-making. From theory to practice.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full md:w-auto">
                  View Example Maturity Assessment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Dashboard Gauges Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Gauge className="h-4 w-4 mr-2" />
              Real-Time Tracking
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Dashboard Gauges: 1-10 Identifiers
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See your growth in real-time across all areas of your life
            </p>
          </div>

          <Card className="border-2 shadow-lg bg-gradient-to-br from-primary/5 via-background to-primary/5">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Heart className="h-6 w-6 text-primary" />
                Your Spiritual Vitality Dashboard
              </CardTitle>
              <CardDescription>See Your Growth in Real-Time</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-lg leading-relaxed">
                At Life Coordination, we believe growth should be visible. Your personal dashboard features intuitive Gauges (1-10) that track your maturity level across key areas of your life—from prayer and scripture study to work-life balance and community service.
              </p>
              <p className="text-base text-muted-foreground">
                These aren't grades; they're a personalized map of your journey, helping you see your strengths and identify areas God is calling you to grow next.
              </p>

              <div className="grid md:grid-cols-3 gap-4 pt-4">
                <div className="p-4 rounded-lg bg-background/50 border text-center">
                  <Gauge className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Work-Life Balance</h3>
                  <p className="text-sm text-muted-foreground">Track balance across all WLB categories</p>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border text-center">
                  <MessageCircle className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Spiritual Disciplines</h3>
                  <p className="text-sm text-muted-foreground">Prayer, study, worship, and more</p>
                </div>
                <div className="p-4 rounded-lg bg-background/50 border text-center">
                  <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Community Service</h3>
                  <p className="text-sm text-muted-foreground">Your impact in serving others</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-4">
                  AI translation assistance: For each life category, and niched categories of work life balance (WLB), your dashboard provides personalized insights and recommendations.
                </p>
                <Button className="w-full md:w-auto">
                  View Your Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Age & Life Stage Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Baby className="h-4 w-4 mr-2" />
              Every Stage of Life
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Age & Life Stage: Growing at Your Pace
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Spiritual maturity happens in seasons. Your journey is unique to your life stage.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <Card className="border-2 text-center">
              <CardHeader>
                <Baby className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Infant & Toddler</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Ages 0-3: Introduction to God's love through simple stories and songs</p>
              </CardContent>
            </Card>

            <Card className="border-2 text-center">
              <CardHeader>
                <UserCircle className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Under 12</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Ages 4-11: Age-appropriate Bible stories, character building, and foundational faith</p>
              </CardContent>
            </Card>

            <Card className="border-2 text-center">
              <CardHeader>
                <Sparkles className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Teen & Young Adults</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Ages 12-25: Identity in Christ, peer relationships, and life decisions</p>
              </CardContent>
            </Card>

            <Card className="border-2 text-center">
              <CardHeader>
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Adults & Seniors</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Ages 26+: Leadership, mentoring, legacy building, and deeper wisdom</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/50 border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-6 w-6 text-primary" />
                Economic & Social Class: Meeting You Where You Are
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                God values everyone, everything, equally (James 2:1-9).
              </blockquote>
              <p>
                Whether you live in luxury or face homelessness, your acknowledgement of your spiritual growth matters deeply.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <Award className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Luxury</p>
                      <p className="text-sm text-muted-foreground">Unfortunately, many at this financial class haven't found God relevant or needy. They somehow independently filled their needs, but what a better difference it'll make with God emulating Cornelius.</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <Home className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Mid-Class</p>
                      <p className="text-sm text-muted-foreground">Balancing work, family, and faith. Resources for practical application of biblical principles in daily life.</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Economic Challenges</p>
                      <p className="text-sm text-muted-foreground">Majority of this population believed God not as much thanks to the internet. We provide hope and practical support.</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border">
                  <div className="flex items-start gap-3">
                    <Home className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Homelessness</p>
                      <p className="text-sm text-muted-foreground">God's love knows no address. Resources for finding community, support, and spiritual growth regardless of housing status.</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background border md:col-span-2">
                  <div className="flex items-start gap-3">
                    <Lock className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Incarcerated</p>
                      <p className="text-sm text-muted-foreground">Some yearn, long for Him; many continue to reject Him. We provide resources for finding God even in the darkest places, with materials designed for those behind bars seeking transformation and hope.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="font-semibold mb-2">Life Coordination adapts:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Resources tailored to your current economic status</li>
                  <li>Encouragement transcending material wealth</li>
                  <li>Recognition of God's grace available to all</li>
                </ul>
                <p className="mt-4">
                  No matter your social status, everyone's welcome here. Faith journey is precious and different, in the same spirit.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Security & Support Section */}
        <section className="space-y-8">
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-6 w-6 text-primary" />
                  Personalized, Secure, and Continuous Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  With SSO, your progress, notes, and reflections are saved securely and accessible anytime, anywhere—across your devices.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <HandHeart className="h-5 w-5 text-primary mt-0.5" />
                    <span>No need to start over—your journey continues seamlessly</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Users className="h-5 w-5 text-primary mt-0.5" />
                    <span>Consistent, ongoing support from instructors, counselors, and AI helpers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <HeartHandshake className="h-5 w-5 text-primary mt-0.5" />
                    <span>Connect with community members who share your values and journey</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-6 w-6 text-primary" />
                  Inclusive & Respectful of All Faith Journeys
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Life Coordination honors every belief system in a spirit of love accompanied by truth.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <span>Other doctrines or traditions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <span>Those exploring faith or seeking God</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                    <span>Those hesitant or questioning</span>
                  </li>
                </ul>
                <p className="pt-2 border-t italic">
                  Our platform gently guides without judgment, echoing Jesus' invitation to all: "Come, follow me." (Matthew 4:19)
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Summary Section */}
        <section className="space-y-8">
          <Card className="border-2 shadow-xl bg-gradient-to-br from-primary/10 via-background to-primary/5">
            <CardHeader className="text-center">
              <Badge variant="outline" className="text-sm px-4 py-1 mb-4">
                <TrendingUp className="h-4 w-4 mr-2" />
                Summary
              </Badge>
              <CardTitle className="text-3xl md:text-4xl">
                Personalized, God-Honoring Journey
              </CardTitle>
              <CardDescription className="text-lg">
                Your Personalized Journey in the Body of Christ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <p className="text-lg text-center max-w-3xl mx-auto">
                Life Coordination is built on a revolutionary truth: effective discipleship must be as unique as the individual. We honor the beautiful diversity of the Body of Christ by using demographic insights to provide a spiritual journey tailored specifically for you.
              </p>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-6 rounded-lg bg-background/50 border text-center">
                  <GraduationCap className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Your Doctrine, Your Maturity</h3>
                  <p className="text-sm text-muted-foreground">
                    We meet you where you are, respecting your doctrinal background and guiding you forward with teachings that match your maturity level.
                  </p>
                </div>
                <div className="p-6 rounded-lg bg-background/50 border text-center">
                  <BookOpen className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Your Bible, Your Way</h3>
                  <p className="text-sm text-muted-foreground">
                    Engage with God's Word on your terms—choose your preferred translation and learning style, from visual aids to pure text.
                  </p>
                </div>
                <div className="p-6 rounded-lg bg-background/50 border text-center">
                  <Target className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Your Mission, Your Context</h3>
                  <p className="text-sm text-muted-foreground">
                    We equip you to live out your faith within your specific economic and social sphere, transforming your environment into your mission field.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-lg bg-primary/5 border-2 border-primary/20">
                <h3 className="font-semibold text-xl mb-3 text-center">A Sanctuary for Transformation</h3>
                <p className="text-center max-w-2xl mx-auto">
                  Following the model of Jesus, we welcome all—not to affirm sin, but to eradicate it through truth and grace. Our platform is a secure ecosystem featuring a Spiritual Vitality Dashboard to track your growth, age-specific resources for every life stage, and continuous support from a global community.
                </p>
              </div>

              <div className="text-center space-y-4 pt-4">
                <p className="text-xl font-semibold">
                  We are not just another platform; we are a personalized pathway for every believer to answer Christ's call.
                </p>
                <p className="text-lg text-primary">
                  Your journey to truth, love, and purpose starts here.
                </p>
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Sparkles className="h-5 w-5" />
                  <span>Growing together toward truth, love, purpose!</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Maturity Levels Detailed Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <Award className="h-4 w-4 mr-2" />
              Your Journey
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Maturity Levels: Your Spiritual Growth Path
            </h2>
          </div>

          <div className="space-y-4">
            {[
              { level: "1", title: "TITHE PLEDGE FOR CLEAN ENVIRONMENT", icon: DollarSign, color: "bg-blue-500/10 border-blue-500/20" },
              { level: "1.2", title: "THE DETOX", icon: Zap, color: "bg-purple-500/10 border-purple-500/20", desc: "I commit to purifying my digital and physical life, removing all content and influences that dishonor God. Matthew 6:22-23, Matthew 13:15" },
              { level: "2", title: "EXPLORE JESUS", icon: Compass, color: "bg-green-500/10 border-green-500/20", desc: "I will take explore journey of JN." },
              { level: "3", title: "THE FOUNDATION", icon: Cross, color: "bg-red-500/10 border-red-500/20", desc: "I declare Jesus Christ as my Lord and Savior. I repent of my sins and am ready to be baptized." },
              { level: "4", title: "THE DELIVERANCE", icon: Shield, color: "bg-orange-500/10 border-orange-500/20", desc: "I receive and walk in the full freedom of Christ, breaking every chain and stronghold in my life." },
              { level: "5", title: "THE WARRIOR", icon: Sword, color: "bg-yellow-500/10 border-yellow-500/20", desc: "My prayer life becomes the engine of this revolution. I am committed to powerful, consistent prayer and intercession." },
              { level: "6", title: "THE EVANGELIST", icon: Megaphone, color: "bg-pink-500/10 border-pink-500/20", desc: "I will boldly share my testimony and the Gospel of Jesus Christ, leading others to salvation." },
              { level: "7", title: "THE BUILDER", icon: Hammer, color: "bg-indigo-500/10 border-indigo-500/20", desc: "I will actively build and serve in a spiritual community, sharing my life, gifts, and resources with fellow believers." },
              { level: "8", title: "THE INFLUENCER", icon: Globe2, color: "bg-teal-500/10 border-teal-500/20", desc: "I will work to transform culture by creating and supporting God-honoring businesses, media, and art." },
              { level: "9", title: "THE LEADER", icon: UserCog, color: "bg-cyan-500/10 border-cyan-500/20", desc: "I accept the call to disciple others and provide godly leadership within the body of Christ." },
              { level: "10", title: "THE ULTIMATE SURRENDER", icon: Crown, color: "bg-amber-500/10 border-amber-500/20", desc: "I surrender all. My life, my possessions, and my deepest relationships are secondary to my total devotion to Christ and His Kingdom. I am a full-time soldier in God's army." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.level} className={`border-2 ${item.color} hover:shadow-lg transition-shadow`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">Level {item.level}</Badge>
                          <CardTitle className="text-xl">{item.title}</CardTitle>
                        </div>
                        {item.desc && (
                          <CardDescription className="mt-2 text-base">{item.desc}</CardDescription>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>

          <Card className="border-2 bg-gradient-to-br from-primary/5 to-background">
            <CardContent className="p-6 text-center">
              <Infinity className="h-12 w-12 text-primary mx-auto mb-4" />
              <p className="text-lg font-semibold mb-2">More Levels Beyond</p>
              <p className="text-muted-foreground">
                Who knows what God will accomplish through a life fully surrendered to Him?
              </p>
            </CardContent>
          </Card>
        </section>

        {/* A-Z Categories Section */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <Badge variant="outline" className="text-sm px-4 py-1">
              <FileText className="h-4 w-4 mr-2" />
              Complete Categories
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              A-Z Demographic Categories
            </h2>
            <CardDescription className="text-lg">1-10 NUMBERS COME BEFORE THE ALPHABET</CardDescription>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle>Complete Demographic Framework</CardTitle>
              <CardDescription>Every aspect of your identity matters for personalized guidance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Age Categories
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Infant's (0-2)</li>
                    <li>Toddler's (2-4)</li>
                    <li>-12 Teen's (5-12)</li>
                    <li>+13 Youth (13-17)</li>
                    <li>Young Adult's (18-25)</li>
                    <li>Adult's (26-64)</li>
                    <li>Elderly (65+)</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Bible
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Bible Familiarity Level</li>
                    <li>Bible Version Preference</li>
                    <li>Reading Style (Visual/Text)</li>
                    <li>Audio Preference</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Church className="h-5 w-5 text-primary" />
                    Doctrine
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Denominational Background</li>
                    <li>Doctrine Initial (for posts)</li>
                    <li>Doctrinal Maturity Level</li>
                    <li>Theological Perspective</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Economic Class
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Luxury</li>
                    <li>Mid Economic</li>
                    <li>Economic Challenges</li>
                    <li>Homeless</li>
                    <li>Incarcerated</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Geographic
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Geographic Location</li>
                    <li>State/Province</li>
                    <li>Nationality</li>
                    <li>Cultural Background</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    Marital Status
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Single</li>
                    <li>Married</li>
                    <li>Separated</li>
                    <li>Divorced</li>
                    <li>Un-Sure</li>
                    <li>Marginalized</li>
                    <li>Adopted</li>
                    <li>Fostered</li>
                    <li>Orphanage</li>
                    <li>Sanctuary</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Gauge className="h-5 w-5 text-primary" />
                    Maturity Level
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>1 - [BEGINNER]</li>
                    <li>2-4 - [GROWING]</li>
                    <li>5-7 - [MATURING]</li>
                    <li>8-9 - [ADVANCED]</li>
                    <li>10+ - [MATURITY]</li>
                    <li>With Visual's / Without Visual's</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Scale className="h-5 w-5 text-primary" />
                    Spiritual State
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                    <li>Thriving</li>
                    <li>Persevering to Thrive</li>
                    <li>Neutral</li>
                    <li>Challenged</li>
                    <li>Non-Christian</li>
                    <li>Jewish</li>
                    <li>Muslim</li>
                    <li>Buddhist</li>
                    <li>Hinduism</li>
                    <li>Unbeliever</li>
                    <li>Atheist</li>
                    <li>Satanic</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CTA Section */}
        <section className="py-12">
          <Card className="border-2 shadow-xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-primary-foreground">
            <CardContent className="p-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Begin Your Personalized Journey?
              </h2>
              <p className="text-xl opacity-90 max-w-2xl mx-auto">
                Join 2.4 billion believers worldwide in a spiritual movement that honors your unique story and calls you to your divine purpose.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button size="lg" variant="secondary" className="text-lg px-8">
                  Start Your Journey
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10">
                  Learn More
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

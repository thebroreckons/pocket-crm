import Link from "next/link";
import {
  Users,
  BarChart3,
  Brain,
  Mail,
  Zap,
  Shield,
  Check,
  ArrowRight,
  Star,
} from "lucide-react";
import { Logo } from "@/components/Logo";

const features = [
  {
    icon: Users,
    title: "Unlimited Contacts",
    description:
      "Add as many contacts as you need. No per-contact pricing, no limits. Import from CSV or connect your email.",
  },
  {
    icon: BarChart3,
    title: "Visual Deal Pipeline",
    description:
      "Drag-and-drop deals through customizable stages. See exactly where every opportunity stands at a glance.",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description:
      "Smart segmentation, lead scoring, and email suggestions powered by AI. Make data-driven decisions effortlessly.",
  },
  {
    icon: Mail,
    title: "Email Sync",
    description:
      "Connect your Gmail or Outlook. Automatically log conversations and track email opens without leaving the CRM.",
  },
  {
    icon: Zap,
    title: "5-Minute Setup",
    description:
      "No consultants, no training sessions. Sign up, add your first contact, and start selling. It's that simple.",
  },
  {
    icon: Shield,
    title: "Bank-Level Security",
    description:
      "SOC 2 compliant, 256-bit encryption at rest and in transit. Your data is safe, private, and always accessible.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    description: "Perfect for solopreneurs and freelancers.",
    features: [
      "Unlimited contacts",
      "1 deal pipeline",
      "Email sync (Gmail/Outlook)",
      "Basic AI insights",
      "Mobile app access",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    description: "Best for growing teams and small businesses.",
    features: [
      "Everything in Starter",
      "Unlimited pipelines",
      "Advanced AI features",
      "Custom fields & tags",
      "API access",
      "Priority support",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Business",
    price: "$99",
    period: "/month",
    description: "For teams that need full power and control.",
    features: [
      "Everything in Pro",
      "Unlimited team members",
      "Custom integrations",
      "Dedicated account manager",
      "SSO & advanced security",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    href: "/signup",
    highlighted: false,
  },
];

const comparisonRows = [
  { feature: "Monthly Price", pocketCrm: "From $29/mo", salesforce: "From $25/user/mo" },
  { feature: "Setup Time", pocketCrm: "5 minutes", salesforce: "3-6 months with consultant" },
  { feature: "Learning Curve", pocketCrm: "Intuitive, no training", salesforce: "Steep, requires Trailhead" },
  { feature: "User Limit", pocketCrm: "Unlimited", salesforce: "Per-user pricing" },
  { feature: "AI Features", pocketCrm: "Included at all tiers", salesforce: "Einstein add-on ($50+/user/mo)" },
  { feature: "Email Integration", pocketCrm: "Built-in, free", salesforce: "Requires setup & additional cost" },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
              <a href="#features" className="hover:text-indigo-600 transition-colors">
                Features
              </a>
              <a href="#pricing" className="hover:text-indigo-600 transition-colors">
                Pricing
              </a>
              <a href="#compare" className="hover:text-indigo-600 transition-colors">
                Compare
              </a>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors">
                Sign In
              </Link>
              <Link href="/signup" className="btn-primary text-sm !px-4 !py-2">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm text-white/80 mb-8 backdrop-blur-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>Trusted by 2,000+ small businesses</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
              The CRM That Actually
              <br />
              Saves You Time
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-indigo-100 leading-relaxed max-w-2xl mx-auto">
              No consultants. No per-user fees. Just $29/month.
              <br />
              Unlimited everything.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="btn-white text-base !px-8 !py-3.5 w-full sm:w-auto inline-flex items-center justify-center gap-2">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#features"
                className="text-white border-2 border-white/30 hover:bg-white/10 font-medium rounded-lg px-8 py-3.5 transition-colors duration-200 w-full sm:w-auto text-center"
              >
                See How It Works
              </a>
            </div>
          </div>
        </div>
        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60C240 120 480 0 720 60C960 120 1200 0 1440 60V120H0V60Z" fill="#F9FAFB" />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 sm:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Everything you need to close more deals
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Powerful features that work together seamlessly, so you can focus on what matters — building relationships.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="card p-6 hover:shadow-md transition-shadow duration-200"
              >
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 sm:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              No hidden fees. No per-user charges. No surprises. Just pick the plan that fits your business.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`relative card p-8 flex flex-col ${
                  plan.highlighted
                    ? "ring-2 ring-indigo-600 shadow-lg scale-[1.02]"
                    : ""
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    {plan.badge}
                  </div>
                )}
                <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <ul className="mt-8 space-y-3 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-gray-600">
                      <Check className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`mt-8 w-full text-center font-medium rounded-lg px-6 py-3 transition-colors duration-200 ${
                    plan.highlighted
                      ? "btn-primary"
                      : "btn-outline"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section id="compare" className="py-24 sm:py-32 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Why switch from Salesforce?
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              We built Pocket CRM because we were tired of overcomplicated, expensive CRMs. Here&apos;s how we compare.
            </p>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Feature</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-indigo-600">
                    <span className="flex items-center gap-2">
                      <Logo size="sm" /> Pocket CRM
                    </span>
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-500">Salesforce</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-gray-100 ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">{row.feature}</td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-green-500" />
                        {row.pocketCrm}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500">{row.salesforce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-center mt-10">
            <Link href="/signup" className="btn-primary inline-flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 sm:py-32 bg-indigo-600">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Ready to simplify your sales process?
          </h2>
          <p className="mt-4 text-lg text-indigo-100">
            Join 2,000+ small businesses who&apos;ve switched to Pocket CRM. Free 14-day trial, no credit card required.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="btn-white text-base !px-8 !py-3.5 inline-flex items-center gap-2">
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="text-white border border-white/30 hover:bg-white/10 font-medium rounded-lg px-8 py-3.5 transition-colors duration-200"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Logo variant="light" />
              <p className="mt-4 text-sm leading-relaxed">
                Simple CRM for small businesses. No complexity, just results.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Changelog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Pocket CRM. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

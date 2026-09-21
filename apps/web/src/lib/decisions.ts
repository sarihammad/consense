export interface DecisionGuide {
  slug: string;
  /** H1 + the question prefilled into the ask box. */
  question: string;
  metaTitle: string;
  description: string;
  intro: string;
  factors: { title: string; body: string }[];
  changes: string[];
}

/** Long-tail landing pages. Each is real guidance (not filler) that ends in
 *  the product doing the actual work: /?q=<question> prefills the ask box. */
export const DECISIONS: DecisionGuide[] = [
  {
    slug: "startup-job-vs-stable-job",
    question: "Should I take the startup job or stay at my stable company?",
    metaTitle: "Startup Job vs Stable Job: How to Decide",
    description:
      "Weighing a startup offer against a stable role? The four factors that actually decide it, and an AI panel verdict on your specific situation.",
    intro:
      "The startup-versus-stable choice is rarely about risk appetite alone. It comes down to runway, equity terms, what you'd learn, and what you'd regret. Getting four independent AI opinions shows where reasonable analysts disagree, which is usually where your real decision lives.",
    factors: [
      { title: "Runway and funding stage", body: "Less than 12 months of runway, or a company that hasn't raised its next round, changes the risk profile more than the salary gap does." },
      { title: "Equity terms, not equity headlines", body: "Strike price, vesting cliff, dilution and exercise window decide whether options are worth anything. Ask for the cap table summary." },
      { title: "Your personal downside floor", body: "How many months can you cover if it fails? If the answer is under six, the stable job carries option value you're not pricing in." },
      { title: "What you'd learn in two years", body: "Scope, ownership and proximity to decisions often compound faster at a small company. Compare that to what the stable role realistically offers." },
    ],
    changes: ["A guaranteed severance or return-offer from your current employer", "Materially worse equity terms than the verbal offer", "A dependent or fixed obligation that shortens your runway"],
  },
  {
    slug: "quit-job-to-start-a-company",
    question: "Should I quit my job to start a company?",
    metaTitle: "Should I Quit My Job to Start a Company?",
    description:
      "Before you quit to start a business: the checks that separate a prepared leap from a costly one, plus an independent AI panel verdict on your plan.",
    intro:
      "Most founders who regret leaving didn't lack ambition; they lacked evidence. The strongest signal to quit is traction you can point to, not conviction. Here's what to pressure-test, and a multi-model second opinion on your specifics.",
    factors: [
      { title: "Evidence of demand", body: "Paying customers, signed letters of intent or a waitlist with intent signals beat surveys and friends' encouragement." },
      { title: "Personal runway", body: "Aim for 12 months of living costs before you draw a salary from the company. Fundraising takes longer than planned." },
      { title: "Can you test while employed?", body: "If nights and weekends can validate the riskiest assumption, quitting first buys you little and costs you a lot." },
      { title: "Co-founder and skill coverage", body: "Missing build, sell or operate skills is a common failure. Decide who covers each before leaving." },
    ],
    changes: ["Getting your first three paying customers before quitting", "A part-time or consulting arrangement with your employer", "Committed funding versus planning to raise"],
  },
  {
    slug: "buy-a-house-or-keep-renting",
    question: "Is now a good time to buy a house if I plan to move in 4 years?",
    metaTitle: "Buy a House or Keep Renting? A Short-Horizon Guide",
    description:
      "Planning to move in a few years? Why holding period dominates the buy-vs-rent math, and an AI panel verdict for your numbers.",
    intro:
      "With a four-year horizon, transaction costs are the deciding variable. Buying and selling typically costs 8-10% of the price, and appreciation has to cover that before you break even. Multiple AI models can stress-test your specific market assumptions.",
    factors: [
      { title: "Break-even horizon", body: "Include agent fees, closing costs, moving and maintenance. Many markets need 5+ years for buying to beat renting after those costs." },
      { title: "Rate and price sensitivity", body: "Model a flat and a down market, not just appreciation. Short holding periods amplify bad timing." },
      { title: "Opportunity cost of the down payment", body: "That capital has an alternative use. Compare after-tax investment returns against expected home equity gains." },
      { title: "Flexibility", body: "A lease preserves optionality if a job, family or city change arrives early." },
    ],
    changes: ["A confirmed plan to stay 7+ years", "A rent-to-price ratio far above your market average", "Job or relocation uncertainty in the next two years"],
  },
  {
    slug: "mba-or-work-experience",
    question: "Should I get an MBA or gain two more years of work experience?",
    metaTitle: "MBA or More Work Experience? How to Decide",
    description:
      "Is the MBA worth it or should you keep working? The payoff conditions that matter, plus an independent multi-AI verdict on your goals.",
    intro:
      "An MBA pays off mainly when it unlocks a specific pivot or network you can't get otherwise. If your goal is advancement in your current path, experience often wins. The panel helps you check which case you're in.",
    factors: [
      { title: "Is there a specific pivot?", body: "Career switches into consulting, finance or general management are where the degree has the clearest return." },
      { title: "All-in cost", body: "Tuition plus two years of forgone salary and lost progression. Compare against realistic post-MBA compensation, not the average brochure figure." },
      { title: "Program tier", body: "Returns are concentrated at top programs. A lower-ranked program rarely justifies full opportunity cost." },
      { title: "Employer sponsorship", body: "A sponsored or part-time route changes the math completely." },
    ],
    changes: ["Employer sponsorship or a guaranteed return role", "Admission to a top-tier program versus a lower one", "A promotion path that already exists at your company"],
  },
  {
    slug: "hire-this-candidate",
    question: "Should we hire this candidate, or keep looking?",
    metaTitle: "Hire This Candidate or Keep Looking? A Decision Framework",
    description:
      "Torn on a hire? The signals worth weighting, the bias traps to avoid, and an independent AI panel opinion on your candidate.",
    intro:
      "Hiring decisions fail from unexamined bias and urgency more than from bad interviews. Getting independent perspectives on the same evidence surfaces disagreements you'd otherwise talk yourself out of.",
    factors: [
      { title: "Evidence over impression", body: "Anchor on work samples, structured interview scores and reference specifics rather than overall feel." },
      { title: "Cost of a mis-hire vs an empty seat", body: "A bad hire usually costs more than a longer search, but not when the gap is stalling critical work." },
      { title: "Fit with the actual role", body: "Strong general talent can still miss the specific 90-day outcomes the role needs." },
      { title: "Bias and urgency traps", body: "Similarity bias, halo effects and deadline pressure push toward yes. Name them before deciding." },
    ],
    changes: ["Another work-sample result", "A reference contradicting the interview signal", "Whether the role can be scoped down while you keep searching"],
  },
  {
    slug: "rewrite-in-rust-or-stay",
    question: "Should we rewrite our backend in Rust or stay on our current stack?",
    metaTitle: "Rewrite in Rust or Stay? A Rewrite Decision Guide",
    description:
      "Considering a rewrite? Why rewrites fail, when they're justified, and an AI panel verdict on your specific tradeoffs.",
    intro:
      "Full rewrites are among the most expensive engineering bets. They're justified by a measured bottleneck the current stack can't solve, not by language preference. Independent model opinions help separate real constraints from enthusiasm.",
    factors: [
      { title: "Is there a measured bottleneck?", body: "Profile first. Most performance problems are fixable inside the current stack, or by rewriting one hot path." },
      { title: "Incremental vs big-bang", body: "Extracting the critical service usually beats a full rewrite on risk and time-to-value." },
      { title: "Team ramp-up cost", body: "Hiring, onboarding and slower initial velocity are real costs. Count them." },
      { title: "Feature freeze cost", body: "What ships to customers during the rewrite window? Opportunity cost often dominates." },
    ],
    changes: ["Profiling that shows the bottleneck is language-bound", "A viable incremental migration path", "Team already fluent in the target language"],
  },
  {
    slug: "lease-or-buy-a-car",
    question: "Should I lease or buy my next car?",
    metaTitle: "Lease or Buy a Car? What Actually Decides It",
    description:
      "Lease vs buy comes down to mileage, holding period and cash flow. See the deciding factors and get an AI panel verdict for your numbers.",
    intro:
      "Leasing wins on lower monthly payments and warranty coverage; buying wins on total cost over long ownership. Your annual mileage and how long you keep cars decide which applies to you.",
    factors: [
      { title: "Annual mileage", body: "Mileage caps and overage fees make leasing costly for high-mileage drivers." },
      { title: "How long you keep cars", body: "Owning past the loan term is where buying pulls ahead. Trading every 3 years favors leasing." },
      { title: "Cash flow vs total cost", body: "Lower monthly payments are not lower total cost. Compare the full-term cost of each." },
      { title: "Depreciation exposure", body: "A lease transfers depreciation risk to the lessor; a purchase leaves it with you." },
    ],
    changes: ["Your real annual mileage", "Whether you'd keep the car past the loan term", "Manufacturer incentives on the specific model"],
  },
  {
    slug: "move-to-toronto-or-vancouver",
    question: "Should I move to Toronto or Vancouver?",
    metaTitle: "Toronto or Vancouver? How to Choose Where to Move",
    description:
      "Choosing between two cities? The factors that matter most (career, cost, lifestyle, people) and an AI panel comparison for your priorities.",
    intro:
      "City moves fail when people compare averages instead of their own priorities. Rank what matters (career density, housing cost, climate, community) then test each city against your ranking.",
    factors: [
      { title: "Career and industry density", body: "Where are the most relevant employers and roles for your field, and how portable is remote work?" },
      { title: "True cost of living", body: "Housing dominates. Compare realistic rent or purchase costs for your lifestyle, not city averages." },
      { title: "Lifestyle and climate fit", body: "Daily-life factors drive satisfaction more than salary once basics are covered." },
      { title: "People and reversibility", body: "Existing relationships and how easily you could move again lower the risk of trying." },
    ],
    changes: ["A job offer in one city", "Your partner's or family's location", "Whether you'd rent first before committing"],
  },
  {
    slug: "pay-down-mortgage-or-invest",
    question: "Should I pay down my mortgage or invest the extra money?",
    metaTitle: "Pay Down Your Mortgage or Invest? The Real Tradeoff",
    description:
      "Extra cash: mortgage or markets? Rate-versus-return, risk and liquidity explained, with an independent AI panel opinion on your numbers.",
    intro:
      "Prepaying a mortgage is a guaranteed return equal to your interest rate; investing has a higher expected return with real variance. The right answer depends on your rate, your risk tolerance and your liquidity needs. This is general information, not financial advice.",
    factors: [
      { title: "Your mortgage rate", body: "The higher the rate, the more a guaranteed prepayment return beats uncertain market returns." },
      { title: "Risk tolerance and horizon", body: "Investing wins on average over long horizons, but not every year." },
      { title: "Liquidity", body: "Home equity is hard to access. Investments and cash keep options open for emergencies." },
      { title: "Tax-advantaged room first", body: "Unused retirement account space often beats both options." },
    ],
    changes: ["A mortgage rate change or renewal", "Whether you have an emergency fund", "Available tax-advantaged contribution room"],
  },
  {
    slug: "build-or-buy-software",
    question: "Should we build this software ourselves or buy an existing tool?",
    metaTitle: "Build vs Buy Software: How to Decide",
    description:
      "Build or buy? Total cost, differentiation and maintenance burden decide it. See the framework and get an AI panel verdict on your situation.",
    intro:
      "Build only what differentiates you. Everything else is a maintenance liability you're volunteering for. Independent AI perspectives help pressure-test whether your requirement is truly unique.",
    factors: [
      { title: "Is it a differentiator?", body: "If customers choose you for it, build. If it's plumbing (auth, billing, email), buy." },
      { title: "Total cost of ownership", body: "Include ongoing maintenance, security and on-call, not just initial build time." },
      { title: "Time to value", body: "Buying gets you live in weeks; building can take quarters." },
      { title: "Vendor lock-in and exit cost", body: "Check data portability and pricing at your future scale." },
    ],
    changes: ["Whether a vendor covers 80% of requirements", "Your team's capacity to maintain it", "Pricing at 10x your current scale"],
  },
];

export function getDecision(slug: string): DecisionGuide | undefined {
  return DECISIONS.find((d) => d.slug === slug);
}

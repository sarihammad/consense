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
  {
    slug: "accept-a-counter-offer",
    question: "Should I accept a counter offer from my current employer?",
    metaTitle: "Should You Accept a Counter Offer? What to Weigh",
    description: "Resigned and got a counter offer? Why the reasons you wanted to leave matter more than the money, and an AI panel verdict on your case.",
    intro: "A counter offer fixes the price of the job, not usually the reasons you started looking. The decision turns on whether those reasons were about pay or about the work, the manager or the growth path.",
    factors: [
      { title: "Why were you leaving?", body: "If it was compensation alone, a match may resolve it. If it was scope, manager or growth, a raise rarely changes them." },
      { title: "How it changes trust", body: "Some employers quietly treat a counter-accepter as a flight risk. Consider how your standing may shift." },
      { title: "The new offer on its own merits", body: "Compare the two roles as if the counter didn't exist: learning, team, trajectory and total compensation." },
      { title: "Was it offered only because you resigned?", body: "If the raise required a resignation to happen, ask what else has been withheld." },
    ],
    changes: ["A written change in role, not just salary", "Concrete promotion timing", "The new offer being a lateral move rather than a step up"],
  },
  {
    slug: "get-a-masters-degree",
    question: "Is a master's degree worth it for my career?",
    metaTitle: "Is a Master's Degree Worth It? A Decision Guide",
    description: "Weighing a master's degree? The cost, field and credential-gating factors that decide the return, plus an independent AI panel verdict.",
    intro: "A master's pays off when it's a gate (licensure, certain roles, visas) or a large skill jump. It pays off less when it's a general career booster you could get through work experience.",
    factors: [
      { title: "Is the credential a gate?", body: "Some fields effectively require it. If yours doesn't, the case must rest on skills or network." },
      { title: "All-in cost", body: "Tuition plus forgone salary. Compare with realistic post-degree compensation in your specific field." },
      { title: "Program format", body: "Part-time or employer-funded routes change the math and reduce the career pause." },
      { title: "Alternatives", body: "Certifications, projects and work experience can substitute in many technical fields." },
    ],
    changes: ["Employer funding", "A target role that lists the degree as a requirement", "A scholarship or assistantship"],
  },
  {
    slug: "raise-prices",
    question: "Should we raise our prices?",
    metaTitle: "Should You Raise Your Prices? How to Decide",
    description: "Considering a price increase? The signals that say you're underpriced and the risks worth testing first, with an AI panel verdict.",
    intro: "Most small businesses underprice. The question isn't whether a raise loses some customers, it's whether the extra margin outweighs those losses. Test before you commit across the board.",
    factors: [
      { title: "Signs you're underpriced", body: "Almost no price pushback, fast sales, or a clear gap versus comparable competitors." },
      { title: "Do the math on lost customers", body: "A 10% price rise is profitable even if you lose a meaningful share of customers, depending on your margin. Compute the break-even." },
      { title: "Who gets the increase", body: "Grandfathering existing customers and raising for new ones limits churn risk." },
      { title: "Value communication", body: "Increases land better alongside a visible improvement or clear reasoning." },
    ],
    changes: ["Your gross margin", "Churn data from a small price test", "Competitor pricing changes"],
  },
  {
    slug: "kill-or-build-a-feature",
    question: "Should we build this feature or kill it?",
    metaTitle: "Build or Kill a Feature: A Product Decision Guide",
    description: "Deciding whether to ship or cut a feature? Evidence, cost and opportunity cost, with an independent AI panel opinion.",
    intro: "Features are easy to start and hard to remove. The strongest case to build is demand you can measure; the strongest case to kill is low usage against ongoing maintenance cost.",
    factors: [
      { title: "Evidence of demand", body: "Repeated customer requests tied to revenue or retention beat internal enthusiasm." },
      { title: "Ongoing cost", body: "Every feature adds support, testing and complexity forever, not just build time." },
      { title: "Opportunity cost", body: "What would the team ship instead? Compare against the next-best use of the same weeks." },
      { title: "Reversibility", body: "Can you ship a small version and learn before committing fully?" },
    ],
    changes: ["Usage data on the closest existing feature", "Customers willing to pay or commit for it", "A lighter version that tests the assumption"],
  },
  {
    slug: "repair-or-replace-laptop",
    question: "Should I repair my laptop or replace it?",
    metaTitle: "Repair or Replace Your Laptop? A Simple Rule",
    description: "Broken laptop? The repair-cost rule of thumb, age thresholds and when replacing is the better value, plus an AI panel verdict.",
    intro: "A common rule: if the repair costs more than about half the price of a comparable replacement, or the machine is past its useful life, replace it. Age and what's failing change the answer.",
    factors: [
      { title: "Repair vs replacement cost", body: "Get a quote, then compare to a comparable current model, not the original price." },
      { title: "Age and remaining life", body: "Batteries and storage are cheap fixes on newer machines; on old ones, one repair often precedes another." },
      { title: "What's failing", body: "Screens, batteries and RAM/storage are usually worth fixing; motherboard failures usually aren't." },
      { title: "Data and downtime", body: "Back up first. Factor in how long you can be without the machine." },
    ],
    changes: ["Warranty or insurance coverage", "Whether the software you need still runs well on it", "A trade-in value for the old machine"],
  },
  {
    slug: "invest-in-ai-stocks",
    question: "Should I invest in AI stocks right now?",
    metaTitle: "Should You Invest in AI Stocks? Risks and Framework",
    description: "Thinking about AI stocks? Concentration, valuation and time-horizon risks to weigh first. General information, not financial advice.",
    intro: "Thematic investing concentrates risk. The key questions are how much of your portfolio it would be, your time horizon, and whether you'd hold through a sharp drawdown. This is general information, not financial advice.",
    factors: [
      { title: "Portfolio concentration", body: "Broad index funds already hold large AI exposure. Adding more can quietly double up." },
      { title: "Valuation vs growth expectations", body: "High prices assume high growth. Check what has to go right to justify them." },
      { title: "Time horizon and drawdown tolerance", body: "Would you hold after a 40% fall? If not, size the position smaller." },
      { title: "Position size", body: "Many people cap thematic bets at a small percentage so a miss doesn't derail goals." },
    ],
    changes: ["Your emergency fund and existing exposure", "Your investment horizon", "Whether you'd use a diversified fund instead of single stocks"],
  },
  {
    slug: "work-remote-or-in-office",
    question: "Should I take a remote job or an in-office job?",
    metaTitle: "Remote or In-Office Job? How to Choose",
    description: "Choosing between remote and in-office work? Career growth, cost, lifestyle and discipline factors, with an AI panel verdict on your case.",
    intro: "Remote work trades commute and flexibility for potentially less visibility and spontaneous mentorship. Which wins depends on your career stage, home setup and how your target employer treats remote staff.",
    factors: [
      { title: "Career stage", body: "Early-career people often benefit more from in-person mentorship and visibility." },
      { title: "Promotion patterns", body: "Check whether remote employees at that company actually get promoted." },
      { title: "Total cost and time", body: "Commute time and cost, housing flexibility and lifestyle effects add up." },
      { title: "Your working style", body: "Some people thrive with autonomy; others need structure and social contact." },
    ],
    changes: ["The company's actual remote track record", "Relocation flexibility", "Whether hybrid is on offer"],
  },
  {
    slug: "buy-a-franchise-or-start-from-scratch",
    question: "Should I buy a franchise or start my own business from scratch?",
    metaTitle: "Franchise or Start From Scratch? A Founder's Guide",
    description: "Franchise or ground-up startup? Cost, control, risk and support tradeoffs, plus an independent AI panel verdict on your plan.",
    intro: "A franchise trades control and ongoing fees for a proven model and support. Starting from scratch trades that safety for freedom and upside. The right choice depends on your appetite for building versus following a system.",
    factors: [
      { title: "Total cost and fees", body: "Franchise fees and royalties reduce margin permanently. Model them against realistic revenue." },
      { title: "Proven demand", body: "A franchise gives evidence the model works. A startup must find it." },
      { title: "Control and creativity", body: "Franchise rules limit pricing, suppliers and marketing. That's a feature for some, a cage for others." },
      { title: "Talk to existing operators", body: "Ask current franchisees about real profits, not the disclosure document's best case." },
    ],
    changes: ["Franchisee-reported profitability", "Territory exclusivity", "Your access to startup capital and time"],
  },
  {
    slug: "hire-a-freelancer-or-employee",
    question: "Should we hire a freelancer or a full-time employee?",
    metaTitle: "Freelancer or Full-Time Hire? How to Decide",
    description: "Freelancer or full-time hire? Continuity, cost, flexibility and legal factors, with an independent AI panel opinion on your situation.",
    intro: "Freelancers fit defined, variable work. Employees fit ongoing, core work where continuity and culture matter. The wrong choice usually shows up as either overpaying for idle capacity or losing key knowledge.",
    factors: [
      { title: "Is the work ongoing or bounded?", body: "Steady, core work suits an employee. Project-based or spiky work suits a freelancer." },
      { title: "Fully loaded cost", body: "Compare salary plus benefits, taxes and management time against contractor rates." },
      { title: "Continuity and knowledge", body: "Critical institutional knowledge is safer inside the company." },
      { title: "Classification risk", body: "Treating someone as a contractor when they work like an employee creates legal exposure. Check local rules." },
    ],
    changes: ["A 3-6 month trial with a freelancer first", "Predictability of the workload", "Local contractor classification rules"],
  },
  {
    slug: "pursue-a-phd",
    question: "Should I pursue a PhD?",
    metaTitle: "Should You Pursue a PhD? An Honest Decision Guide",
    description: "Considering a PhD? Funding, advisor, career path and opportunity-cost factors that decide it, plus an AI panel verdict on your goals.",
    intro: "A PhD is a multi-year commitment whose value depends heavily on your advisor, funding and where you want to end up. It's clearest when the target career requires it.",
    factors: [
      { title: "Where do you want to end up?", body: "Academia, research labs and some technical roles reward it; many industry paths don't require it." },
      { title: "Funding and stipend", body: "A funded position is the norm in many fields. Unfunded offers deserve extra scrutiny." },
      { title: "The advisor matters most", body: "Their support, track record and fit with you predict your experience more than the university's rank." },
      { title: "Opportunity cost", body: "Years of lower income and career progression versus the credential's real payoff." },
    ],
    changes: ["Full funding", "Conversations with the advisor's current students", "A concrete post-PhD role you're aiming at"],
  },
];

export function getDecision(slug: string): DecisionGuide | undefined {
  return DECISIONS.find((d) => d.slug === slug);
}

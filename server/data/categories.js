// Category taxonomy served by GET /api/categories.
// Item slugs double as plan subcategories, so the frontend can filter plans
// with /api/plans?category=<category>&subcategory=<slug>.
// Icon values are short keys the frontend maps to SVGs (unknown keys fall back).

const item = (slug, title, category, icon, desc) => ({ slug, title, category, subcategory: slug, icon, desc });

const groups = [
  {
    key: 'personal',
    title: 'Personal Insurance',
    sections: [
      {
        title: 'Term Life Insurance',
        category: 'term',
        items: [
          item('free-of-cost-term', 'Free-of-Cost Term Plan', 'term', 'shield', 'Pure life cover with the first year premium waived for eligible buyers'),
          item('return-of-premium', 'Return of Premium Term Plan', 'term', 'refresh', 'Get all your premiums back if you survive the policy term'),
          item('term-women', 'Term Insurance for Women', 'term', 'heart', 'Lower premiums and women-specific critical illness cover'),
          item('term-self-employed', 'Term Insurance for Self-Employed', 'term', 'briefcase', 'Flexible income proof options for business owners and freelancers'),
          item('term-nri', 'Term Insurance for NRIs', 'term', 'globe', 'Buy Indian term cover online from anywhere in the world'),
          item('home-loan-insurance', 'Home Loan Insurance', 'term', 'home', 'Protect your family from the outstanding home loan burden'),
          item('dollar-term', 'Dollar Term Insurance', 'term', 'dollar', 'Sum assured denominated in USD to hedge currency risk'),
          item('term-diabetic', 'Term Insurance for Diabetics', 'term', 'activity', 'Term cover designed for people managing Type-2 diabetes'),
        ],
      },
      {
        title: 'Health Insurance',
        category: 'health',
        items: [
          item('health', 'Health Insurance', 'health', 'heart', 'Cashless hospitalisation cover for you and your family'),
          item('opd', 'OPD Cover', 'health', 'stethoscope', 'Doctor visits, tests and pharmacy bills covered'),
          item('1-cr-health-cover', '₹1 Crore Health Cover', 'health', 'shield-plus', 'High sum insured for major treatments without worry'),
          item('arogya-sanjeevani', 'Arogya Sanjeevani Policy', 'health', 'cross', 'Standard health cover with regulator-defined benefits'),
          item('family-health', 'Family Health Insurance', 'health', 'users', 'One floater policy that covers the whole family'),
          item('cancer-insurance', 'Cancer Insurance', 'health', 'ribbon', 'Lump-sum payout on cancer diagnosis for treatment costs'),
        ],
      },
      {
        title: 'Investment Plans',
        category: 'investment',
        items: [
          item('guaranteed-life-plans', 'Guaranteed Life Plans', 'investment', 'lock', 'Assured returns with life cover throughout the term'),
          item('investment', 'Investment Plans', 'investment', 'chart', 'Grow your money with market-linked plans and life cover'),
          item('child-savings', 'Child Savings Plans', 'investment', 'baby', 'Fund your child\u2019s education and future milestones'),
          item('guaranteed-return', 'Guaranteed Return Plans', 'investment', 'check-circle', 'Know your maturity amount on day one itself'),
          item('retirement', 'Retirement Plans', 'investment', 'sunset', 'Build a corpus for a comfortable retired life'),
          item('tax-saving', 'Tax Saving Plans', 'investment', 'receipt', 'Save tax under 80C while building long-term savings'),
          item('pension', 'Pension Plans', 'investment', 'umbrella', 'Regular pension income after you retire'),
          item('smart-deposit', 'Smart Deposit Plans', 'investment', 'piggy-bank', 'Short-term deposits with life cover and assured payout'),
          item('ulips', 'ULIPs', 'investment', 'trending-up', 'Market-linked returns with the protection of life cover'),
          item('gift-city-investment', 'GIFT City Investment Plans', 'investment', 'globe', 'Invest in global markets through GIFT City'),
        ],
      },
      {
        title: 'Other Plans',
        category: 'other',
        items: [
          item('car-insurance', 'Car Insurance', 'car', 'car', 'Comprehensive and third-party cover for your car'),
          item('brand-new-car', 'Brand New Car Insurance', 'car', 'sparkles', 'Bundled long-term cover for your new car'),
          item('two-wheeler', 'Two-Wheeler Insurance', 'bike', 'bike', 'Protect your bike or scooter against damage and theft'),
          item('travel-insurance', 'Travel Insurance', 'travel', 'plane', 'Medical and trip cover for journeys in India and abroad'),
          item('home-insurance', 'Home Insurance', 'home', 'home', 'Cover your home structure and belongings'),
          item('solar-panel', 'Solar Panel Insurance', 'home', 'sun', 'Protect rooftop solar panels, inverters and batteries'),
          item('home-burglary', 'Home Burglary Insurance', 'home', 'lock', 'Cover against burglary, theft and housebreaking'),
          item('taxi-insurance', 'Taxi Insurance', 'car', 'taxi', 'Commercial cover for taxis and app-cabs'),
          item('commercial-vehicle', 'Commercial Vehicle Insurance', 'business', 'truck', 'Cover for trucks, buses and business fleets'),
          item('employee-group-health', 'Employee Group Health Insurance', 'business', 'users', 'Health cover for your team under one group policy'),
          item('corporate-insurance', 'Corporate Insurance', 'business', 'building', 'Bundled property, liability and employee covers'),
          item('pet-insurance', 'Pet Insurance', 'pet', 'paw', 'Health and liability cover for dogs and cats'),
          item('personal-cyber', 'Personal Cyber Insurance', 'cyber', 'lock', 'Protection against UPI fraud, phishing and identity theft'),
        ],
      },
    ],
  },
  {
    key: 'business',
    title: 'Business Insurance',
    sections: [
      {
        title: 'Business Insurance',
        category: 'business',
        items: [
          item('marine', 'Marine Insurance', 'business', 'ship', 'Cargo cover for sea, air and road transit'),
          item('fire', 'Fire Insurance', 'business', 'flame', 'Property cover against fire and allied perils'),
          item('business-interruption', 'Business Interruption Insurance', 'business', 'pause-circle', 'Recover lost profits when operations come to a halt'),
          item('professional-indemnity', 'Professional Indemnity Insurance', 'business', 'briefcase', 'Cover against errors and omissions in your services'),
          item('directors-officers', 'Directors & Officers Insurance', 'business', 'users', 'Personal liability protection for company leadership'),
          item('business-cyber', 'Business Cyber Insurance', 'business', 'shield', 'Ransomware, data breach and cyber liability cover'),
          item('group-health', 'Group Health Insurance', 'business', 'heart', 'Customisable health cover for employees and families'),
          item('workmen-compensation', 'Workmen Compensation Insurance', 'business', 'hard-hat', 'Statutory cover for workplace injury liability'),
          item('shop-insurance', 'Shop Insurance', 'business', 'store', 'Structure, stock and liability cover for retail shops'),
          item('factory-insurance', 'Factory Insurance', 'business', 'factory', 'Plant, machinery and building cover for factories'),
          item('product-liability', 'Product Liability Insurance', 'business', 'package', 'Cover for injury or damage caused by your products'),
          item('trade-credit', 'Trade Credit Insurance', 'business', 'credit-card', 'Protection against buyer payment defaults'),
        ],
      },
    ],
  },
];

module.exports = groups;

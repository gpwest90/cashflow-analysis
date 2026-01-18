import type { Category, Rule } from '@/types'

export const DEFAULT_CATEGORIES: Category[] = [
  // Income
  { id: 'income', name: 'Income', parentId: null, color: '#22c55e' },
  { id: 'salary', name: 'Salary', parentId: 'income' },
  { id: 'freelance', name: 'Freelance', parentId: 'income' },
  { id: 'investments', name: 'Investments', parentId: 'income' },
  { id: 'refunds', name: 'Refunds', parentId: 'income' },

  // Housing
  { id: 'housing', name: 'Housing', parentId: null, color: '#3b82f6' },
  { id: 'rent', name: 'Rent/Mortgage', parentId: 'housing' },
  { id: 'utilities', name: 'Utilities', parentId: 'housing' },
  { id: 'internet', name: 'Internet/Cable', parentId: 'housing' },
  { id: 'home-maintenance', name: 'Home Maintenance', parentId: 'housing' },

  // Food & Dining
  { id: 'food', name: 'Food & Dining', parentId: null, color: '#f59e0b' },
  { id: 'groceries', name: 'Groceries', parentId: 'food' },
  { id: 'restaurants', name: 'Restaurants', parentId: 'food' },
  { id: 'coffee', name: 'Coffee Shops', parentId: 'food' },
  { id: 'fast-food', name: 'Fast Food', parentId: 'food' },
  { id: 'delivery', name: 'Food Delivery', parentId: 'food' },

  // Transportation
  { id: 'transport', name: 'Transportation', parentId: null, color: '#8b5cf6' },
  { id: 'gas', name: 'Gas', parentId: 'transport' },
  { id: 'transit', name: 'Public Transit', parentId: 'transport' },
  { id: 'rideshare', name: 'Rideshare', parentId: 'transport' },
  { id: 'parking', name: 'Parking', parentId: 'transport' },
  { id: 'car-maintenance', name: 'Car Maintenance', parentId: 'transport' },

  // Shopping
  { id: 'shopping', name: 'Shopping', parentId: null, color: '#ec4899' },
  { id: 'clothing', name: 'Clothing', parentId: 'shopping' },
  { id: 'electronics', name: 'Electronics', parentId: 'shopping' },
  { id: 'home-goods', name: 'Home Goods', parentId: 'shopping' },
  { id: 'online-shopping', name: 'Online Shopping', parentId: 'shopping' },

  // Entertainment
  { id: 'entertainment', name: 'Entertainment', parentId: null, color: '#06b6d4' },
  { id: 'streaming', name: 'Streaming', parentId: 'entertainment' },
  { id: 'events', name: 'Events', parentId: 'entertainment' },
  { id: 'games', name: 'Games', parentId: 'entertainment' },
  { id: 'hobbies', name: 'Hobbies', parentId: 'entertainment' },

  // Health
  { id: 'health', name: 'Health', parentId: null, color: '#14b8a6' },
  { id: 'medical', name: 'Medical', parentId: 'health' },
  { id: 'pharmacy', name: 'Pharmacy', parentId: 'health' },
  { id: 'fitness', name: 'Fitness', parentId: 'health' },
  { id: 'personal-care', name: 'Personal Care', parentId: 'health' },

  // Financial
  { id: 'financial', name: 'Financial', parentId: null, color: '#64748b' },
  { id: 'fees', name: 'Bank Fees', parentId: 'financial' },
  { id: 'insurance', name: 'Insurance', parentId: 'financial' },
  { id: 'taxes', name: 'Taxes', parentId: 'financial' },
  { id: 'interest', name: 'Interest', parentId: 'financial' },

  // Transfers
  { id: 'transfers', name: 'Transfers', parentId: null, color: '#94a3b8' },
  { id: 'internal-transfer', name: 'Internal Transfer', parentId: 'transfers' },
  { id: 'savings', name: 'Savings', parentId: 'transfers' },
]

// Helper to create a rule with consistent structure
function createRule(
  id: string,
  pattern: string,
  categoryId: string,
  subcategoryId?: string,
  priority: number = 50
): Rule {
  return {
    id,
    name: `Default: ${pattern}`,
    priority,
    conditions: [
      {
        field: 'description',
        operator: 'contains',
        value: pattern,
        caseSensitive: false,
      },
    ],
    categoryId,
    subcategoryId,
    source: 'default',
    enabled: true,
  }
}

export const DEFAULT_RULES: Rule[] = [
  // Groceries
  createRule('rule-whole-foods', 'WHOLE FOODS', 'food', 'groceries'),
  createRule('rule-trader-joe', 'TRADER JOE', 'food', 'groceries'),
  createRule('rule-safeway', 'SAFEWAY', 'food', 'groceries'),
  createRule('rule-kroger', 'KROGER', 'food', 'groceries'),
  createRule('rule-costco', 'COSTCO', 'food', 'groceries'),
  createRule('rule-aldi', 'ALDI', 'food', 'groceries'),
  createRule('rule-publix', 'PUBLIX', 'food', 'groceries'),
  createRule('rule-heb', 'H-E-B', 'food', 'groceries'),
  createRule('rule-wegmans', 'WEGMANS', 'food', 'groceries'),
  createRule('rule-sprouts', 'SPROUTS', 'food', 'groceries'),

  // Food Delivery
  createRule('rule-uber-eats', 'UBER EATS', 'food', 'delivery'),
  createRule('rule-doordash', 'DOORDASH', 'food', 'delivery'),
  createRule('rule-grubhub', 'GRUBHUB', 'food', 'delivery'),
  createRule('rule-postmates', 'POSTMATES', 'food', 'delivery'),
  createRule('rule-instacart', 'INSTACART', 'food', 'delivery'),

  // Coffee
  createRule('rule-starbucks', 'STARBUCKS', 'food', 'coffee'),
  createRule('rule-dunkin', 'DUNKIN', 'food', 'coffee'),
  createRule('rule-peets', "PEET'S", 'food', 'coffee'),
  createRule('rule-dutch-bros', 'DUTCH BROS', 'food', 'coffee'),

  // Fast Food
  createRule('rule-mcdonalds', 'MCDONALD', 'food', 'fast-food'),
  createRule('rule-wendys', "WENDY'S", 'food', 'fast-food'),
  createRule('rule-burger-king', 'BURGER KING', 'food', 'fast-food'),
  createRule('rule-taco-bell', 'TACO BELL', 'food', 'fast-food'),
  createRule('rule-chipotle', 'CHIPOTLE', 'food', 'fast-food'),
  createRule('rule-subway', 'SUBWAY', 'food', 'fast-food'),
  createRule('rule-chick-fil-a', 'CHICK-FIL-A', 'food', 'fast-food'),
  createRule('rule-panera', 'PANERA', 'food', 'fast-food'),

  // Streaming
  createRule('rule-netflix', 'NETFLIX', 'entertainment', 'streaming'),
  createRule('rule-spotify', 'SPOTIFY', 'entertainment', 'streaming'),
  createRule('rule-hulu', 'HULU', 'entertainment', 'streaming'),
  createRule('rule-disney-plus', 'DISNEY+', 'entertainment', 'streaming'),
  createRule('rule-disney-plus-2', 'DISNEYPLUS', 'entertainment', 'streaming'),
  createRule('rule-hbo', 'HBO MAX', 'entertainment', 'streaming'),
  createRule('rule-apple-tv', 'APPLE TV', 'entertainment', 'streaming'),
  createRule('rule-prime-video', 'PRIME VIDEO', 'entertainment', 'streaming'),
  createRule('rule-youtube-premium', 'YOUTUBE PREMIUM', 'entertainment', 'streaming'),
  createRule('rule-paramount', 'PARAMOUNT+', 'entertainment', 'streaming'),
  createRule('rule-peacock', 'PEACOCK', 'entertainment', 'streaming'),

  // Rideshare
  createRule('rule-uber', 'UBER ', 'transport', 'rideshare'),
  createRule('rule-lyft', 'LYFT', 'transport', 'rideshare'),

  // Gas
  createRule('rule-shell', 'SHELL', 'transport', 'gas'),
  createRule('rule-chevron', 'CHEVRON', 'transport', 'gas'),
  createRule('rule-exxon', 'EXXON', 'transport', 'gas'),
  createRule('rule-bp', 'BP ', 'transport', 'gas'),
  createRule('rule-mobil', 'MOBIL', 'transport', 'gas'),
  createRule('rule-arco', 'ARCO', 'transport', 'gas'),
  createRule('rule-76', '76 GAS', 'transport', 'gas'),
  createRule('rule-speedway', 'SPEEDWAY', 'transport', 'gas'),

  // Transit
  createRule('rule-mta', 'MTA ', 'transport', 'transit'),
  createRule('rule-bart', 'BART', 'transport', 'transit'),
  createRule('rule-cta', 'CTA ', 'transport', 'transit'),
  createRule('rule-metro', 'METRO', 'transport', 'transit'),

  // Pharmacy
  createRule('rule-cvs', 'CVS', 'health', 'pharmacy'),
  createRule('rule-walgreens', 'WALGREENS', 'health', 'pharmacy'),
  createRule('rule-rite-aid', 'RITE AID', 'health', 'pharmacy'),

  // Fitness
  createRule('rule-planet-fitness', 'PLANET FITNESS', 'health', 'fitness'),
  createRule('rule-la-fitness', 'LA FITNESS', 'health', 'fitness'),
  createRule('rule-24-hour', '24 HOUR FITNESS', 'health', 'fitness'),
  createRule('rule-equinox', 'EQUINOX', 'health', 'fitness'),
  createRule('rule-ymca', 'YMCA', 'health', 'fitness'),
  createRule('rule-crossfit', 'CROSSFIT', 'health', 'fitness'),
  createRule('rule-orangetheory', 'ORANGETHEORY', 'health', 'fitness'),
  createRule('rule-peloton', 'PELOTON', 'health', 'fitness'),

  // Shopping (General)
  createRule('rule-amazon', 'AMAZON', 'shopping', 'online-shopping'),
  createRule('rule-amzn', 'AMZN', 'shopping', 'online-shopping'),
  createRule('rule-walmart', 'WALMART', 'shopping', 'home-goods'),
  createRule('rule-target', 'TARGET', 'shopping', 'home-goods'),
  createRule('rule-best-buy', 'BEST BUY', 'shopping', 'electronics'),
  createRule('rule-apple-store', 'APPLE STORE', 'shopping', 'electronics'),
  createRule('rule-home-depot', 'HOME DEPOT', 'housing', 'home-maintenance'),
  createRule('rule-lowes', "LOWE'S", 'housing', 'home-maintenance'),
  createRule('rule-ikea', 'IKEA', 'shopping', 'home-goods'),
  createRule('rule-bed-bath', 'BED BATH', 'shopping', 'home-goods'),

  // Clothing
  createRule('rule-nordstrom', 'NORDSTROM', 'shopping', 'clothing'),
  createRule('rule-macys', "MACY'S", 'shopping', 'clothing'),
  createRule('rule-gap', 'GAP ', 'shopping', 'clothing'),
  createRule('rule-old-navy', 'OLD NAVY', 'shopping', 'clothing'),
  createRule('rule-hm', 'H&M', 'shopping', 'clothing'),
  createRule('rule-zara', 'ZARA', 'shopping', 'clothing'),
  createRule('rule-uniqlo', 'UNIQLO', 'shopping', 'clothing'),
  createRule('rule-tj-maxx', 'TJ MAXX', 'shopping', 'clothing'),
  createRule('rule-ross', 'ROSS ', 'shopping', 'clothing'),

  // Utilities (lower priority since these are common words)
  createRule('rule-att', 'AT&T', 'housing', 'utilities', 40),
  createRule('rule-verizon', 'VERIZON', 'housing', 'utilities', 40),
  createRule('rule-tmobile', 'T-MOBILE', 'housing', 'utilities', 40),
  createRule('rule-comcast', 'COMCAST', 'housing', 'internet', 40),
  createRule('rule-xfinity', 'XFINITY', 'housing', 'internet', 40),
  createRule('rule-spectrum', 'SPECTRUM', 'housing', 'internet', 40),
  createRule('rule-pge', 'PG&E', 'housing', 'utilities', 40),
  createRule('rule-edison', 'EDISON', 'housing', 'utilities', 40),
  createRule('rule-water', 'WATER DEPT', 'housing', 'utilities', 40),

  // Financial
  createRule('rule-atm', 'ATM', 'transfers', undefined, 30),
  createRule('rule-fee', 'MONTHLY FEE', 'financial', 'fees', 30),
  createRule('rule-overdraft', 'OVERDRAFT', 'financial', 'fees', 30),
  createRule('rule-transfer', 'TRANSFER', 'transfers', 'internal-transfer', 20),
  createRule('rule-zelle', 'ZELLE', 'transfers', 'internal-transfer', 30),
  createRule('rule-venmo', 'VENMO', 'transfers', 'internal-transfer', 30),
  createRule('rule-paypal', 'PAYPAL', 'transfers', 'internal-transfer', 30),
  createRule('rule-cash-app', 'CASH APP', 'transfers', 'internal-transfer', 30),

  // Income (higher priority since we want to catch these)
  createRule('rule-payroll', 'PAYROLL', 'income', 'salary', 60),
  createRule('rule-direct-deposit', 'DIRECT DEPOSIT', 'income', 'salary', 60),
  createRule('rule-salary', 'SALARY', 'income', 'salary', 60),
  createRule('rule-wages', 'WAGES', 'income', 'salary', 60),
  createRule('rule-dividend', 'DIVIDEND', 'income', 'investments', 60),
  createRule('rule-interest-income', 'INTEREST PAYMENT', 'income', 'investments', 60),
  createRule('rule-refund', 'REFUND', 'income', 'refunds', 55),
]

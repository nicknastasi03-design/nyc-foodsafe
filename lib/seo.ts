// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "food",
  name: "FoodSafe NYC",
  url: "https://nycnow.app/food",
  title: "NYC Restaurant Health Grades & Inspections | NYC Now",
  description: "Look up a NYC restaurant's health grade, score and violations by name or ZIP. See what Grade Pending means. Free, from city data.",
  tagline: "Looks up New York City health department grades and violations for restaurants.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I look up a restaurant's health grade in NYC?",
    "a": "Type its name or a ZIP code above. You see the grade, the score, the date of the last graded inspection and recent violations from NYC Health Department records. A ZIP search shows up to 40 recently inspected places, not every restaurant there."
  },
  {
    "q": "What do the A, B and C grades mean?",
    "a": "Inspectors add points for sanitary violations, so a lower score is better. An A is 0 to 13 points, a B is 14 to 27 and a C is 28 or more."
  },
  {
    "q": "What does Grade Pending mean?",
    "a": "The restaurant got 14 or more points on both the first inspection and the reinspection. It can post Grade Pending or the letter while it has the chance for a hearing that decides the final grade. The city data also uses Grade Pending when a place reopens after a first inspection that closed it."
  },
  {
    "q": "What does Not Yet Graded mean?",
    "a": "It is a code in the city data for a place that does not have a letter grade yet. It is not a pass or a fail."
  },
  {
    "q": "Why does the health department close a restaurant?",
    "a": "The Health Department may order a restaurant to close to correct a public health hazard that cannot be corrected immediately, or when it operates without a valid permit. FoodSafe does not show whether a place is closed right now."
  },
  {
    "q": "How often are NYC restaurants inspected?",
    "a": "At least once a year, without warning. Places that score 14 or more points are inspected again sooner."
  },
  {
    "q": "Can I see if a restaurant had mice or roaches?",
    "a": "FoodSafe marks listed violations that report mice, rats, roaches or flies, with the date. It shows only a few recent violations for each place, so no mark does not prove there were never pests."
  },
  {
    "q": "How do I report a restaurant or food poisoning in NYC?",
    "a": "File a complaint with 311. You can report suspected food poisoning, a missing or fake letter grade, mice or rats seen in a restaurant, or unsafe food handling. Include the name and address."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
  {
    "slug": "eat",
    "name": "Where to Eat",
    "what": "restaurants near you with their grades"
  },
  {
    "slug": "cheapeats",
    "name": "Cheap Eats",
    "what": "pizza, tacos and dumplings nearby"
  },
  {
    "slug": "happyhour",
    "name": "Happy Hour",
    "what": "bars with happy hour on now"
  }
];

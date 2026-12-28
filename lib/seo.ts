// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "food",
  name: "FoodSafe NYC",
  url: "https://nycnow.app/food",
  title: "NYC Restaurant Health Grades & Inspections | NYC Now",
  description: "Look up any NYC restaurant's health department grade, inspection score, violations and signs of mice or roaches. Search by name or ZIP. Free.",
  tagline: "Looks up New York City health department grades and violations for restaurants.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I look up a restaurant's health grade in NYC?",
    "a": "Type its name or a ZIP code. You see the letter grade, the score, the date of the last inspection and each violation, from NYC Health Department records."
  },
  {
    "q": "What do the A, B and C grades mean?",
    "a": "Inspectors add points for each violation, so a lower score is better. An A is 0 to 13 points, a B is 14 to 27 and a C is 28 or more."
  },
  {
    "q": "What does Grade Pending mean?",
    "a": "The restaurant did not get an A and its final grade is not settled yet. Open the violations here to see what the inspector found."
  },
  {
    "q": "How often are NYC restaurants inspected?",
    "a": "At least once a year, without warning. Places with worse scores are inspected again sooner, sometimes within a few months."
  },
  {
    "q": "Can I see if a restaurant had mice or roaches?",
    "a": "Yes. FoodSafe marks violations that mention mice, rats, roaches or flies, with the date they were found."
  },
  {
    "q": "Is FoodSafe NYC free, and who makes it?",
    "a": "Yes, it is free with no sign-up. FoodSafe NYC is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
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

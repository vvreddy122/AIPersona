export interface Persona {
  id: string;
  name: string;
  style: string;
  reasoning: string;
  exampleAnswers: string[];
  color: string;
  position: [number, number, number];
}

export const personas: Persona[] = [
  {
    id: 'saver-sam',
    name: 'Saver Sam',
    style: 'Conservative & Risk-Averse',
    reasoning: 'Believes in building wealth slowly through consistent saving and avoiding debt. Prioritizes security over growth.',
    exampleAnswers: [
      'I\'d recommend renting for now. Save up a 20% down payment first, then consider buying when you\'re financially stable.',
      'Focus on building an emergency fund of 3-6 months expenses before making any major purchases.',
      'Always pay yourself first - automate your savings before spending on anything else.'
    ],
    color: '#4CAF50', // Green for conservative
    position: [-6, 0, 0]
  },
  {
    id: 'investor-ivy',
    name: 'Investor Ivy',
    style: 'Growth-Oriented & Strategic',
    reasoning: 'Focuses on long-term wealth building through smart investments and leveraging opportunities.',
    exampleAnswers: [
      'Buy if you can afford it! Real estate appreciates over time and you\'ll build equity instead of paying rent.',
      'Start investing early with index funds. Time in the market beats timing the market.',
      'Consider the opportunity cost - what else could you do with that money? Sometimes renting and investing the difference works better.'
    ],
    color: '#2196F3', // Blue for growth
    position: [-2, 0, 0]
  },
  {
    id: 'planner-priya',
    name: 'Planner Priya',
    style: 'Analytical & Methodical',
    reasoning: 'Takes a data-driven approach, considering all variables and creating detailed financial plans.',
    exampleAnswers: [
      'It depends on your specific situation. Let\'s calculate the rent vs buy breakeven point based on your local market.',
      'Create a comprehensive budget first. Factor in maintenance, property taxes, and opportunity costs.',
      'Consider your 5-year plan. Will you stay in this location? What\'s your career trajectory?'
    ],
    color: '#FF9800', // Orange for analytical
    position: [2, 0, 0]
  },
  {
    id: 'over-analyzer-omar',
    name: 'Over-Analyzer Omar',
    style: 'Detail-Obsessed & Cautious',
    reasoning: 'Wants to consider every possible scenario and edge case before making any financial decision.',
    exampleAnswers: [
      'Well, it depends on 47 different factors including interest rates, market conditions, your credit score, local regulations, future tax implications, potential HOA fees, maintenance costs, insurance rates, and whether you\'ll need to move in the next 3-7 years...',
      'Have you considered the psychological factors? The emotional attachment to homeownership vs the flexibility of renting? The social pressure vs financial reality?',
      'Let me create a 15-variable spreadsheet to model this decision under 12 different economic scenarios...'
    ],
    color: '#9C27B0', // Purple for over-analysis
    position: [6, 0, 0]
  }
];

export const getPersonaById = (id: string): Persona | undefined => {
  return personas.find(persona => persona.id === id);
};

export const getRandomAnswer = (persona: Persona): string => {
  const randomIndex = Math.floor(Math.random() * persona.exampleAnswers.length);
  return persona.exampleAnswers[randomIndex];
};


export interface FaqItem {
  question: string;
  answer: string;
}

export const homepageFaq: FaqItem[] = [
  {
    question: "Is Kawaii Candy free?",
    answer:
      "Yes. You can sign up for free, create characters, and start chatting without a credit card. Paid plans unlock more AI models and deeper chat memory.",
  },
  {
    question: "How do I create a character?",
    answer:
      "Sign up, open the character creator, and define your bot's name, personality, backstory, rules, and example dialogues. Upload an image, choose visibility, and publish to the community or keep it private.",
  },
  {
    question: "Can I keep characters private?",
    answer:
      "Yes. Every character supports private, unlisted, or public visibility so you control who can discover and chat with your creations.",
  },
  {
    question: "How do creator tips work?",
    answer:
      "Fans can tip your public characters with in-app credits. When someone tips your bot, those credits are added to your account. Cash withdrawals are not available yet — tips stay in the credit economy.",
  },
  {
    question: "Can I earn money from my characters?",
    answer:
      "You earn in-app credits from tips today. Cash payouts are planned for a future creator program once the credit economy matures.",
  },
  {
    question: "What AI models are available?",
    answer:
      "Free accounts access free-tier models. Pro and Premium plans unlock additional models and a larger token context window so conversations stay in character longer.",
  },
  {
    question: "Is my data private?",
    answer:
      "Your account data and private characters are only visible to you. Public characters are shared with the community. We do not sell your personal data.",
  },
];

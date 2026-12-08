export interface ConceptItem {
  id: string;
  name: string;
  category: ConceptCategoryName;
  shortDescription: string;
}

export type ConceptCategoryName =
  | "Basics"
  | "Machine Learning"
  | "Deep Learning"
  | "Generative AI"
  | "AI Ethics";

export interface ConceptCategoryGroup {
  category: ConceptCategoryName;
  description: string;
  concepts: ConceptItem[];
}

export const CONCEPT_CATEGORIES: ConceptCategoryGroup[] = [
  {
    category: "Basics",
    description: "Core building blocks for understanding how modern AI systems work.",
    concepts: [
      {
        id: "artificial-intelligence",
        name: "Artificial Intelligence",
        category: "Basics",
        shortDescription: "Software designed to perceive, reason, learn, and act toward goals.",
      },
      {
        id: "machine-learning",
        name: "Machine Learning",
        category: "Basics",
        shortDescription: "Algorithms that learn patterns from data instead of following fixed rules.",
      },
      {
        id: "training-vs-inference",
        name: "Training vs. Inference",
        category: "Basics",
        shortDescription: "The difference between teaching a model and using it to make predictions.",
      },
      {
        id: "tokens-and-context",
        name: "Tokens & Context Windows",
        category: "Basics",
        shortDescription: "How language models break text into chunks and remember conversation history.",
      },
    ],
  },
  {
    category: "Machine Learning",
    description: "Classical techniques that turn historical examples into accurate predictions.",
    concepts: [
      {
        id: "supervised-learning",
        name: "Supervised Learning",
        category: "Machine Learning",
        shortDescription: "Learning to map inputs to outputs using labeled training examples.",
      },
      {
        id: "overfitting-and-underfitting",
        name: "Overfitting & Underfitting",
        category: "Machine Learning",
        shortDescription: "Balancing memorization versus generalization on unseen real-world data.",
      },
      {
        id: "gradient-descent",
        name: "Gradient Descent",
        category: "Machine Learning",
        shortDescription: "Iteratively nudging model parameters downhill to minimize prediction error.",
      },
      {
        id: "decision-trees",
        name: "Decision Trees",
        category: "Machine Learning",
        shortDescription: "Flowchart-like models that split data step by step using simple questions.",
      },
    ],
  },
  {
    category: "Deep Learning",
    description: "Layered neural architectures inspired by connected networks of neurons.",
    concepts: [
      {
        id: "neural-networks",
        name: "Neural Networks",
        category: "Deep Learning",
        shortDescription: "Stacked layers of weighted connections that extract increasingly rich features.",
      },
      {
        id: "backpropagation",
        name: "Backpropagation",
        category: "Deep Learning",
        shortDescription: "Sending error signals backward through a network so every weight improves.",
      },
      {
        id: "convolutional-neural-networks",
        name: "Convolutional Neural Networks",
        category: "Deep Learning",
        shortDescription: "Vision-focused networks that scan images with sliding pattern filters.",
      },
      {
        id: "attention-mechanism",
        name: "Attention Mechanism",
        category: "Deep Learning",
        shortDescription: "Letting models focus dynamically on the most relevant parts of an input.",
      },
    ],
  },
  {
    category: "Generative AI",
    description: "Models that synthesize new text, images, code, and grounded answers.",
    concepts: [
      {
        id: "large-language-models",
        name: "Large Language Models",
        category: "Generative AI",
        shortDescription: "Massive neural networks trained to predict and generate coherent language.",
      },
      {
        id: "transformers",
        name: "Transformers",
        category: "Generative AI",
        shortDescription: "The parallel self-attention architecture powering modern generative AI.",
      },
      {
        id: "diffusion-models",
        name: "Diffusion Models",
        category: "Generative AI",
        shortDescription: "Image generators that sculpt detailed visuals out of random noise.",
      },
      {
        id: "retrieval-augmented-generation",
        name: "Retrieval-Augmented Generation",
        category: "Generative AI",
        shortDescription: "Pairing a language model with live document search for grounded answers.",
      },
    ],
  },
  {
    category: "AI Ethics",
    description: "Safety, fairness, reliability, and human oversight in real-world deployment.",
    concepts: [
      {
        id: "algorithmic-bias",
        name: "Algorithmic Bias",
        category: "AI Ethics",
        shortDescription: "How skewed training data or objectives produce unfair model outcomes.",
      },
      {
        id: "ai-hallucinations",
        name: "AI Hallucinations",
        category: "AI Ethics",
        shortDescription: "Why generative models sometimes state plausible-sounding falsehoods confidently.",
      },
      {
        id: "model-alignment",
        name: "Model Alignment",
        category: "AI Ethics",
        shortDescription: "Techniques like RLHF that steer AI behavior toward human values and safety.",
      },
      {
        id: "explainable-ai",
        name: "Explainable AI (XAI)",
        category: "AI Ethics",
        shortDescription: "Methods for inspecting and interpreting why a model reached a decision.",
      },
    ],
  },
];

const roles = [
  {
    id: "frontend-engineering",
    name: "Frontend Engineering",
    chartLabel: "Frontend",
    score: 95,
    description:
      "React, Vue.js, JavaScript, TypeScript, accessibility (a11y), responsive design, state management, component architecture, design systems, performance optimization and frontend testing.",
  },
  {
    id: "full-stack-engineering",
    name: "Full-Stack Engineering",
    chartLabel: "Full-Stack",
    score: 75,
    description:
      "End-to-end application development, frontend and backend integration, Node.js, Express.js, REST APIs, databases, Firebase, authentication, cloud services and deployment automation.",
  },
  {
    id: "technical-leadership",
    name: "Technical & Team Leadership",
    chartLabel: "Tech.\nLead",
    score: 90,
    description:
      "Technical direction, team coordination, mentoring, code reviews, engineering standards, Agile methodologies, backlog refinement, estimation, delivery planning, risk management, technical debt management and cross-functional collaboration.",
  },
  {
    id: "salesforce",
    name: "Salesforce Engineering & Architecture",
    chartLabel: "Salesforce",
    score: 90,
    description:
      "Enterprise CRM solutions, Salesforce platform architecture, Apex, Lightning Web Components, Aura, Visualforce, data modeling, security, automation, system integrations, technical governance and Salesforce cloud solutions.",
    specializations: [
      {
        name: "Salesforce Platform",
        classification: "Core expertise",
        description: "Apex, LWC, Aura, Visualforce, platform architecture, security and data modeling.",
      },
      {
        name: "Sales Cloud",
        classification: "Professional experience",
        description: "CRM, relationship management, campaigns and business processes.",
      },
      {
        name: "Service Cloud",
        classification: "Professional experience",
        description: "Case management, customer service processes and agent assistance.",
      },
      {
        name: "Experience Cloud",
        classification: "Professional experience",
        description: "External portals and digital experiences.",
      },
      {
        name: "CRM Analytics",
        classification: "Professional experience",
        description: "Dashboards, reporting and business insights.",
      },
      {
        name: "Agentforce",
        classification: "Applied project experience",
        description: "AI agents, actions, grounding and service automation.",
      },
      {
        name: "Data Cloud",
        classification: "Training & development",
        description: "Data integration, unification and AI grounding foundations.",
      },
    ],
  },
  {
    id: "agentic-ai",
    name: "Agentic AI Engineering",
    chartLabel: "Agentic AI",
    score: 70,
    description:
      "Design and development of AI-powered agents, Agentforce, Model Context Protocol (MCP), tool calling, agent orchestration, grounding, prompt engineering, AI-assisted software development and autonomous workflows.",
  },
  {
    id: "llm-applied-ai",
    name: "LLM & Applied AI Engineering",
    chartLabel: "LLM &\nApplied\nAI",
    score: 50,
    description:
      "Large language models, natural language processing, neural networks, transformer architectures, embeddings, retrieval-augmented generation (RAG), data preparation and applied machine learning. A developing specialization built through academic study, training and practical experimentation.",
  },
  {
    id: "technical-business-analysis",
    name: "Technical Business Analysis",
    chartLabel: "Business\nAnalysis",
    score: 80,
    description:
      "Requirements elicitation, stakeholder collaboration, business process mapping, pain point identification, gap analysis, feasibility assessments, identification of improvement opportunities, functional specifications and translation of business needs into technical solutions.",
  },
];

export default roles;

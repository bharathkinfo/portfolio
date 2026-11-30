import { PortfolioSchema } from "@/types";

export const portfolioData: PortfolioSchema = {
  personal: {
    name: "Bharath K",
    title: "Generative AI Engineer & Full-Stack Developer",
    subTitle:
      "Full-Stack Engineer bridging generative models, agentic workflows, and scalable web architectures.",
    tagline:
      "Architecting autonomous agents, real-time LLM workflows, and production-grade web interfaces.",
    roles: [
      "AI Engineer",
      "GenAI Product Architect",
      "LangGraph & LLM Builder",
      "Full-Stack Systems Engineer",
      "Real-Time Systems Architect",
    ],
    location: "Karur, Tamil Nadu, India",
    email: "bharathk.info@gmail.com",
    phone: "+91 9360294463",
    github: "https://github.com/bharathkinfo",
    linkedin: "https://www.linkedin.com/in/bharathkinfo",
    resumeUrl:
      "https://drive.google.com/file/d/1a9qdKEPDK0OWGLcnEzmzFiCP4J3Fpt0e/view?usp=sharing",
    bio: "Full Stack Developer experienced in JavaScript and Python, building React front-ends and Node.js/Express and FastAPI backends. I build RAG-based AI agents with LangChain and LangGraph and deploy them with Docker. Hands-on with hardware too: I built B-Smart Glass, an AI wearable on a Raspberry Pi with camera, GPS and voice control, and I'm keen to bring software and hardware skills to robotics.",
    education:
      "B.E. Computer Science and Engineering — M.A.M. College of Engineering and Technology, Trichy (2022–2026, CGPA: 8.0 / 10)",
    profileImg:
      "https://res.cloudinary.com/dnby5o1lt/image/upload/v1796019056/bharath_k_picture_d45ufq.png",
    availabilityStatus: "Available for AI Engineering & Full-Stack Roles",
  },

  projects: [
    {
      id: "alumni-connect",
      title: "Alumni Connect Platform",
      subtitle: "Real-Time Institutional Network Architecture",
      category: "Full-Stack Architecture",
      featured: true,
      tagline:
        "A full-stack institutional networking platform enabling alumni and students to network, share opportunities, and stay updated.",
      problem:
        "University alumni communities suffer from fragmented communication, leaving current students without direct mentorship or career referral pathways.",
      solution:
        "Developed a scalable MERN social platform supporting student and alumni profiles. Implemented secure JWT authentication, interactive feeds, real-time opportunity sharing, and media pipelines via Cloudinary with optimized MongoDB schemas.",
      architectureHighlights: [
        "Architected secure JWT authentication and granular role-based permissions for students, alumni, and admins.",
        "Integrated Cloudinary cloud storage for seamless image and resume file attachments.",
        "Optimized MongoDB indexing and Mongoose query aggregation for fast feed rendering and search.",
      ],
      techStack: [
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Mongoose",
        "Bootstrap",
        "Cloudinary",
        "HTML5 / CSS3",
      ],
      demoUrl: "https://alumni-connection-frontend.vercel.app/",
      image: "/previews/alumni-connect.jpg",
      accentColor: "#4b3fd8",
      icon: "🎓",
    },
    {
      id: "pakka-tourism",
      title: "Pakka Tourism",
      subtitle: "Dynamic Destination Discovery Interface",
      category: "Full-Stack Architecture",
      featured: true,
      tagline:
        "A full-featured tourism platform with dynamic destination discovery, interactive maps, booking inquiry flows, and visual storytelling.",
      problem:
        "Regional travel platforms often suffer from dated interfaces and static itineraries that fail to engage modern digital travelers.",
      solution:
        "Designed and developed a responsive full-stack tourism web app with dynamic travel package listings, interactive location discovery, automated booking inquiry routing, and a clean management flow for tour operators.",
      architectureHighlights: [
        "Designed fluid responsive layouts with intentional visual hierarchy and fast loading states.",
        "Implemented structured MongoDB schemas for dynamic package categorization and itinerary management.",
        "Built RESTful APIs supporting search, filtering, and real-time inquiry submissions.",
      ],
      techStack: [
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "CSS3",
        "REST APIs",
      ],
      demoUrl: "https://pakkatourism.com",
      image: "/previews/pakka-tourism.jpg",
      iframeBlocked: true,
      accentColor: "#e8a317",
      icon: "🌏",
    },
    {
      id: "hills-tourism",
      title: "Hills Tourism",
      subtitle: "Curated Mountain Journeys & Hill Escapes",
      category: "Full-Stack Architecture",
      featured: true,
      tagline:
        "A travel platform for curated mountain journeys, hill station packages, stays, and guided hill transport across India.",
      problem:
        "Travelers planning customized hill-station getaways often face rigid itineraries and disconnected coordination between stays, routes, and local transport.",
      solution:
        "Built and launched a Next.js travel platform showcasing curated packages across Munnar, Coorg, Ooty, Kodaikanal, Shimla, and Darjeeling, complete with trip chapters, stay and vehicle discovery, and direct inquiry planning.",
      architectureHighlights: [
        "Built server-rendered Next.js package pages and glassmorphism navigation for fast exploration across destinations.",
        "Structured dedicated trip chapters for college, corporate, couple, family, group, and honeymoon travel.",
        "Integrated direct trip-planning and WhatsApp enquiry flows alongside stays, vehicles, and gallery views.",
      ],
      techStack: [
        "Next.js",
        "React.js",
        "TypeScript",
        "CSS3",
        "Responsive UI",
      ],
      demoUrl: "https://hillstourism.com",
      image: "/previews/hillstourism.jpg",
      iframeBlocked: true,
      accentColor: "#4b3fd8",
      icon: "⛰️",
    },
    {
      id: "bsmartglass",
      title: "AuraVision (B Smart Glass)",
      subtitle: "AI Smart Glasses for the Visually Impaired",
      category: "AI + Hardware",
      featured: true,
      tagline:
        "Smart glasses on a Raspberry Pi Zero 2W that describe the wearer's surroundings, give voice navigation and stream live to a remote guide.",
      problem:
        "Visually impaired individuals navigating unfamiliar environments lack real-time, context-aware spatial assistance that combines human intuition with machine intelligence.",
      solution:
        "Built the glasses on a Raspberry Pi Zero 2W with camera, microphone, GPS and battery. Gemini Vision describes the surroundings, the OpenAI API produces navigation commands, Edge-TTS speaks them in real time, and a live WebRTC dashboard lets a guide watch and help.",
      architectureHighlights: [
        "Set up and managed the Pi over Linux, with sockets and WebSockets for real-time device–server communication.",
        "Gemini Vision scene descriptions plus OpenAI-generated navigation commands, voiced with Edge-TTS.",
        "Live WebRTC monitoring dashboard so a remote guide can see what the wearer sees.",
      ],
      techStack: [
        "Python",
        "Raspberry Pi",
        "Linux",
        "Gemini API",
        "OpenAI API",
        "WebRTC",
        "WebSockets",
        "Sockets",
      ],
      demoUrl: "https://b-smart-glass-aura-vision.vercel.app/",
      image: "/previews/bsmartglass.jpg",
      accentColor: "#0b7559",
      icon: "🥽",
    },
    {
      id: "crm-hrms",
      title: "CRM HRMS Portal",
      subtitle: "Enterprise Workforce & Customer Management Suite",
      category: "Enterprise Systems",
      featured: true,
      tagline:
        "An enterprise portal streamlining human resource workflows, employee attendance, payroll processing, and customer relationship tracking.",
      problem:
        "Growing organizations struggle with fragmented employee records, disconnected client interaction logs, and tedious manual attendance tracking.",
      solution:
        "Architected a centralized CRM and HRMS portal with secure JWT authentication, role-based access control (Admin, HR, Employee), interactive employee productivity dashboards, automated leave management, and customer inquiry tracking.",
      architectureHighlights: [
        "Implemented role-based access control (RBAC) separating administrative controls from self-service employee portals.",
        "Engineered RESTful API endpoints for attendance logging, leave approval workflows, and payroll generation.",
        "Designed responsive, modular UI dashboards with fast client-side state filtering.",
      ],
      techStack: [
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "JWT Auth",
        "REST APIs",
        "Tailwind CSS",
      ],
      demoUrl: "https://crm-hrms.vercel.app/",
      image: "/previews/crm-hrms.jpg",
      accentColor: "#4b3fd8",
      icon: "🏢",
    },
    {
      id: "cable-billing",
      title: "Cable Billing Software",
      subtitle: "Enterprise Subscription & Invoicing Platform",
      category: "Enterprise Systems",
      featured: false,
      tagline:
        "An enterprise-grade billing management system with automated invoicing, subscriber tracking, and financial analytics.",
      problem:
        "Cable TV operators struggle with manual subscription tracking, delayed invoicing, and lack of real-time financial transparency across thousands of active subscribers.",
      solution:
        "Built a comprehensive software suite handling end-to-end subscription lifecycles. Integrated automated monthly invoicing, Razorpay payment integration, subscriber status management, and dashboard analytics for revenue and active retention.",
      architectureHighlights: [
        "Built robust backend billing workflows with automated invoice generation and status updates.",
        "Implemented secure JWT authentication for operator and admin account management.",
        "Engineered REST APIs for searching, filtering, and updating thousands of subscriber accounts instantly.",
      ],
      techStack: [
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "REST APIs",
        "JWT Auth",
        "Razorpay",
      ],
      demoUrl: "https://happystarsatellitevision.netlify.app/",
      image: "/previews/cable-billing.jpg",
      accentColor: "#0b7559",
      icon: "📡",
    },
    {
      id: "ai-learning-agent",
      title: "AI Learning Path Generator",
      subtitle: "Autonomous LangGraph & Gemini Agent",
      category: "GenAI Agent",
      featured: false,
      tagline:
        "A LangGraph agent that creates personalised learning plans using YouTube, Drive and Notion via MCP.",
      problem:
        "Learners face massive information overload when mastering complex technical subjects, wasting hours organizing scattered tutorials and documentation without a coherent roadmap.",
      solution:
        "Architected an autonomous agent using LangGraph and Google Generative AI (Gemini). The system reasons through user learning goals, queries YouTube/Drive/Notion APIs, and constructs structured, personalized study timelines.",
      architectureHighlights: [
        "Designed cyclical state graphs in LangGraph for iterative content validation and dynamic refinement.",
        "Implemented Model Context Protocol (MCP) tool orchestration to interface seamlessly with external productivity APIs.",
        "Optimized prompt routing with Google Generative AI for high-precision curriculum generation.",
      ],
      techStack: ["Python", "LangGraph", "MCP", "Gemini", "Streamlit"],
      demoUrl: "https://persional-ai-assistance-1.onrender.com/",
      image: "/previews/ai-learning-agent.jpg",
      accentColor: "#e8a317",
      icon: "🧠",
    },
  ],

  capabilities: [
    {
      id: "fullstack",
      title: "Full-Stack Web Development",
      description:
        "Building scalable, responsive web applications using React.js, Next.js, HTML5, CSS3, Bootstrap, and Tailwind CSS on the frontend, powered by robust Node.js and Express.js REST APIs.",
      icon: "Layers",
      span: "md:col-span-2",
      tags: ["React.js", "Next.js", "Node.js", "Express.js", "REST APIs", "Bootstrap"],
      accent: "#4b3fd8",
    },
    {
      id: "ai-genai",
      title: "AI & Gen AI Integration",
      description:
        "Integrating LLMs into production apps using Google Generative AI (Gemini), OpenAI API, LangGraph, and Prompt Engineering. Building intelligent agents and automated curriculum generators.",
      icon: "Cpu",
      span: "col-span-1",
      tags: ["LangChain", "LangGraph", "LangSmith", "RAG", "Gemini", "OpenAI", "Groq"],
      accent: "#e8a317",
    },
    {
      id: "databases",
      title: "Databases & Cloud Architecture",
      description:
        "Designing structured schemas and managing data pipelines using MongoDB, Mongoose, and SQLite. Managing cloud asset storage and media delivery via Cloudinary.",
      icon: "BrainCircuit",
      span: "col-span-1",
      tags: ["PostgreSQL", "MongoDB", "Supabase", "Firebase", "Redis", "Docker"],
      accent: "#0b7559",
    },
    {
      id: "automation",
      title: "Workflow Automation & API Integration",
      description:
        "Orchestrating zero-touch operational pipelines and automating complex multi-step workflows using n8n, Make.com, webhooks, and REST API integrations.",
      icon: "Workflow",
      span: "md:col-span-2",
      tags: ["n8n", "Twilio", "Celery", "Webhooks", "WebSockets"],
      accent: "#4b3fd8",
    },
  ],

  skills: [
    {
      categoryName: "Generative AI",
      skills: [
        { name: "LLMs", level: "Expert" },
        { name: "LangChain", level: "Expert" },
        { name: "LangGraph", level: "Expert" },
        { name: "LangSmith", level: "Advanced" },
        { name: "RAG", level: "Expert" },
        { name: "AI Agents", level: "Expert" },
        { name: "Tool Calling", level: "Advanced" },
        { name: "Prompt Engineering", level: "Advanced" },
        { name: "MCP", level: "Advanced" },
      ],
    },
    {
      categoryName: "LLM APIs",
      skills: [
        { name: "OpenAI", level: "Expert" },
        { name: "Google Gemini", level: "Expert" },
        { name: "Groq", level: "Advanced" },
        { name: "DeepSeek", level: "Proficient" },
      ],
    },
    {
      categoryName: "Languages",
      skills: [
        { name: "Python", level: "Expert" },
        { name: "JavaScript", level: "Expert" },
        { name: "SQL", level: "Advanced" },
        { name: "HTML", level: "Advanced" },
        { name: "CSS", level: "Advanced" },
      ],
    },
    {
      categoryName: "Backend",
      skills: [
        { name: "FastAPI", level: "Expert" },
        { name: "Node.js", level: "Expert" },
        { name: "Express.js", level: "Advanced" },
        { name: "REST APIs", level: "Expert" },
        { name: "WebSockets", level: "Advanced" },
        { name: "Sockets", level: "Advanced" },
        { name: "JWT", level: "Advanced" },
        { name: "OAuth2", level: "Proficient" },
        { name: "Celery", level: "Advanced" },
        { name: "Redis", level: "Advanced" },
      ],
    },
    {
      categoryName: "Databases",
      skills: [
        { name: "PostgreSQL", level: "Expert" },
        { name: "MongoDB", level: "Advanced" },
        { name: "SQLite", level: "Advanced" },
        { name: "Supabase", level: "Advanced" },
        { name: "Firebase", level: "Proficient" },
      ],
    },
    {
      categoryName: "Tools",
      skills: [
        { name: "Docker", level: "Expert" },
        { name: "Git", level: "Advanced" },
        { name: "GitHub", level: "Advanced" },
        { name: "Linux", level: "Proficient" },
        { name: "n8n", level: "Advanced" },
        { name: "Twilio", level: "Proficient" },
        { name: "React.js", level: "Advanced" },
      ],
    },
  ],

  experience: [
    {
      role: "Generative AI Engineer Intern",
      company: "Proswift IT (Remote)",
      period: "Aug 2026 – Present",
      description:
        "Building an AI platform that automates lead follow-ups across SMS, email and WhatsApp.",
      keyAchieved: [
        "Built async REST APIs with FastAPI and PostgreSQL, secured with JWT.",
        "Designed a multi-provider LLM layer (Gemini, OpenAI, Groq) with automatic fallback.",
        "Built AI lead scoring that combines rule-based logic with LLM analysis.",
        "Built agent workflows with LangChain and LangGraph, traced and evaluated with LangSmith.",
        "Added background jobs with Celery and Redis; containerised with Docker.",
      ],
      accent: "#4b3fd8",
    },
    {
      role: "Freelance Full Stack Developer",
      company: "Self-employed",
      period: "May 2026 – Aug 2026",
      description:
        "Built and launched client websites: hillstourism.com, pakkatourism.com and jojoresort.online.",
      keyAchieved: [
        "Developed cable billing software with Razorpay payment integration.",
      ],
      accent: "#e8a317",
    },
    {
      role: "Full Stack Developer Intern",
      company: "IISPPR (International Institute of SDGs & Public Policy Research)",
      period: "Dec 2025 – Feb 2026",
      description:
        "Built a doctor–patient consultation web app with REST APIs, live video and payments.",
      keyAchieved: [
        "Architected end-to-end REST APIs, user authentication, and secure JWT verification.",
        "Developed interactive doctor-patient consultation workflows with live video and Cloudinary asset management.",
      ],
      accent: "#0b7559",
    },
    {
      role: "Software Engineer Intern",
      company: "Bluestock Fintech",
      period: "Aug 2025 – Sep 2025",
      description:
        "Engineered high-performance real-time internal dashboards and scalable backend APIs for live financial trading data systems.",
      keyAchieved: [
        "Built responsive real-time trading dashboards handling live financial market streams in React.js.",
        "Developed and optimized backend REST API endpoints using Node.js and Express.js.",
      ],
      accent: "#e8a317",
    },
    {
      role: "Front-end Development Intern",
      company: "Saiket Systems",
      period: "Jun 2025 – Jul 2025",
      description:
        "Developed and enhanced responsive web interfaces using HTML, CSS and JavaScript, delivering UI work within agile development cycles.",
      keyAchieved: [
        "Troubleshot UI issues and optimized front-end performance.",
        "Worked with the team on scalable front-end solutions, practicing data modeling and keeping components consistent.",
      ],
      accent: "#0b7559",
    },
    {
      role: "Full Stack Development Trainee",
      company: "Svasti Technology Solutions",
      period: "Mar 2024",
      description:
        "Developed front-ends and connected them to a database using frameworks and APIs, in Tiruchirappalli.",
      keyAchieved: [],
      accent: "#4b3fd8",
    },
  ],

  achievements: [
    {
      title: "National Code Debugging Champion (1st Runner-Up)",
      organization: "CBX-2024 National Level Technical Symposium (KRCE)",
      date: "2024",
      description:
        "Secured 1st Runner-Up among hundreds of competitors by solving algorithmic bottlenecks and debugging complex systems under intense time pressure.",
      isTechnical: true,
      badge: "National Silver",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753957616/WhatsApp_Image_2025-07-30_at_12.03.58_53e453c2_fvvoaq.jpg",
    },
    {
      title: "National Paper Presentation (2nd Place)",
      organization: "N.S.N College National Technical Symposium",
      date: "2024",
      description:
        "Awarded Second Place for presenting innovative research and technical architecture on advanced web computing and AI systems.",
      isTechnical: true,
      badge: "Research Excellence",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753958995/WhatsApp_Image_2025-07-30_at_12.03.59_fdba92d1_xupf2b.jpg",
    },
    {
      title: "First Prize in Full Stack Development Contest",
      organization: "M.A.M College of Engineering & Technology (2023)",
      date: "2023",
      description:
        "Won 1st Prize in university-wide full-stack contest by shipping a fully functional web application end-to-end within 24 hours.",
      isTechnical: true,
      badge: "1st Prize Winner",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753962228/IMG-20250730-WA0013_wka2s4.jpg",
    },
    {
      title: "Participated in India's Largest Gen AI Buildathon",
      organization: "National GenAI Buildathon",
      date: "2024",
      description:
        "Engineered innovative AI agent solutions and LLM workflows alongside top developers in India's premier GenAI hackathon.",
      isTechnical: true,
      badge: "GenAI Builder",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753957614/IMG-20250730-WA0014_tlswa3.jpg",
    },
    {
      title: "Strong Man of Tamil Nadu (2nd & 4th Place)",
      organization: "Open State Powerlifting & Fitness Championship",
      date: "2024–2025",
      description:
        "Demonstrated extreme discipline, mental toughness, and consistency by securing state-level podium finishes in Biceps Curl and Pushup championships.",
      isTechnical: false,
      badge: "Athletic Discipline",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753961524/WhatsApp_Image_2025-07-30_at_12.04.00_76338912_cgzllp.jpg",
    },
    {
      title: "Mr. Muscle Mania State Championship (5th Place)",
      organization: "8th Mr. Muscle Mania Tamil Nadu Championship",
      date: "2024",
      description:
        "Ranked 5th statewide, exemplifying the unwavering commitment and structured routine that also powers my engineering career.",
      isTechnical: false,
      badge: "Dedication",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753959087/WhatsApp_Image_2025-07-30_at_12.04.01_afe5fdaa_grtd05.jpg",
    },
  ],

  certifications: [
    {
      title: "Industry Ready Certification in Full-Stack Development",
      issuer: "NxtWave Disruptive Technologies",
      date: "2023–2024",
      // TODO: add this certificate's own image URL
    },
    {
      title: "iTech Hackfest 2023 Participant",
      issuer: "PSG College of Technology & SAP",
      date: "Jul 2023",
      // TODO: add this certificate's own image URL
    },
    {
      title: "HACKSPRINT '25 Participant",
      issuer: "K. Ramakrishnan College of Technology",
      date: "Feb 2025",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753962480/WhatsApp_Image_2025-07-30_at_12.48.25_8e034d9d_hmbztu.jpg",
    },
    {
      title: "Workshop on Web Mania",
      issuer: "Karpagam College of Engineering",
      date: "May 2023",
      image:
        "https://res.cloudinary.com/dnby5o1lt/image/upload/v1753962432/IMG-20250730-WA0007_oivu1q.jpg",
    },
  ],
};

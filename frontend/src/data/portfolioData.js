const BASE = import.meta.env.BASE_URL || '/';

const logo = (file) => `${BASE}logos/${encodeURIComponent(file)}`;

export const PROFILE = {
  id: 1,
  name: 'Omkar Pardeshi',
  handle: 'devil37',
  title: 'AI/ML Engineer | Data Scientist | Backend Architect',
  bio: 'Specializing in building high-performance backend microservices and deploying advanced agentic AI, NLP, and Deep Learning pipelines.',
  about_me: `### Hello World! I'm Omkar Pardeshi (devil37).

I bridge the gap between complex machine learning architectures and scalable production backends. With expertise spanning from **Django** and **Golang** to **PyTorch**, **TensorFlow**, and **Agentic RAG pipelines (CrewAI, n8n)**, I design intelligent, automated systems.

#### Core Philosophy
- **Scalability**: High-throughput microservices using FastAPI and Go.
- **Intelligence**: Context-aware RAGs and multi-agent systems for workflow automation.
- **Analytics**: Turning unstructured data into actionable insights using modern NLP and ML frameworks.`,
  avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300&h=300',
  favicon_url: `${BASE}favicon.ico`,
  site_title: 'devil37 | AI/ML Engineer & Backend Architect',
  seo_keywords: 'Omkar Pardeshi, devil37, AI Engineer, Machine Learning, Deep Learning, Backend Architect, Django, FastAPI, PyTorch, LangChain, CrewAI, RAG, PostgreSQL, Python, Go, Portfolio',
  seo_description: 'Portfolio of devil37 (Omkar Pardeshi) - AI/ML Engineer & Backend Architect specializing in Agentic RAG Systems, High-Performance Microservices, Django, FastAPI, PyTorch, and Distributed Systems.',
  github_url: 'https://github.com/omkar96-18/',
  linkedin_url: 'https://www.linkedin.com/in/omkar-pardeshi-09b7b7348/',
  twitter_url: '',
  leetcode_url: '',
  kaggle_url: '',
  youtube_url: '',
  resume_url: `${BASE}media/Omkar_Amit_Pardeshi_FlowCV_Resume_2026-08-20-1.pdf`,
  email: 'omkarp.0906@gmail.com',
  location: 'Maharashtra, India',
  footer_brand: 'devil37',
  footer_text: 'Built with Precision & Performance.',
};

export const SKILLS = [
  // Languages
  {
    id: 1,
    name: 'Python',
    category: 'languages',
    proficiency: 'Expert',
    percentage: 95,
    icon: 'Terminal',
    logo_url: null,
    color_theme: '#3776AB',
    description: `### Primary Systems & AI Language
Used daily across backend microservices, data pipelines, deep learning training loops, and agentic orchestration.
- **Async & Concurrency:** FastAPI async workers, asyncio queues, and multiprocessing data loaders.
- **ML & Data Ecosystem:** PyTorch, TensorFlow, scikit-learn, Pandas, and NumPy.`,
    order: 10,
  },
  {
    id: 2,
    name: 'Golang',
    category: 'languages',
    proficiency: 'Advanced',
    percentage: 86,
    icon: 'Code',
    logo_url: logo('Go.svg'),
    color_theme: '#00ADD8',
    description: `### High-Concurrency Backend Services
Leveraged for low-latency API gateways, concurrent ingestion workers, and high-throughput stream processors.
- **Concurrency:** Goroutines, channels, and bounded worker pools.
- **Performance:** Sub-15ms service endpoints and memory-safe binary deployments.`,
    order: 20,
  },
  {
    id: 3,
    name: 'SQL',
    category: 'languages',
    proficiency: 'Expert',
    percentage: 92,
    icon: 'Database',
    logo_url: logo('PostgresSQL.svg'),
    color_theme: '#38BDF8',
    description: `### Relational & Vector Query Engineering
Designing normalized schemas, window-function analytics, query plans, and hybrid semantic + relational queries.
- **Optimization:** Composite indexing, CTEs, and HNSW vector similarity search via pgvector.`,
    order: 30,
  },
  {
    id: 4,
    name: 'JavaScript',
    category: 'languages',
    proficiency: 'Advanced',
    percentage: 84,
    icon: 'Cpu',
    logo_url: logo('JavaScript.svg'),
    color_theme: '#F7DF1E',
    description: `### Interactive Web & Tooling
Building responsive frontend interfaces, real-time dashboards, and custom browser/Node automation scripts.`,
    order: 40,
  },

  // Backend
  {
    id: 5,
    name: 'Django / DRF',
    category: 'backend',
    proficiency: 'Expert',
    percentage: 94,
    icon: 'Server',
    logo_url: logo('Django REST.svg'),
    color_theme: '#10B981',
    description: `### Production Web Platforms & APIs
Architecting secure RESTful services, role-based permissions, ORM optimizations, and automated admin control planes.
- **Patterns:** Custom serializers, token/JWT authentication, and background task queues.`,
    order: 10,
  },
  {
    id: 6,
    name: 'FastAPI',
    category: 'backend',
    proficiency: 'Expert',
    percentage: 93,
    icon: 'Zap',
    logo_url: logo('FastAPI.svg'),
    color_theme: '#059669',
    description: `### High-Throughput AI & Async APIs
Serving ML inference endpoints, WebSocket streaming responses, and Pydantic-validated microservice contracts.
- **Strengths:** Native OpenAPI schemas, async I/O, and dependency injection.`,
    order: 20,
  },
  {
    id: 7,
    name: 'Flask',
    category: 'backend',
    proficiency: 'Advanced',
    percentage: 82,
    icon: 'Wind',
    logo_url: null,
    color_theme: '#94A3B8',
    description: `### Lightweight Microservices & Internal Dashboards
Rapidly prototyping evaluation tools, webhook receivers, and lightweight inference wrappers.`,
    order: 30,
  },

  // Frontend
  {
    id: 8,
    name: 'React',
    category: 'frontend',
    proficiency: 'Advanced',
    percentage: 85,
    icon: 'Layers',
    logo_url: logo('React.svg'),
    color_theme: '#61DAFB',
    description: `### Modern Component UIs & Dashboards
Crafting responsive SPAs, interactive agent monitoring panels, and custom canvas/animation experiences.`,
    order: 10,
  },
  {
    id: 9,
    name: 'Next.js',
    category: 'frontend',
    proficiency: 'Intermediate',
    percentage: 75,
    icon: 'Compass',
    logo_url: null,
    color_theme: '#CBD5E1',
    description: `### Full-Stack React Applications
Building server-rendered interfaces, SEO-optimized routes, and edge-ready web applications.`,
    order: 20,
  },
  {
    id: 10,
    name: 'HTML5 & Vanilla CSS',
    category: 'frontend',
    proficiency: 'Expert',
    percentage: 91,
    icon: 'PenTool',
    logo_url: null,
    color_theme: '#E34F26',
    description: `### Semantic Markup & Bespoke Design Systems
Handcrafting fluid CSS Grid/Flexbox layouts, glassmorphic themes, custom properties, and accessible UI states without heavy CSS bloat.`,
    order: 30,
  },

  // AI/ML & Data Science
  {
    id: 11,
    name: 'Data Science & Analytics',
    category: 'ai_ml',
    proficiency: 'Expert',
    percentage: 92,
    icon: 'BarChart',
    logo_url: logo('Pandas.svg'),
    color_theme: '#8B5CF6',
    description: `### Exploratory Analysis & Statistical Modeling
Turning raw multi-source datasets into reliable features, KPIs, and churn/forecasting insights using Pandas and NumPy.`,
    order: 10,
  },
  {
    id: 12,
    name: 'Machine Learning (Scikit-learn)',
    category: 'ai_ml',
    proficiency: 'Expert',
    percentage: 91,
    icon: 'TrendingUp',
    logo_url: logo('scikit-learn.svg'),
    color_theme: '#F7931E',
    description: `### Classical ML & Feature Pipelines
End-to-end supervised/unsupervised modeling, cross-validation, hyperparameter tuning, and reproducible preprocessing pipelines.`,
    order: 20,
  },
  {
    id: 13,
    name: 'TensorFlow / Keras',
    category: 'ai_ml',
    proficiency: 'Advanced',
    percentage: 85,
    icon: 'Grid',
    logo_url: logo('TensorFlow.svg'),
    color_theme: '#FF6F00',
    description: `### Neural Architectures & Production Training
Designing deep neural networks for tabular, sequence, and vision workloads with SavedModel / ONNX export paths.`,
    order: 30,
  },

  // Advanced AI
  {
    id: 14,
    name: 'PyTorch (Deep Learning)',
    category: 'advanced_ai',
    proficiency: 'Expert',
    percentage: 92,
    icon: 'Activity',
    logo_url: logo('PyTorch.svg'),
    color_theme: '#EE4C2C',
    description: `### Custom Transformer & Vision Pipelines
Fine-tuning sentence-transformers, optimizing batched embedding inference, and running quantized edge vision models.`,
    order: 10,
  },
  {
    id: 15,
    name: 'NLP (Natural Language Processing)',
    category: 'advanced_ai',
    proficiency: 'Expert',
    percentage: 90,
    icon: 'MessageSquare',
    logo_url: null,
    color_theme: '#F62440',
    description: `### Semantic Understanding & Text Pipelines
Tokenization, dense retrieval embeddings, entity extraction, and transformer optimization for 40% faster inference.`,
    order: 20,
  },
  {
    id: 16,
    name: 'RAGs & Vector Databases',
    category: 'advanced_ai',
    proficiency: 'Expert',
    percentage: 93,
    icon: 'Database',
    logo_url: null,
    color_theme: '#38BDF8',
    description: `### Sub-100ms Semantic Retrieval Systems
Chunking strategies, pgvector HNSW indexing, hybrid re-ranking, and citation-grounded LLM synthesis.`,
    order: 30,
  },
  {
    id: 17,
    name: 'CrewAI (Agentic Workflows)',
    category: 'advanced_ai',
    proficiency: 'Expert',
    percentage: 91,
    icon: 'Users',
    logo_url: null,
    color_theme: '#F62440',
    description: `### Multi-Agent Task Orchestration
Coordinating specialized autonomous research, coding, and validation agents with shared memory and deterministic tool guardrails.`,
    order: 40,
  },

  // Tools & DevOps
  {
    id: 18,
    name: 'n8n Automation',
    category: 'tools',
    proficiency: 'Expert',
    percentage: 90,
    icon: 'Workflow',
    logo_url: null,
    color_theme: '#EA4B71',
    description: `### Visual Workflow & Webhook Orchestration
Connecting event triggers, Slack/email notifications, databases, and CrewAI agent pipelines with resilient retry handlers.`,
    order: 10,
  },
  {
    id: 19,
    name: 'Clawbot & Web Scraping',
    category: 'tools',
    proficiency: 'Advanced',
    percentage: 84,
    icon: 'Compass',
    logo_url: null,
    color_theme: '#F59E0B',
    description: `### Automated Web Agents & Data Extraction
Building structured web crawlers and headless extraction agents to feed live knowledge bases and RAG indices.`,
    order: 20,
  },
  {
    id: 20,
    name: 'PostgreSQL (Supabase)',
    category: 'tools',
    proficiency: 'Expert',
    percentage: 91,
    icon: 'Database',
    logo_url: logo('PostgresSQL.svg'),
    color_theme: '#336791',
    description: `### Managed Postgres & pgvector Storage
Operating relational data alongside dense vector embeddings, row-level access policies, and connection pooling.`,
    order: 30,
  },
  {
    id: 21,
    name: 'Docker & CI/CD',
    category: 'tools',
    proficiency: 'Advanced',
    percentage: 86,
    icon: 'Layers',
    logo_url: logo('Docker.svg'),
    color_theme: '#2496ED',
    description: `### Containerization & Automated Delivery
Multi-stage Docker builds, GitHub Actions CI/CD workflows, and reproducible microservice environments.`,
    order: 40,
  },
];

export const EXPERIENCES = [
  {
    id: 1,
    role: 'Lead AI & Backend Engineer',
    company: 'Cognitive Systems Inc.',
    location: 'Remote',
    start_date: '2024-06-01',
    end_date: null,
    is_current: true,
    description: `Designed and built multi-agent workflows using CrewAI and n8n to automate operations.
Developed high-performance RAG query engines using FastAPI and PgVector.
Maintained backend core platforms using Django and Go microservices.
Optimized NLP transformer model deployments leading to 40% inference speedups.`,
    description_points: [
      'Designed and built multi-agent workflows using CrewAI and n8n to automate operations.',
      'Developed high-performance RAG query engines using FastAPI and PgVector.',
      'Maintained backend core platforms using Django and Go microservices.',
      'Optimized NLP transformer model deployments leading to 40% inference speedups.',
    ],
    order: 10,
  },
  {
    id: 2,
    role: 'Data Scientist',
    company: 'Insight Analytics Corp',
    location: 'Austin, TX',
    start_date: '2022-03-15',
    end_date: '2024-05-30',
    is_current: false,
    description: `Led a team of data analysts analyzing customer churn using Deep Learning (TensorFlow).
Maintained automated ETL data pipelines in Python and SQL.
Implemented internal Flask and Dash tools for real-time model evaluation.`,
    description_points: [
      'Led a team of data analysts analyzing customer churn using Deep Learning (TensorFlow).',
      'Maintained automated ETL data pipelines in Python and SQL.',
      'Implemented internal Flask and Dash tools for real-time model evaluation.',
    ],
    order: 20,
  },
];

export const PROJECTS = [
  {
    id: 1,
    title: 'Telco Accurate Model',
    slug: 'telco-accurate-model',
    category: 'Machine Learning',
    description: 'End-to-end telecom customer churn analysis and classification notebook on 7,043 records, cleaning `TotalCharges` anomalies and comparing multi-model classifiers plus a soft-voting ensemble.',
    long_description: `### Telco Accurate Model

Kaggle notebook built on the Telco Customer Churn dataset (\`WA_Fn-UseC_-Telco-Customer-Churn.csv\`, 7,043 rows and 21 columns) to explore churn drivers, address class imbalance beyond raw accuracy, and benchmark classical, boosting, neural, and ensemble classifiers.

#### Core Features
- **Data Cleaning & EDA**: Drops \`customerID\`, coerces \`TotalCharges\` to numeric (removing 11 zero-tenure rows to leave 7,032 records), maps \`SeniorCitizen\` to categorical labels, and visualizes completeness and churn/gender breakdowns using Missingno, Matplotlib, Seaborn, and Plotly.
- **Modeling & Ensemble**: Trains and evaluates Logistic Regression, Decision Tree, Random Forest, Extra Trees, AdaBoost, Gradient Boosting, Gaussian NB, KNN, SVC, MLP, XGBoost, and CatBoost, culminating in a soft-voting ensemble.
- **Evaluation**: Uses train-test splitting, \`StandardScaler\`/\`LabelEncoder\` preprocessing, confusion matrices, ROC curves, precision, recall, F1-score, and classification reports.`,
    image_url: 'https://images.unsplash.com/photo-1533664488202-6af66d26c44a?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    demo_url: '',
    tech_stack: 'Python, Pandas, NumPy, Scikit-learn, XGBoost, CatBoost, Plotly, Seaborn, Matplotlib, Missingno',
    tech_stack_list: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'XGBoost', 'CatBoost', 'Plotly', 'Seaborn', 'Matplotlib', 'Missingno'],
    order: 10,
  },
  {
    id: 2,
    title: 'Explorika Landing Site',
    slug: 'explorika-landing-site',
    category: 'Web & 3D Experiences',
    description: 'Gamified city-exploration and heritage discovery platform combining GPS-verified quests, 3D photogrammetric artifacts, and location-aware audio guides.',
    long_description: `### Explorika

Landing and product showcase for Explorika, a real-world discovery network focused on Maharashtra heritage sites (such as Pune forts and temples) with beta registration and mobile companion previews.

#### Core Features
- **Quest & Check-In Flow**: Interactive quest map, proximity-based spark scanning, and photo-verification fallback for low-GPS areas.
- **3D & Storytelling**: 360° WebGL artifact inspection, location-triggered historic podcasts, and comic-mode narratives.
- **Interface**: Multi-section landing site with feature breakdowns, team/app pages, and beta onboarding (exact repo stack unverified from GitHub).`,
    image_url: 'https://explorika.netlify.app/images/cards/cardImage7.png',
    github_url: 'https://github.com/Omkar96-18/explorika_landing_site',
    demo_url: 'https://explorika.netlify.app',
    tech_stack: '',
    tech_stack_list: ["Typescript", "NextJs"],
    order: 20,
  },
  {
    id: 4,
    title: 'DocConnect Healthcare Service Provider',
    slug: 'docconnect-healthcare-service-provider',
    category: 'Full-Stack Web',
    description: 'Unified digital healthcare platform with a 4-role RBAC hierarchy, real-time WebSocket consultations, appointment workflows, and QR-verified digital prescriptions.',
    long_description: `### DocConnect Healthcare Service Provider

Full-stack healthcare ecosystem connecting Patients, Doctors, Assistants, and Admins across specialist discovery, delegated consultation approvals, live messaging, scheduling, and tamper-verifiable digital prescriptions.

#### Core Features
- **Workflows & RBAC**: Role-scoped dashboards for 4 roles, doctor/center search, direct or assistant-screened access approvals, and in-person/virtual appointment tracking
- **Backend & Real-Time**: Django REST Framework + SimpleJWT APIs, Django Channels 4 / Daphne ASGI WebSocket chat, and OpenCV/PyZbar/qrcode prescription validation
- **Interface**: React 19 + Vite 8 frontend with React Router 7, Axios, Lucide React, and Mermaid architecture specifications`,
    image_url: 'https://visidxai.in/art/hdr-website-6f4a56cc.png',
    github_url: 'https://github.com/Omkar96-18/DocConnect_HealthCare_Service_Provider',
    demo_url: '',
    tech_stack: 'React 19, Vite 8, React Router 7, Axios, Lucide React, Django 6.1+, DRF, SimpleJWT, Django Channels 4, Daphne ASGI, OpenCV, PyZbar, qrcode, SQLite, PostgreSQL',
    tech_stack_list: ['React 19', 'Vite 8', 'React Router 7', 'Axios', 'Lucide React', 'Django 6.1+', 'DRF', 'SimpleJWT', 'Django Channels 4', 'Daphne ASGI', 'OpenCV', 'PyZbar', 'qrcode', 'SQLite', 'PostgreSQL'],
    order: 30,
  },
  
];

export const BLOGS = [
  {
    id: 1,
    title: 'Demystifying Agentic Workflows: CrewAI meets n8n',
    slug: 'demystifying-agentic-workflows-crewai-n8n',
    excerpt: 'An in-depth guide on connecting CrewAI agents with n8n visual automation to build highly interactive self-healing pipelines.',
    content: `### Introduction to Agentic Workflows

Modern automation has evolved from simple trigger-action workflows (e.g., 'If this, then that') to **autonomous agents** that can reason, choose tools, and handle errors dynamically.

In this blog post, we look at how to build an enterprise content pipeline that:
1. Receives a topic trigger from a webhook.
2. Uses an **n8n** workflow to coordinate steps.
3. Delegates research and drafting to a multi-agent team via **CrewAI**.
4. Delivers the result to a database and Slack.

\`\`\`python
from crewai import Agent, Task, Crew

# Define a research agent
researcher = Agent(
    role="Research Analyst",
    goal="Gather precise information on tech topics",
    backstory="You are an expert researcher with a keen eye for details.",
    verbose=True
)
\`\`\`

#### Why CrewAI and n8n?
- **CrewAI** is fantastic at code-level agent coordination, memory, and LLM orchestration.
- **n8n** provides the visual structure, native integrations (Slack, Gmail, databases), and error handlers that keep systems reliable.

Stay tuned for part two where we deploy Clawbot web agents to fetch data from gated sites!`,
    cover_image_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=900&h=540',
    tags: 'Agentic AI, CrewAI, n8n, Python',
    tags_list: ['Agentic AI', 'CrewAI', 'n8n', 'Python'],
    is_published: true,
    created_at: '2026-03-18T10:00:00Z',
    updated_at: '2026-03-18T10:00:00Z',
  },
  {
    id: 2,
    title: 'FastAPI vs Golang: Selecting the backend for high-throughput AI APIs',
    slug: 'fastapi-vs-go-high-throughput-ai',
    excerpt: 'Analyzing latency, developer speed, and async performance for serving deep learning inference models in production.',
    content: `### The Dilemma: Python (FastAPI) or Go?

When deploying Machine Learning models, we face a common architectural fork:
- Should we write the API in **Python** (FastAPI) because our ML code (PyTorch, TensorFlow) is in Python?
- Should we write it in **Golang** because of its concurrency model, memory safety, and raw speed?

#### Performance Comparison
Below is a typical response-time distribution under a load of 10,000 concurrent requests:

| Framework | Average Latency | Concurrency Handling | ML Library Integration |
|-----------|-----------------|----------------------|-----------------------|
| FastAPI   | 142ms           | Excellent (asyncio)  | Native / Direct       |
| Go        | 12ms            | Outstanding (goroutine)| CGo / ONNX Runtime   |

#### Recommended Architecture
For maximum efficiency, we recommend a **hybrid approach**:
1. Use **Go** for the public gateway, authentication, rate limiting, and database connections.
2. Deploy the **PyTorch** models inside a microservice in **FastAPI** (or Triton Inference Server).
3. Connect them via **gRPC** or raw TCP sockets.`,
    cover_image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=900&h=540',
    tags: 'FastAPI, Golang, PyTorch, System Design',
    tags_list: ['FastAPI', 'Golang', 'PyTorch', 'System Design'],
    is_published: true,
    created_at: '2026-02-26T10:00:00Z',
    updated_at: '2026-02-26T10:00:00Z',
  },
  {
    id: 3,
    title: 'Scaling Natural Language Processing: Transformers, Vector DBs, and Agentic RAG',
    slug: 'scaling-nlp-transformers-vector-dbs-agentic-rag',
    excerpt: 'Exploring modern NLP pipelines: from fine-tuning transformer models with PyTorch to indexing vector embeddings for context-aware RAG agents.',
    content: `### The NLP Evolution: Transformers & Semantic Search

Today, Natural Language Processing goes far beyond regex patterns and TF-IDF vectors. With the rise of attention-based architectures, developers can build systems that understand contextual semantics.

In this deep-dive, we look at how to construct a context-aware search engine using:
1. **Embedding Models**: Running local sentence-transformers (PyTorch) to generate 768-dimensional document vectors.
2. **Indexing (Vector Databases)**: Storing and indexing vectors in **PostgreSQL** using \`pgvector\` with HNSW indices.
3. **Retrieval-Augmented Generation (RAG)**: Querying the database to fetch relevant documents and feeding them to an LLM for structured answers.

#### Ingestion Code Sample

Here is a typical workflow using PyTorch to calculate text embeddings:

\`\`\`python
import torch
from transformers import AutoTokenizer, AutoModel

tokenizer = AutoTokenizer.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")
model = AutoModel.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")

def get_embedding(text):
    inputs = tokenizer(text, padding=True, truncation=True, return_tensors="pt")
    with torch.no_grad():
        outputs = model(**inputs)
    # Mean pooling to get 1D vector
    return outputs.last_hidden_state.mean(dim=1).squeeze().numpy()
\`\`\`

#### Structuring the Retrieval Step
To avoid LLM hallucinations, we inject exact matches retrieved from PgVector. By calculating the cosine distance between the user's question embedding and your cached document blocks, you retrieve highly relevant paragraphs.`,
    cover_image_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=900&h=540',
    tags: 'NLP, PyTorch, RAG, Python',
    tags_list: ['NLP', 'PyTorch', 'RAG', 'Python'],
    is_published: true,
    created_at: '2026-01-19T10:00:00Z',
    updated_at: '2026-01-19T10:00:00Z',
  },
  {
    id: 4,
    title: 'Orchestrating Real-Time Computer Vision Pipelines: YOLOv8 on Edge Devices',
    slug: 'orchestrating-cv-pipelines-yolov8-edge',
    excerpt: 'Comparing edge inference runtimes like ONNX and TensorRT and building multi-threaded frame processing queues in Python.',
    content: `### Computer Vision at the Edge

Orchestrating high-frame-rate (FPS) deep learning object detection models in production presents unique challenges:
- How do we handle raw RTSP camera streams without dropping frames?
- How do we optimize network weight sizes to run on low-power devices?

#### Edge Runtime Optimization
Before deploying a **YOLOv8** model, compile the weights into an optimized runtime:

| Weight Format | Device Target | Latency (ms) | Notes |
|---------------|---------------|--------------|-------|
| PyTorch (.pt) | CPU / GPU     | 45ms         | Heavy memory usage |
| ONNX Runtime  | CPU / Intel   | 18ms         | Highly portable |
| TensorRT      | NVIDIA Jetson | 3ms          | Maximum optimization |

#### Frame Processing Queue Architecture
Never run camera frame decoding and model inference in a single execution thread! If your model takes 30ms to infer, you will block the frame decoder, causing lag in the video stream.

We recommend a **multi-threaded architecture**:
1. **Thread A (Decoder)**: Continuously reads frames from camera and puts them into a thread-safe Queue (dropping old frames if queue exceeds length).
2. **Thread B (Inference)**: Pulls frames from the Queue, runs ONNX inference, and returns coordinates.
3. **Thread C (Writer)**: Overlays labels and streams out the output.`,
    cover_image_url: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&q=80&w=900&h=540',
    tags: 'Computer Vision, TensorFlow, ONNX, Edge AI',
    tags_list: ['Computer Vision', 'TensorFlow', 'ONNX', 'Edge AI'],
    is_published: true,
    created_at: '2025-12-10T10:00:00Z',
    updated_at: '2025-12-10T10:00:00Z',
  },
];

export const TERMINAL_COMMANDS = [
  {
    id: 1,
    command: 'neofetch',
    response:
      'devil37@portfolio\n' +
      '────────────────────\n' +
      'Owner:   Omkar Pardeshi\n' +
      'OS:      Debian GNU/Linux 12\n' +
      'Kernel:  6.1.0-21-amd64\n' +
      'Shell:   bash 5.2.15\n' +
      'Stack:   Django, DRF, FastAPI, Go, PyTorch\n' +
      'Focus:   AI Agent Workflows & Scalable Backends',
    description: 'System architecture overview and neofetch banner',
    order: 1,
  },
];

export const SOCIAL_LINKS = [
  {
    id: 1,
    platform: 'github',
    label: 'GitHub',
    url: 'https://github.com/omkar96-18/',
    icon: 'github',
    order: 1,
    is_active: true,
  },
  {
    id: 2,
    platform: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/omkar-pardeshi-09b7b7348/',
    icon: 'linkedin',
    order: 2,
    is_active: true,
  },
  {
    id: 3,
    platform: 'mail',
    label: 'Email',
    url: 'mailto:omkarp.0906@gmail.com',
    icon: 'mail',
    order: 3,
    is_active: true,
  },
];

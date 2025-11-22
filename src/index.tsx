import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files from public directory
app.use('/static/*', serveStatic({ root: './public' }))

// ==================== API ROUTES ====================

// Newsletter subscription
app.post('/api/subscribe', async (c) => {
  const { DB } = c.env;
  const { email, role } = await c.req.json();

  try {
    await DB.prepare(`
      INSERT INTO subscribers (email, role) VALUES (?, ?)
    `).bind(email, role).run();

    return c.json({ success: true, message: 'Subscribed successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Email already subscribed or error occurred' }, 400);
  }
});

// Contact form
app.post('/api/contact', async (c) => {
  const { DB } = c.env;
  const { name, email, message, trend_interest } = await c.req.json();

  try {
    await DB.prepare(`
      INSERT INTO contacts (name, email, message, trend_interest) VALUES (?, ?, ?, ?)
    `).bind(name, email, message, trend_interest).run();

    return c.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Failed to send message' }, 500);
  }
});

// Community predictions
app.post('/api/predictions', async (c) => {
  const { DB } = c.env;
  const { title, content, trend_tag, author_name, author_email } = await c.req.json();

  try {
    await DB.prepare(`
      INSERT INTO predictions (title, content, trend_tag, author_name, author_email) 
      VALUES (?, ?, ?, ?, ?)
    `).bind(title, content, trend_tag, author_name, author_email).run();

    return c.json({ success: true, message: 'Prediction submitted for review' });
  } catch (error) {
    return c.json({ success: false, message: 'Failed to submit prediction' }, 500);
  }
});

// Get approved predictions
app.get('/api/predictions', async (c) => {
  const { DB } = c.env;

  try {
    const result = await DB.prepare(`
      SELECT * FROM predictions WHERE approved = 1 ORDER BY created_at DESC LIMIT 20
    `).all();

    return c.json({ predictions: result.results });
  } catch (error) {
    return c.json({ predictions: [] });
  }
});

// Get news feed
app.get('/api/news-feed', async (c) => {
  const { DB } = c.env;

  try {
    const result = await DB.prepare(`
      SELECT * FROM news_feed ORDER BY published_at DESC LIMIT 10
    `).all();

    return c.json({ news: result.results });
  } catch (error) {
    return c.json({ news: [] });
  }
});

// Get blog posts
app.get('/api/posts', async (c) => {
  const { DB } = c.env;
  const category = c.req.query('category');

  try {
    let query = 'SELECT * FROM posts ORDER BY published_at DESC';
    if (category) {
      query = `SELECT * FROM posts WHERE category = '${category}' ORDER BY published_at DESC`;
    }

    const result = await DB.prepare(query).all();
    return c.json({ posts: result.results });
  } catch (error) {
    return c.json({ posts: [] });
  }
});

// Get events
app.get('/api/events', async (c) => {
  const { DB } = c.env;

  try {
    const result = await DB.prepare(`
      SELECT * FROM events WHERE event_date >= datetime('now') ORDER BY event_date ASC
    `).all();

    return c.json({ events: result.results });
  } catch (error) {
    return c.json({ events: [] });
  }
});

// Horizon Scanner (AI-powered trend predictor)
app.post('/api/horizon-scanner', async (c) => {
  const { query } = await c.req.json();

  // Simulated AI analysis - In production, integrate with OpenAI/Anthropic API
  const insights = `Based on current 2026 AI trends, your query about "${query}" intersects with:

🤖 **Agentic AI**: Autonomous systems will likely handle complex workflows related to this domain, reducing manual intervention by 80%.

🎨 **Multimodal Generation**: Expect seamless integration of text, image, and video outputs for "${query}" use cases.

⚡ **Infrastructure Scaling**: Edge computing will enable real-time processing, with latency under 50ms for most operations.

🔒 **Ethical Considerations**: Implement reputation layers and governance frameworks to ensure responsible deployment.

**Recommended Actions**:
1. Start experimenting with agent frameworks (LangGraph, AutoGPT)
2. Integrate multimodal APIs for richer user experiences
3. Plan for federated learning if data privacy is critical
4. Establish ethical audit processes before production deployment

**Market Readiness**: Q2-Q3 2026 for enterprise adoption.`;

  return c.json({ insights });
});

// ==================== PAGE ROUTES ====================

// Homepage
app.get('/', (c) => {
  return c.html(renderHomepage());
});

// Trends Hub
app.get('/trends', (c) => {
  return c.html(renderTrendsHub());
});

// Individual trend pages
app.get('/trends/agentic-ai', (c) => {
  return c.html(renderTrendPage('agentic-ai'));
});

app.get('/trends/multimodal', (c) => {
  return c.html(renderTrendPage('multimodal'));
});

app.get('/trends/reasoning-hybrids', (c) => {
  return c.html(renderTrendPage('reasoning-hybrids'));
});

app.get('/trends/infrastructure', (c) => {
  return c.html(renderTrendPage('infrastructure'));
});

app.get('/trends/hyper-automation', (c) => {
  return c.html(renderTrendPage('hyper-automation'));
});

app.get('/trends/ethical-ecosystems', (c) => {
  return c.html(renderTrendPage('ethical-ecosystems'));
});

// Resources Vault
app.get('/resources', (c) => {
  return c.html(renderResources());
});

// Community Nexus
app.get('/community', (c) => {
  return c.html(renderCommunity());
});

// Blog
app.get('/blog', (c) => {
  return c.html(renderBlog());
});

// About
app.get('/about', (c) => {
  return c.html(renderAbout());
});

// Contact
app.get('/contact', (c) => {
  return c.html(renderContact());
});

// ==================== RENDER FUNCTIONS ====================

function renderLayout(content: string, pageTitle: string = 'AI Horizon 2026') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageTitle} – Your Roadmap to the Autonomous AI Future</title>
    <meta name="description" content="Demystifying emerging AI tool trends for 2026. From generative AI to agentic, autonomous ecosystems. Expert insights, practical guides, and community foresight.">
    <meta name="keywords" content="AI trends 2026, agentic AI, multimodal AI, autonomous agents, AI tools, machine learning, artificial intelligence">
    
    <!-- Open Graph -->
    <meta property="og:title" content="${pageTitle} – AI Horizon 2026">
    <meta property="og:description" content="Your Roadmap to the Autonomous AI Future">
    <meta property="og:type" content="website">
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Orbitron:wght@600;700;900&display=swap" rel="stylesheet">
    
    <!-- Icons -->
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        darkMode: 'class',
        theme: {
          extend: {
            colors: {
              primary: '#00BFFF',
              secondary: '#7C3AED',
              gold: '#FFD700'
            },
            fontFamily: {
              sans: ['Inter', 'sans-serif'],
              display: ['Orbitron', 'sans-serif']
            }
          }
        }
      }
    </script>
    
    <!-- Custom Styles -->
    <link href="/static/styles.css" rel="stylesheet">
</head>
<body>
    <!-- Neural Background -->
    <div id="neural-bg" class="neural-bg"></div>
    
    <!-- Sticky Header -->
    <header class="sticky-header">
        <div class="container">
            <nav class="flex items-center justify-between py-4">
                <a href="/" class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                        <i class="fas fa-chart-line text-white"></i>
                    </div>
                    <span class="text-xl font-display font-bold gradient-text">AI Horizon 2026</span>
                </a>
                
                <div class="hidden md:flex items-center gap-6">
                    <a href="/trends" class="hover:text-primary transition">Trends</a>
                    <a href="/resources" class="hover:text-primary transition">Resources</a>
                    <a href="/community" class="hover:text-primary transition">Community</a>
                    <a href="/blog" class="hover:text-primary transition">Blog</a>
                    <a href="/about" class="hover:text-primary transition">About</a>
                    <a href="/contact" class="btn btn-gold">Join Community</a>
                </div>
                
                <button class="md:hidden text-2xl" id="mobile-menu-btn" aria-label="Open menu">
                    <i class="fas fa-bars"></i>
                </button>
            </nav>
        </div>
    </header>
    
    <!-- Mobile Menu -->
    <div id="mobile-menu" class="modal">
        <div class="modal-content">
            <button class="close-modal" aria-label="Close menu">&times;</button>
            <nav class="flex flex-col gap-4 mt-8">
                <a href="/trends" class="text-lg hover:text-primary transition">Trends</a>
                <a href="/resources" class="text-lg hover:text-primary transition">Resources</a>
                <a href="/community" class="text-lg hover:text-primary transition">Community</a>
                <a href="/blog" class="text-lg hover:text-primary transition">Blog</a>
                <a href="/about" class="text-lg hover:text-primary transition">About</a>
                <a href="/contact" class="text-lg hover:text-primary transition">Contact</a>
                <a href="#newsletter" class="btn btn-gold mt-4">Join Community</a>
            </nav>
        </div>
    </div>
    
    <!-- Main Content -->
    <main class="relative z-10">
        ${content}
    </main>
    
    <!-- Footer -->
    <footer class="relative z-10 border-t border-primary/20 mt-20">
        <div class="container py-12">
            <div class="grid md:grid-cols-4 gap-8">
                <div>
                    <h3 class="font-display font-bold text-xl mb-4 gradient-text">AI Horizon 2026</h3>
                    <p class="text-sm text-gray-400">Your roadmap to the autonomous AI future.</p>
                </div>
                <div>
                    <h4 class="font-semibold mb-3">Trends</h4>
                    <ul class="space-y-2 text-sm text-gray-400">
                        <li><a href="/trends/agentic-ai" class="hover:text-primary transition">Agentic AI</a></li>
                        <li><a href="/trends/multimodal" class="hover:text-primary transition">Multimodal Generation</a></li>
                        <li><a href="/trends/reasoning-hybrids" class="hover:text-primary transition">Reasoning Hybrids</a></li>
                        <li><a href="/trends/infrastructure" class="hover:text-primary transition">Infrastructure Scaling</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="font-semibold mb-3">Resources</h4>
                    <ul class="space-y-2 text-sm text-gray-400">
                        <li><a href="/resources" class="hover:text-primary transition">Trend Reports</a></li>
                        <li><a href="/resources" class="hover:text-primary transition">Toolkits</a></li>
                        <li><a href="/resources" class="hover:text-primary transition">Webinars</a></li>
                        <li><a href="/blog" class="hover:text-primary transition">Blog</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="font-semibold mb-3">Connect</h4>
                    <div class="flex gap-4 mb-4">
                        <a href="#" class="text-2xl hover:text-primary transition" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                        <a href="#" class="text-2xl hover:text-primary transition" aria-label="LinkedIn"><i class="fab fa-linkedin"></i></a>
                        <a href="#" class="text-2xl hover:text-primary transition" aria-label="GitHub"><i class="fab fa-github"></i></a>
                    </div>
                    <ul class="space-y-2 text-sm text-gray-400">
                        <li><a href="/about" class="hover:text-primary transition">About Us</a></li>
                        <li><a href="/contact" class="hover:text-primary transition">Contact</a></li>
                        <li><a href="#" class="hover:text-primary transition">Privacy Policy</a></li>
                    </ul>
                </div>
            </div>
            <div class="border-t border-primary/20 mt-8 pt-8 text-center text-sm text-gray-400">
                <p>&copy; 2026 AI Horizon. Built for the autonomous future. All rights reserved.</p>
            </div>
        </div>
    </footer>
    
    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="/static/app.js"></script>
    
    <script>
      // Mobile menu toggle
      document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.add('active');
      });
    </script>
</body>
</html>`;
}

function renderHomepage() {
  return renderLayout(`
    <!-- Hero Section -->
    <section class="hero-section">
        <div class="hero-overlay"></div>
        <div class="container text-center z-10 relative px-4">
            <h1 class="font-display text-5xl md:text-7xl font-bold mb-6 fade-in">
                AI Horizon <span class="gradient-text">2026</span>
            </h1>
            <p class="text-xl md:text-2xl mb-4 text-gray-300 fade-in" style="animation-delay: 0.2s;">
                Navigate the <span class="text-primary font-semibold">Agentic Revolution</span>
            </p>
            <p class="text-lg mb-8 text-gray-400 max-w-3xl mx-auto fade-in" style="animation-delay: 0.4s;">
                From autonomous agents to ethical ecosystems – your guide to tomorrow's AI tools
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center fade-in" style="animation-delay: 0.6s;">
                <a href="#ecosystem-map" class="btn btn-primary">
                    <i class="fas fa-compass mr-2"></i>Explore Trends
                </a>
                <button class="btn btn-secondary" data-modal="quiz-modal">
                    <i class="fas fa-brain mr-2"></i>Take the Trend IQ Quiz
                </button>
            </div>
        </div>
    </section>

    <!-- Interactive Ecosystem Map -->
    <section id="ecosystem-map" class="py-20 bg-gradient-to-b from-transparent to-black/30">
        <div class="container">
            <h2 class="font-display text-4xl font-bold text-center mb-4 gradient-text">
                The 2026 AI Ecosystem
            </h2>
            <p class="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
                Click each trend node to explore how autonomous AI is reshaping every industry
            </p>

            <div class="grid md:grid-cols-3 gap-6">
                ${renderTrendCard('agentic-ai', 'Agentic AI', 'fa-robot', 'Autonomous teammates that plan & execute', 85)}
                ${renderTrendCard('multimodal', 'Multimodal Generation', 'fa-wand-magic-sparkles', 'Seamless text-to-video in one flow', 78)}
                ${renderTrendCard('reasoning-hybrids', 'Reasoning Hybrids', 'fa-brain', 'Transparent neuro-symbolic logic', 72)}
                ${renderTrendCard('infrastructure', 'Infrastructure Scaling', 'fa-server', 'Edge AI & GPU realities', 80)}
                ${renderTrendCard('hyper-automation', 'Hyper-Automation', 'fa-gears', 'End-to-end workflow orchestration', 75)}
                ${renderTrendCard('ethical-ecosystems', 'Ethical Ecosystems', 'fa-shield-halved', 'Trust & governance layers', 68)}
            </div>
        </div>
    </section>

    <!-- Trend Pulse Feed -->
    <section class="py-20">
        <div class="container">
            <h2 class="font-display text-3xl font-bold mb-8 text-center gradient-text">
                <i class="fas fa-wave-square mr-2"></i>Trend Pulse Feed
            </h2>
            <div class="marquee mb-4">
                <div class="marquee-content flex gap-6" id="news-feed">
                    <!-- News items loaded via JavaScript -->
                    <div class="card inline-block min-w-[300px]">
                        <div class="text-xs text-primary mb-2">TechCrunch • 2 hours ago</div>
                        <h4 class="font-semibold mb-2">OpenAI Releases Agent Framework Update</h4>
                        <p class="text-sm text-gray-400">New capabilities for multi-step reasoning...</p>
                    </div>
                    <div class="card inline-block min-w-[300px]">
                        <div class="text-xs text-primary mb-2">The Verge • 5 hours ago</div>
                        <h4 class="font-semibold mb-2">Midjourney v7 Achieves Photorealistic Quality</h4>
                        <p class="text-sm text-gray-400">Latest version shows dramatic improvements...</p>
                    </div>
                    <div class="card inline-block min-w-[300px]">
                        <div class="text-xs text-primary mb-2">Reuters • 1 day ago</div>
                        <h4 class="font-semibold mb-2">EU Proposes New AI Governance Standards</h4>
                        <p class="text-sm text-gray-400">Framework focuses on transparency...</p>
                    </div>
                    <!-- Duplicate for seamless loop -->
                    <div class="card inline-block min-w-[300px]">
                        <div class="text-xs text-primary mb-2">TechCrunch • 2 hours ago</div>
                        <h4 class="font-semibold mb-2">OpenAI Releases Agent Framework Update</h4>
                        <p class="text-sm text-gray-400">New capabilities for multi-step reasoning...</p>
                    </div>
                    <div class="card inline-block min-w-[300px]">
                        <div class="text-xs text-primary mb-2">The Verge • 5 hours ago</div>
                        <h4 class="font-semibold mb-2">Midjourney v7 Achieves Photorealistic Quality</h4>
                        <p class="text-sm text-gray-400">Latest version shows dramatic improvements...</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Horizon Scanner -->
    <section class="py-20 bg-gradient-to-b from-black/30 to-transparent">
        <div class="container max-w-4xl">
            <div class="card text-center">
                <h2 class="font-display text-3xl font-bold mb-4 gradient-text">
                    <i class="fas fa-telescope mr-2"></i>Horizon Scanner
                </h2>
                <p class="text-gray-400 mb-6">
                    Ask about any 2026 trend and get AI-powered insights on readiness, opportunities, and risks
                </p>
                <form id="horizon-scanner-form" class="flex flex-col sm:flex-row gap-4">
                    <input 
                        type="text" 
                        id="scanner-query"
                        placeholder="e.g., 'AI in healthcare 2026' or 'enterprise agent adoption'"
                        class="flex-1"
                        required
                        aria-label="Search query"
                    />
                    <button type="submit" class="btn btn-primary whitespace-nowrap">
                        <i class="fas fa-search mr-2"></i>Scan Horizon
                    </button>
                </form>
                <div id="scanner-results" class="mt-6"></div>
            </div>
        </div>
    </section>

    <!-- Newsletter CTA -->
    <section id="newsletter" class="py-20">
        <div class="container max-w-2xl">
            <div class="card text-center gradient-border">
                <h2 class="font-display text-3xl font-bold mb-4">
                    Get Weekly <span class="gradient-text">Foresight</span>
                </h2>
                <p class="text-gray-400 mb-6">
                    Join 10,000+ innovators receiving curated AI insights every Monday
                </p>
                <form id="newsletter-form" class="flex flex-col sm:flex-row gap-4">
                    <input 
                        type="email" 
                        name="email"
                        placeholder="you@company.com"
                        required
                        class="flex-1"
                        aria-label="Email address"
                    />
                    <select name="role" class="sm:w-48" required aria-label="Your role">
                        <option value="">Your role</option>
                        <option value="developer">Developer</option>
                        <option value="executive">Executive</option>
                        <option value="creative">Creative/Marketer</option>
                        <option value="researcher">Researcher</option>
                    </select>
                    <button type="submit" class="btn btn-gold whitespace-nowrap">
                        Subscribe <i class="fas fa-arrow-right ml-2"></i>
                    </button>
                </form>
                <p class="text-xs text-gray-500 mt-4">
                    <i class="fas fa-lock mr-1"></i> Privacy-first. Unsubscribe anytime.
                </p>
            </div>
        </div>
    </section>

    <!-- Quiz Modal -->
    <div id="quiz-modal" class="modal">
        <div class="modal-content">
            <button class="close-modal" aria-label="Close quiz">&times;</button>
            <h2 class="font-display text-2xl font-bold mb-4 gradient-text">Trend IQ Quiz</h2>
            <p class="text-gray-400 mb-6">Answer 3 quick questions to discover your personalized 2026 trend priority</p>
            
            <form id="quiz-form">
                <div class="mb-6">
                    <label class="block mb-2 font-semibold">What's your primary role?</label>
                    <select name="role" class="w-full" required>
                        <option value="">Select your role</option>
                        <option value="developer">Software Developer/Engineer</option>
                        <option value="executive">Business Executive/Leader</option>
                        <option value="creative">Creative/Marketing Professional</option>
                        <option value="researcher">Researcher/Academic</option>
                    </select>
                </div>

                <div class="mb-6">
                    <label class="block mb-2 font-semibold">Which challenges interest you most? (Select all)</label>
                    <div class="space-y-2">
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="interests" value="automation" class="w-4 h-4">
                            <span>Automating repetitive workflows</span>
                        </label>
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="interests" value="creativity" class="w-4 h-4">
                            <span>Enhancing creative output</span>
                        </label>
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="interests" value="ethics" class="w-4 h-4">
                            <span>Ensuring ethical AI deployment</span>
                        </label>
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="interests" value="scale" class="w-4 h-4">
                            <span>Scaling infrastructure</span>
                        </label>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary w-full">
                    Get My Trend Recommendation
                </button>
            </form>

            <div id="quiz-results" class="mt-6"></div>
        </div>
    </div>
  `, 'Home');
}

function renderTrendCard(id: string, title: string, icon: string, description: string, progress: number) {
  return `
    <div class="card glow-on-hover trend-node cursor-pointer" data-trend="${id}" data-trend-card="${id}">
        <div class="text-4xl mb-4 text-primary">
            <i class="fas ${icon}"></i>
        </div>
        <h3 class="font-display text-xl font-bold mb-2">${title}</h3>
        <p class="text-sm text-gray-400 mb-4">${description}</p>
        <div class="mb-2">
            <div class="flex justify-between text-xs mb-1">
                <span>Adoption Readiness</span>
                <span class="text-primary font-semibold">${progress}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" data-progress="${progress}" style="width: 0%;"></div>
            </div>
        </div>
        <a href="/trends/${id}" class="btn btn-secondary w-full mt-4">
            Explore <i class="fas fa-arrow-right ml-2"></i>
        </a>
    </div>
  `;
}

function renderTrendsHub() {
  return renderLayout(`
    <section class="py-20">
        <div class="container">
            <h1 class="font-display text-5xl font-bold text-center mb-6 gradient-text">
                2026 AI Trends Hub
            </h1>
            <p class="text-center text-gray-400 mb-12 max-w-3xl mx-auto text-lg">
                Six transformative pillars reshaping how we build, deploy, and govern artificial intelligence
            </p>

            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${renderTrendCard('agentic-ai', 'Agentic AI', 'fa-robot', 'Autonomous teammates that plan & execute complex workflows', 85)}
                ${renderTrendCard('multimodal', 'Multimodal Generation', 'fa-wand-magic-sparkles', 'Unified text-image-video-audio creation', 78)}
                ${renderTrendCard('reasoning-hybrids', 'Reasoning Hybrids', 'fa-brain', 'Neuro-symbolic systems with transparent logic', 72)}
                ${renderTrendCard('infrastructure', 'Infrastructure Scaling', 'fa-server', 'Edge AI, federated learning, GPU optimization', 80)}
                ${renderTrendCard('hyper-automation', 'Hyper-Automation', 'fa-gears', 'End-to-end AI workflow orchestration', 75)}
                ${renderTrendCard('ethical-ecosystems', 'Ethical Ecosystems', 'fa-shield-halved', 'Reputation layers and governance frameworks', 68)}
            </div>
        </div>
    </section>
  `, 'Trends Hub');
}

function renderTrendPage(trendId: string) {
  const trends: Record<string, any> = {
    'agentic-ai': {
      title: 'Agentic AI',
      subtitle: 'Autonomous Teammates: Agents That Plan & Execute',
      icon: 'fa-robot',
      summary: `By mid-2026, autonomous agents will handle 80% of routine development tasks, customer service interactions, and data analysis workflows. These aren't just chatbots—they're goal-oriented systems that decompose complex objectives, select appropriate tools, and adapt strategies based on real-time feedback.`,
      sections: [
        {
          title: 'Key Capabilities',
          content: `<ul class="space-y-2">
            <li><i class="fas fa-check text-primary mr-2"></i><strong>Multi-step Reasoning:</strong> Break down "deploy microservice" into 15 sub-tasks</li>
            <li><i class="fas fa-check text-primary mr-2"></i><strong>Tool Orchestration:</strong> Seamlessly chain APIs, databases, code repos</li>
            <li><i class="fas fa-check text-primary mr-2"></i><strong>Error Recovery:</strong> Automatically debug and retry failed operations</li>
            <li><i class="fas fa-check text-primary mr-2"></i><strong>Human-in-the-Loop:</strong> Request clarification when confidence drops below 70%</li>
          </ul>`
        },
        {
          title: 'Leading Tools & Frameworks',
          content: `<div class="grid md:grid-cols-2 gap-4">
            <div class="card">
              <h4 class="font-bold mb-2 text-primary">LangGraph</h4>
              <p class="text-sm text-gray-400 mb-2">Build stateful agent workflows with cyclical execution graphs</p>
              <a href="#" class="text-xs text-primary hover:underline">Explore LangGraph →</a>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-primary">AutoGPT</h4>
              <p class="text-sm text-gray-400 mb-2">Self-prompting agents for autonomous goal achievement</p>
              <a href="#" class="text-xs text-primary hover:underline">Try AutoGPT →</a>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-primary">OpenAI Assistants API</h4>
              <p class="text-sm text-gray-400 mb-2">Enterprise-grade agents with persistent threads and tool calling</p>
              <a href="#" class="text-xs text-primary hover:underline">Read Docs →</a>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-primary">Anthropic Claude Tools</h4>
              <p class="text-sm text-gray-400 mb-2">Constitutional AI agents with built-in safety guardrails</p>
              <a href="#" class="text-xs text-primary hover:underline">Learn More →</a>
            </div>
          </div>`
        },
        {
          title: 'Real-World Use Cases',
          content: `<div class="space-y-4">
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-code text-primary mr-2"></i>DevOps Agent</h4>
              <p class="text-sm text-gray-400">Monitors CI/CD pipelines, auto-fixes build failures, submits PRs for dependency updates. Reduces incident response time by 75%.</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-headset text-primary mr-2"></i>Customer Support Agent</h4>
              <p class="text-sm text-gray-400">Resolves 60% of tier-1 tickets autonomously by querying knowledge bases, checking order status, and processing refunds.</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-chart-line text-primary mr-2"></i>Data Analysis Agent</h4>
              <p class="text-sm text-gray-400">Takes business questions like "Why did Q4 revenue drop?", queries data warehouses, generates SQL, and produces executive reports.</p>
            </div>
          </div>`
        }
      ],
      challenges: [
        'Trust & Verification: How do you audit agent decisions in regulated industries?',
        'Cost Management: Agents can rack up API calls quickly—$500/day for complex workflows',
        'Context Window Limits: Most models cap at 128k tokens, limiting long-running tasks',
        'Hallucination Risks: Agents confidently execute incorrect plans without human oversight'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Start with <strong>narrow-scope agents</strong> (e.g., "summarize daily Slack messages")</li>
          <li>Use <strong>LangSmith</strong> for observability and trace debugging</li>
          <li>Implement <strong>approval gates</strong> for high-stakes actions (database writes, payments)</li>
          <li>Join the <a href="/community" class="text-primary hover:underline">Agentic AI Developer Forum</a> for peer support</li>
        </ol>
      `
    },
    'multimodal': {
      title: 'Multimodal Generation',
      subtitle: 'Seamless Media: Text-to-Video in One Flow',
      icon: 'fa-wand-magic-sparkles',
      summary: `The days of separate tools for text, images, and video are ending. By Q3 2026, unified multimodal models will let you type "energetic product launch video with retro vibes" and get a 60-second clip with synchronized audio, captions, and brand-consistent visuals—no editing required.`,
      sections: [
        {
          title: 'Technical Breakthroughs',
          content: `<ul class="space-y-2">
            <li><i class="fas fa-sparkles text-secondary mr-2"></i><strong>Diffusion Transformers:</strong> Single architecture handles text, image, video, audio embeddings</li>
            <li><i class="fas fa-sparkles text-secondary mr-2"></i><strong>Temporal Consistency:</strong> 10+ second videos with coherent motion (no more flickering)</li>
            <li><i class="fas fa-sparkles text-secondary mr-2"></i><strong>Style Transfer:</strong> Maintain brand identity across all generated assets</li>
            <li><i class="fas fa-sparkles text-secondary mr-2"></i><strong>Zero-Shot Audio:</strong> Generate soundtracks that match video mood automatically</li>
          </ul>`
        },
        {
          title: 'Leading Platforms',
          content: `<div class="grid md:grid-cols-3 gap-4">
            <div class="card">
              <h4 class="font-bold mb-2 text-secondary">Midjourney v7</h4>
              <p class="text-xs text-gray-400">Photorealistic images + video previews</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-secondary">Google Veo</h4>
              <p class="text-xs text-gray-400">1080p text-to-video in 90 seconds</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-secondary">Runway Gen-3</h4>
              <p class="text-xs text-gray-400">Professional video editing with AI</p>
            </div>
          </div>`
        }
      ],
      challenges: [
        'Copyright Concerns: Training data includes copyrighted content—legal battles ongoing',
        'Compute Costs: Video generation requires 50x more GPU than images',
        'Quality Variability: 1 in 5 outputs still need manual fixes',
        'Prompt Engineering: Mastering "cinematic lighting, shallow depth of field" takes practice'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Experiment with <strong>Midjourney + Runway</strong> pipeline for ads/social content</li>
          <li>Take our <a href="/resources" class="text-primary hover:underline">Prompt Engineering Masterclass</a></li>
          <li>Budget <strong>$200/month</strong> for API credits during prototyping</li>
          <li>Follow <a href="#" class="text-primary hover:underline">@multimodalAI</a> on X for weekly model benchmarks</li>
        </ol>
      `
    },
    'reasoning-hybrids': {
      title: 'Reasoning Hybrids',
      subtitle: 'Transparent Logic: Neuro-Symbolic AI Explained',
      icon: 'fa-brain',
      summary: `Pure neural networks are black boxes. Hybrid systems combine deep learning with symbolic reasoning—think "neural networks + logic rules"—enabling explainable AI that can show its work. Critical for healthcare, finance, and legal applications where "because the model said so" isn't acceptable.`,
      sections: [
        {
          title: 'Why Hybrids Matter',
          content: `<div class="space-y-4">
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-gavel text-primary mr-2"></i>Regulatory Compliance</h4>
              <p class="text-sm text-gray-400">EU AI Act requires "explanations for high-risk decisions"—hybrids provide audit trails</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-shield text-primary mr-2"></i>Reduced Hallucinations</h4>
              <p class="text-sm text-gray-400">Symbolic constraints prevent impossible outputs (e.g., "patient age: -5 years")</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-graduation-cap text-primary mr-2"></i>Knowledge Integration</h4>
              <p class="text-sm text-gray-400">Merge expert rules (medical guidelines) with learned patterns (patient data)</p>
            </div>
          </div>`
        }
      ],
      challenges: [
        'Complexity: Requires expertise in both ML and knowledge graphs',
        'Performance Trade-offs: 20-30% slower inference vs pure neural models',
        'Tooling Immaturity: Most frameworks still research-grade, not production-ready'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Read <a href="#" class="text-primary hover:underline">"The Neuro-Symbolic Manifesto"</a> whitepaper</li>
          <li>Explore <strong>DeepMind's AlphaGeometry</strong> case study</li>
          <li>Attend our <a href="/community" class="text-primary hover:underline">March workshop</a> on building hybrid systems</li>
        </ol>
      `
    },
    'infrastructure': {
      title: 'Infrastructure Scaling',
      subtitle: 'Powering the Future: Edge AI & GPU Realities',
      icon: 'fa-server',
      summary: `Training GPT-5 cost $100M+ in compute. Running agents at scale drains cloud budgets. The 2026 infrastructure story is about edge computing (processing on-device), federated learning (distributed training), and GPU optimization strategies that slash costs by 10x.`,
      sections: [
        {
          title: 'Edge AI Revolution',
          content: `<p class="text-gray-300 mb-4">By 2026, 40% of AI inference happens locally on smartphones, IoT devices, and edge servers—not centralized clouds. Benefits:</p>
          <ul class="space-y-2">
            <li><i class="fas fa-bolt text-gold mr-2"></i><strong>Latency:</strong> < 50ms response times for real-time apps</li>
            <li><i class="fas fa-lock text-gold mr-2"></i><strong>Privacy:</strong> Sensitive data never leaves the device</li>
            <li><i class="fas fa-dollar-sign text-gold mr-2"></i><strong>Cost:</strong> 90% reduction in API bills for high-volume use cases</li>
          </ul>`
        },
        {
          title: 'Optimization Strategies',
          content: `<div class="grid md:grid-cols-2 gap-4">
            <div class="card">
              <h4 class="font-bold mb-2">Model Quantization</h4>
              <p class="text-sm text-gray-400">Compress 70B models to 4-bit precision—run on consumer GPUs</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2">Federated Learning</h4>
              <p class="text-sm text-gray-400">Train on distributed data without centralized storage</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2">Caching Layers</h4>
              <p class="text-sm text-gray-400">Serve 80% of queries from cached embeddings</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2">GPU Spot Instances</h4>
              <p class="text-sm text-gray-400">Save 70% by using interruptible compute for batch jobs</p>
            </div>
          </div>`
        }
      ],
      challenges: [
        'Chip Shortage: H100 GPUs still have 6-month wait times',
        'Energy Costs: AI datacenters consume 2% of global electricity',
        'Complexity: Managing hybrid edge-cloud architectures requires DevOps expertise'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Use our <a href="#" class="text-primary hover:underline">GPU Cost Calculator</a> to model infrastructure spend</li>
          <li>Pilot <strong>ONNX Runtime</strong> for cross-platform edge deployment</li>
          <li>Join the <a href="/community" class="text-primary hover:underline">Infrastructure Scaling SIG</a></li>
        </ol>
      `
    },
    'hyper-automation': {
      title: 'Hyper-Automation',
      subtitle: 'End-to-End Orchestration: AI Workflow Stacks',
      icon: 'fa-gears',
      summary: `Why stop at automating one task? Hyper-automation chains AI agents, RPA bots, and APIs into self-optimizing workflows. By 2026, entire business processes—from lead generation to invoicing—run autonomously with 95% accuracy and 24/7 uptime.`,
      sections: [
        {
          title: 'The Stack',
          content: `<div class="space-y-4">
            <div class="card">
              <h4 class="font-bold mb-2 text-primary"><i class="fas fa-layer-group mr-2"></i>Orchestration Layer</h4>
              <p class="text-sm text-gray-400 mb-2">Tools: Zapier, n8n, Make, Temporal</p>
              <p class="text-xs text-gray-500">Connects 1000+ apps via no-code interfaces</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-primary"><i class="fas fa-robot mr-2"></i>Agent Layer</h4>
              <p class="text-sm text-gray-400 mb-2">Tools: LangChain, AutoGPT, Semantic Kernel</p>
              <p class="text-xs text-gray-500">Handles unstructured decisions and natural language</p>
            </div>
            <div class="card">
              <h4 class="font-bold mb-2 text-primary"><i class="fas fa-chart-bar mr-2"></i>Analytics Layer</h4>
              <p class="text-sm text-gray-400 mb-2">Tools: Datadog, Grafana, custom dashboards</p>
              <p class="text-xs text-gray-500">Monitors KPIs, detects anomalies, triggers alerts</p>
            </div>
          </div>`
        },
        {
          title: 'Example: Autonomous Sales Pipeline',
          content: `<ol class="list-decimal list-inside space-y-3 text-gray-300">
            <li><strong>Lead Capture:</strong> AI agent scrapes LinkedIn, enriches contact data</li>
            <li><strong>Outreach:</strong> Personalized emails sent via Mailchimp integration</li>
            <li><strong>Meeting Scheduling:</strong> Calendly bot handles back-and-forth</li>
            <li><strong>Proposal Generation:</strong> GPT-4 drafts custom proposals from templates</li>
            <li><strong>Contract Signing:</strong> DocuSign API automates e-signatures</li>
            <li><strong>Onboarding:</strong> Account created, welcome email sent, CRM updated</li>
          </ol>
          <p class="text-sm text-primary mt-4"><i class="fas fa-stopwatch mr-2"></i>Time savings: 12 hours → 15 minutes per deal</p>`
        }
      ],
      challenges: [
        'Error Cascades: One failed step breaks the entire workflow',
        'Integration Hell: APIs change, auth expires, rate limits hit',
        'Over-Automation: Losing human oversight can damage customer relationships'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Download our <a href="/resources" class="text-primary hover:underline">Hyper-Automation Blueprints</a> (10 pre-built workflows)</li>
          <li>Start with <strong>Zapier + GPT-4 Actions</strong> for quick wins</li>
          <li>Calculate ROI using our <a href="#" class="text-primary hover:underline">Automation Savings Calculator</a></li>
        </ol>
      `
    },
    'ethical-ecosystems': {
      title: 'Ethical Ecosystems',
      subtitle: 'Trust in Autonomy: Reputation & Governance Layers',
      icon: 'fa-shield-halved',
      summary: `As AI gains autonomy, trust becomes the bottleneck. Ethical ecosystems introduce reputation scores for AI agents, explainability requirements, and governance frameworks. Think "credit scores for algorithms"—agents with good track records get more permissions; rogue agents get sandboxed.`,
      sections: [
        {
          title: 'Core Components',
          content: `<div class="grid md:grid-cols-2 gap-4">
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-star text-gold mr-2"></i>Reputation Systems</h4>
              <p class="text-sm text-gray-400">Track agent accuracy, bias metrics, error rates—public leaderboards</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-file-contract text-gold mr-2"></i>Policy Engines</h4>
              <p class="text-sm text-gray-400">Codify rules: "never process data from minors" enforced at runtime</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-search text-gold mr-2"></i>Audit Trails</h4>
              <p class="text-sm text-gray-400">Every agent decision logged with reasoning chain for forensic analysis</p>
            </div>
            <div class="card gradient-border">
              <h4 class="font-bold mb-2"><i class="fas fa-users text-gold mr-2"></i>Multi-Stakeholder Governance</h4>
              <p class="text-sm text-gray-400">Users, developers, regulators vote on acceptable use policies</p>
            </div>
          </div>`
        },
        {
          title: 'Regulatory Landscape 2026',
          content: `<ul class="space-y-2 text-gray-300">
            <li><i class="fas fa-gavel text-primary mr-2"></i><strong>EU AI Act:</strong> Mandatory conformity assessments for high-risk systems</li>
            <li><i class="fas fa-flag-usa text-primary mr-2"></i><strong>US Executive Order:</strong> Watermarking requirements for AI-generated content</li>
            <li><i class="fas fa-globe text-primary mr-2"></i><strong>IEEE Standards:</strong> P7000 series on algorithmic bias and transparency</li>
          </ul>`
        }
      ],
      challenges: [
        'Definition Gaps: What counts as "explainable" or "fair"? No consensus yet',
        'Performance Trade-offs: Adding audit layers increases latency by 15-30%',
        'Enforcement: Who penalizes non-compliant agents in decentralized systems?'
      ],
      nextSteps: `
        <ol class="list-decimal list-inside space-y-2 text-gray-300">
          <li>Run our <a href="#" class="text-primary hover:underline">Ethical Risk Assessment Tool</a> on your AI systems</li>
          <li>Attend the <a href="/community" class="text-primary hover:underline">Ethics Summit 2026</a> (March 25)</li>
          <li>Implement <strong>ModelCards</strong> to document model lineage and limitations</li>
        </ol>
      `
    }
  };

  const trend = trends[trendId];
  if (!trend) {
    return renderLayout('<div class="container py-20"><h1>Trend not found</h1></div>', '404');
  }

  return renderLayout(`
    <section class="py-20">
        <div class="container max-w-4xl">
            <!-- Hero -->
            <div class="text-center mb-12">
                <div class="text-6xl mb-4 text-primary">
                    <i class="fas ${trend.icon}"></i>
                </div>
                <h1 class="font-display text-4xl md:text-5xl font-bold mb-4 gradient-text">
                    ${trend.title}
                </h1>
                <p class="text-xl md:text-2xl text-gray-300 mb-6">
                    ${trend.subtitle}
                </p>
            </div>

            <!-- Executive Summary -->
            <div class="card gradient-border mb-12">
                <h2 class="font-display text-2xl font-bold mb-4">Executive Summary</h2>
                <p class="text-gray-300 leading-relaxed">${trend.summary}</p>
            </div>

            <!-- Sections -->
            ${trend.sections.map((section: any) => `
              <div class="mb-12 fade-in">
                  <h2 class="font-display text-2xl font-bold mb-6">${section.title}</h2>
                  <div class="prose prose-invert max-w-none">
                      ${section.content}
                  </div>
              </div>
            `).join('')}

            <!-- Challenges -->
            <div class="card mb-12" style="border-color: var(--error);">
                <h2 class="font-display text-2xl font-bold mb-6">
                    <i class="fas fa-triangle-exclamation mr-2 text-error"></i>Challenges & Risks
                </h2>
                <ul class="space-y-3">
                    ${trend.challenges.map((challenge: string) => `
                      <li class="flex items-start gap-3">
                          <i class="fas fa-exclamation-circle text-error mt-1"></i>
                          <span class="text-gray-300">${challenge}</span>
                      </li>
                    `).join('')}
                </ul>
            </div>

            <!-- Next Steps -->
            <div class="card gradient-border">
                <h2 class="font-display text-2xl font-bold mb-6">
                    <i class="fas fa-rocket mr-2 text-gold"></i>Get Started Now
                </h2>
                <div class="prose prose-invert max-w-none">
                    ${trend.nextSteps}
                </div>
            </div>

            <!-- Related Trends -->
            <div class="mt-12">
                <h3 class="font-display text-xl font-bold mb-4 text-center">Explore Related Trends</h3>
                <div class="flex flex-wrap gap-4 justify-center">
                    <a href="/trends/agentic-ai" class="btn btn-secondary ${trendId === 'agentic-ai' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Agentic AI
                    </a>
                    <a href="/trends/multimodal" class="btn btn-secondary ${trendId === 'multimodal' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Multimodal
                    </a>
                    <a href="/trends/reasoning-hybrids" class="btn btn-secondary ${trendId === 'reasoning-hybrids' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Reasoning Hybrids
                    </a>
                    <a href="/trends/infrastructure" class="btn btn-secondary ${trendId === 'infrastructure' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Infrastructure
                    </a>
                    <a href="/trends/hyper-automation" class="btn btn-secondary ${trendId === 'hyper-automation' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Hyper-Automation
                    </a>
                    <a href="/trends/ethical-ecosystems" class="btn btn-secondary ${trendId === 'ethical-ecosystems' ? 'opacity-50 cursor-not-allowed' : ''}">
                        Ethical Ecosystems
                    </a>
                </div>
            </div>
        </div>
    </section>
  `, trend.title);
}

function renderResources() {
  return renderLayout(`
    <section class="py-20">
        <div class="container">
            <h1 class="font-display text-4xl md:text-5xl font-bold text-center mb-6 gradient-text">
                Resources Vault
            </h1>
            <p class="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
                Deep-dive reports, code toolkits, and expert webinars to accelerate your 2026 AI journey
            </p>

            <!-- Tabs -->
            <div class="tabs" data-tab-group="resources">
                <button class="tab active" data-tab="reports">
                    <i class="fas fa-file-pdf mr-2"></i>Reports
                </button>
                <button class="tab" data-tab="toolkits">
                    <i class="fas fa-code mr-2"></i>Toolkits
                </button>
                <button class="tab" data-tab="webinars">
                    <i class="fas fa-video mr-2"></i>Webinars
                </button>
            </div>

            <!-- Tab Contents -->
            <div class="tab-content active" data-tab-content="reports" data-tab-content-group="resources">
                <div class="grid md:grid-cols-2 gap-6">
                    <div class="card glow-on-hover">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl text-primary">
                                <i class="fas fa-file-pdf"></i>
                            </div>
                            <div class="flex-1">
                                <h3 class="font-bold text-xl mb-2">2026 AI Trends Report</h3>
                                <p class="text-sm text-gray-400 mb-4">40-page comprehensive analysis of all six trend pillars with market forecasts</p>
                                <button class="btn btn-primary btn-sm" data-modal="download-modal">
                                    Download PDF <i class="fas fa-download ml-2"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl text-secondary">
                                <i class="fas fa-file-pdf"></i>
                            </div>
                            <div class="flex-1">
                                <h3 class="font-bold text-xl mb-2">Agentic AI Benchmark Study</h3>
                                <p class="text-sm text-gray-400 mb-4">Performance comparison of LangGraph, AutoGPT, and OpenAI Assistants</p>
                                <button class="btn btn-primary btn-sm" data-modal="download-modal">
                                    Download PDF <i class="fas fa-download ml-2"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl text-gold">
                                <i class="fas fa-file-pdf"></i>
                            </div>
                            <div class="flex-1">
                                <h3 class="font-bold text-xl mb-2">Ethical AI Implementation Guide</h3>
                                <p class="text-sm text-gray-400 mb-4">Step-by-step framework for building reputation systems and audit trails</p>
                                <button class="btn btn-primary btn-sm" data-modal="download-modal">
                                    Download PDF <i class="fas fa-download ml-2"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl text-primary">
                                <i class="fas fa-file-pdf"></i>
                            </div>
                            <div class="flex-1">
                                <h3 class="font-bold text-xl mb-2">Infrastructure Cost Optimization</h3>
                                <p class="text-sm text-gray-400 mb-4">Reduce GPU spend by 70% with edge AI and federated learning</p>
                                <button class="btn btn-primary btn-sm" data-modal="download-modal">
                                    Download PDF <i class="fas fa-download ml-2"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="tab-content" data-tab-content="toolkits" data-tab-content-group="resources">
                <div class="grid md:grid-cols-2 gap-6">
                    <div class="card glow-on-hover">
                        <h3 class="font-bold text-xl mb-2">
                            <i class="fab fa-github text-primary mr-2"></i>Agent Builder Starter Pack
                        </h3>
                        <p class="text-sm text-gray-400 mb-4">Boilerplate code for LangGraph agents with observability and error handling</p>
                        <a href="#" class="btn btn-secondary btn-sm">
                            View on GitHub <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>

                    <div class="card glow-on-hover">
                        <h3 class="font-bold text-xl mb-2">
                            <i class="fab fa-github text-secondary mr-2"></i>Prompt Engineering Library
                        </h3>
                        <p class="text-sm text-gray-400 mb-4">200+ tested prompts for Midjourney, DALL-E, and Stable Diffusion</p>
                        <a href="#" class="btn btn-secondary btn-sm">
                            View on GitHub <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>

                    <div class="card glow-on-hover">
                        <h3 class="font-bold text-xl mb-2">
                            <i class="fab fa-github text-gold mr-2"></i>Hyper-Automation Blueprints
                        </h3>
                        <p class="text-sm text-gray-400 mb-4">10 pre-built Zapier/n8n workflows for sales, support, and operations</p>
                        <a href="#" class="btn btn-secondary btn-sm">
                            View on GitHub <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>

                    <div class="card glow-on-hover">
                        <h3 class="font-bold text-xl mb-2">
                            <i class="fab fa-github text-primary mr-2"></i>Ethical Audit Toolkit
                        </h3>
                        <p class="text-sm text-gray-400 mb-4">Python scripts for bias detection, explainability, and compliance checks</p>
                        <a href="#" class="btn btn-secondary btn-sm">
                            View on GitHub <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>
                </div>
            </div>

            <div class="tab-content" data-tab-content="webinars" data-tab-content-group="resources">
                <div class="grid md:grid-cols-2 gap-6">
                    <div class="card glow-on-hover">
                        <div class="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                            <i class="fas fa-play-circle text-6xl text-primary"></i>
                        </div>
                        <h3 class="font-bold text-xl mb-2">Building Your First AI Agent</h3>
                        <p class="text-sm text-gray-400 mb-4">45-minute masterclass with live coding demo</p>
                        <button class="btn btn-primary btn-sm">
                            Watch Now <i class="fas fa-play ml-2"></i>
                        </button>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                            <i class="fas fa-play-circle text-6xl text-secondary"></i>
                        </div>
                        <h3 class="font-bold text-xl mb-2">Multimodal Prompt Engineering</h3>
                        <p class="text-sm text-gray-400 mb-4">Master text-to-video generation techniques</p>
                        <button class="btn btn-primary btn-sm">
                            Watch Now <i class="fas fa-play ml-2"></i>
                        </button>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                            <i class="fas fa-play-circle text-6xl text-gold"></i>
                        </div>
                        <h3 class="font-bold text-xl mb-2">Infrastructure Optimization Strategies</h3>
                        <p class="text-sm text-gray-400 mb-4">Reduce costs with edge AI and model quantization</p>
                        <button class="btn btn-primary btn-sm">
                            Watch Now <i class="fas fa-play ml-2"></i>
                        </button>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                            <i class="fas fa-play-circle text-6xl text-primary"></i>
                        </div>
                        <h3 class="font-bold text-xl mb-2">Ethics Panel: Governing Autonomous AI</h3>
                        <p class="text-sm text-gray-400 mb-4">Industry leaders debate accountability frameworks</p>
                        <button class="btn btn-primary btn-sm">
                            Watch Now <i class="fas fa-play ml-2"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Download Modal (Gated Content) -->
    <div id="download-modal" class="modal">
        <div class="modal-content">
            <button class="close-modal" aria-label="Close">&times;</button>
            <h2 class="font-display text-2xl font-bold mb-4 gradient-text">
                <i class="fas fa-download mr-2"></i>Download Resource
            </h2>
            <p class="text-gray-400 mb-6">Enter your email to receive this resource instantly</p>
            
            <form id="download-form" onsubmit="event.preventDefault(); showNotification('Resource sent to your email!', 'success'); document.getElementById('download-modal').classList.remove('active');">
                <input 
                    type="email" 
                    placeholder="you@company.com"
                    required
                    class="w-full mb-4"
                    aria-label="Email"
                />
                <button type="submit" class="btn btn-primary w-full">
                    Send Me the Resource <i class="fas fa-paper-plane ml-2"></i>
                </button>
            </form>
        </div>
    </div>
  `, 'Resources Vault');
}

function renderCommunity() {
  return renderLayout(`
    <section class="py-20">
        <div class="container">
            <h1 class="font-display text-4xl md:text-5xl font-bold text-center mb-6 gradient-text">
                Community Nexus
            </h1>
            <p class="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
                Join 10,000+ innovators shaping the 2026 AI landscape. Share predictions, debate trends, and collaborate on cutting-edge projects.
            </p>

            <!-- Community Stats -->
            <div class="grid md:grid-cols-4 gap-6 mb-12">
                <div class="card text-center">
                    <div class="text-4xl text-primary mb-2">10K+</div>
                    <div class="text-sm text-gray-400">Active Members</div>
                </div>
                <div class="card text-center">
                    <div class="text-4xl text-secondary mb-2">2.5K</div>
                    <div class="text-sm text-gray-400">Predictions Submitted</div>
                </div>
                <div class="card text-center">
                    <div class="text-4xl text-gold mb-2">45</div>
                    <div class="text-sm text-gray-400">Expert Contributors</div>
                </div>
                <div class="card text-center">
                    <div class="text-4xl text-primary mb-2">120</div>
                    <div class="text-sm text-gray-400">Discussions This Week</div>
                </div>
            </div>

            <!-- Share Your Prediction -->
            <div class="card gradient-border mb-12 max-w-3xl mx-auto">
                <h2 class="font-display text-2xl font-bold mb-6">
                    <i class="fas fa-crystal-ball mr-2 text-primary"></i>Share Your 2026 Prediction
                </h2>
                <form id="prediction-form">
                    <div class="mb-4">
                        <input 
                            type="text" 
                            name="title"
                            placeholder="Prediction title (e.g., 'Agents will replace 50% of SaaS tools')"
                            required
                            class="w-full"
                            aria-label="Prediction title"
                        />
                    </div>
                    <div class="mb-4">
                        <textarea 
                            name="content"
                            placeholder="Explain your reasoning and evidence..."
                            rows="6"
                            required
                            class="w-full"
                            aria-label="Prediction content"
                        ></textarea>
                    </div>
                    <div class="grid md:grid-cols-2 gap-4 mb-4">
                        <select name="trend_tag" required aria-label="Related trend">
                            <option value="">Related Trend</option>
                            <option value="agentic-ai">Agentic AI</option>
                            <option value="multimodal">Multimodal Generation</option>
                            <option value="reasoning-hybrids">Reasoning Hybrids</option>
                            <option value="infrastructure">Infrastructure Scaling</option>
                            <option value="hyper-automation">Hyper-Automation</option>
                            <option value="ethical-ecosystems">Ethical Ecosystems</option>
                        </select>
                        <input 
                            type="text" 
                            name="author_name"
                            placeholder="Your name"
                            required
                            aria-label="Your name"
                        />
                    </div>
                    <div class="mb-4">
                        <input 
                            type="email" 
                            name="author_email"
                            placeholder="Your email (not published)"
                            required
                            aria-label="Your email"
                        />
                    </div>
                    <button type="submit" class="btn btn-primary w-full">
                        Submit Prediction <i class="fas fa-paper-plane ml-2"></i>
                    </button>
                    <p class="text-xs text-gray-500 mt-2">
                        <i class="fas fa-info-circle mr-1"></i>Submissions are reviewed before publishing
                    </p>
                </form>
            </div>

            <!-- Community Predictions -->
            <div class="mb-12">
                <h2 class="font-display text-3xl font-bold mb-6 text-center">Top Community Predictions</h2>
                <div class="grid md:grid-cols-2 gap-6" id="predictions-list">
                    <!-- Loaded via JavaScript from API -->
                    <div class="card glow-on-hover">
                        <div class="flex items-start justify-between mb-3">
                            <span class="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">Agentic AI</span>
                            <div class="text-sm text-gray-500">by Alex Chen</div>
                        </div>
                        <h3 class="font-bold text-lg mb-2">Agents Will Handle 80% of Dev Tasks</h3>
                        <p class="text-sm text-gray-400">
                            By mid-2026, I predict autonomous agents will take over most routine development work, 
                            allowing engineers to focus on architecture and innovation.
                        </p>
                    </div>

                    <div class="card glow-on-hover">
                        <div class="flex items-start justify-between mb-3">
                            <span class="text-xs px-3 py-1 rounded-full bg-secondary/20 text-secondary">Multimodal</span>
                            <div class="text-sm text-gray-500">by Sarah Kumar</div>
                        </div>
                        <h3 class="font-bold text-lg mb-2">Multimodal AI Becomes Standard</h3>
                        <p class="text-sm text-gray-400">
                            Every major platform will integrate text-to-video capabilities by Q4 2026, 
                            making multimedia creation as easy as writing a tweet.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Events Calendar -->
            <div>
                <h2 class="font-display text-3xl font-bold mb-6 text-center">Upcoming Events</h2>
                <div class="grid md:grid-cols-3 gap-6" id="events-list">
                    <div class="card">
                        <div class="text-sm text-primary mb-2">
                            <i class="fas fa-calendar mr-2"></i>Feb 15, 2026 • 2:00 PM EST
                        </div>
                        <h3 class="font-bold text-lg mb-2">Foresight Lab: Multimodal Workshop</h3>
                        <p class="text-sm text-gray-400 mb-4">
                            Hands-on session exploring text-to-video generation tools
                        </p>
                        <a href="#" class="btn btn-secondary btn-sm w-full">
                            RSVP on Zoom <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>

                    <div class="card">
                        <div class="text-sm text-secondary mb-2">
                            <i class="fas fa-calendar mr-2"></i>Mar 10, 2026 • 10:00 AM EST
                        </div>
                        <h3 class="font-bold text-lg mb-2">Agentic AI Developer Summit</h3>
                        <p class="text-sm text-gray-400 mb-4">
                            Join leading practitioners building autonomous agents
                        </p>
                        <a href="#" class="btn btn-secondary btn-sm w-full">
                            RSVP on EventBrite <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>

                    <div class="card">
                        <div class="text-sm text-gold mb-2">
                            <i class="fas fa-calendar mr-2"></i>Mar 25, 2026 • 4:00 PM EST
                        </div>
                        <h3 class="font-bold text-lg mb-2">Ethics in AI: Panel Discussion</h3>
                        <p class="text-sm text-gray-400 mb-4">
                            Industry leaders debate governance frameworks
                        </p>
                        <a href="#" class="btn btn-secondary btn-sm w-full">
                            RSVP on Zoom <i class="fas fa-external-link-alt ml-2"></i>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>
  `, 'Community Nexus');
}

function renderBlog() {
  return renderLayout(`
    <section class="py-20">
        <div class="container">
            <h1 class="font-display text-4xl md:text-5xl font-bold text-center mb-6 gradient-text">
                AI Horizon Blog
            </h1>
            <p class="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
                Weekly insights, trend analysis, and deep dives into the autonomous AI future
            </p>

            <!-- Featured Post -->
            <div class="card gradient-border mb-12 max-w-4xl mx-auto">
                <div class="grid md:grid-cols-2 gap-6">
                    <div class="aspect-video bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                        <i class="fas fa-newspaper text-6xl text-white"></i>
                    </div>
                    <div class="flex flex-col justify-center">
                        <div class="text-xs text-primary mb-2">FEATURED • General</div>
                        <h2 class="font-display text-2xl font-bold mb-3">Welcome to AI Horizon 2026</h2>
                        <p class="text-gray-400 mb-4">
                            Your guide to navigating the agentic AI revolution. Discover insights, tools, and community foresight.
                        </p>
                        <a href="#" class="btn btn-primary">
                            Read More <i class="fas fa-arrow-right ml-2"></i>
                        </a>
                    </div>
                </div>
            </div>

            <!-- Blog Posts Grid -->
            <div class="grid md:grid-cols-3 gap-6" id="blog-posts">
                <div class="card glow-on-hover">
                    <div class="text-xs text-primary mb-2">Trends • 2 days ago</div>
                    <h3 class="font-bold text-lg mb-2">The Rise of Agentic AI: A Deep Dive</h3>
                    <p class="text-sm text-gray-400 mb-4">
                        Understanding autonomous AI agents and their impact on development workflows...
                    </p>
                    <a href="#" class="text-primary hover:underline text-sm">
                        Read More →
                    </a>
                </div>

                <div class="card glow-on-hover">
                    <div class="text-xs text-secondary mb-2">Technology • 5 days ago</div>
                    <h3 class="font-bold text-lg mb-2">Multimodal Generation: Beyond Text</h3>
                    <p class="text-sm text-gray-400 mb-4">
                        Exploring the future of unified media creation with tools like Midjourney v7...
                    </p>
                    <a href="#" class="text-primary hover:underline text-sm">
                        Read More →
                    </a>
                </div>

                <div class="card glow-on-hover">
                    <div class="text-xs text-gold mb-2">Ethics • 1 week ago</div>
                    <h3 class="font-bold text-lg mb-2">Ethics in Autonomous Systems</h3>
                    <p class="text-sm text-gray-400 mb-4">
                        Building trust in AI-powered futures through reputation layers and governance...
                    </p>
                    <a href="#" class="text-primary hover:underline text-sm">
                        Read More →
                    </a>
                </div>
            </div>

            <!-- Newsletter Signup -->
            <div class="card gradient-border mt-12 max-w-2xl mx-auto text-center">
                <h2 class="font-display text-2xl font-bold mb-4">Never Miss an Insight</h2>
                <p class="text-gray-400 mb-6">
                    Get weekly blog updates delivered to your inbox every Monday
                </p>
                <form id="blog-newsletter-form" class="flex flex-col sm:flex-row gap-4" onsubmit="event.preventDefault(); showNotification('Subscribed to blog updates!', 'success'); this.reset();">
                    <input 
                        type="email" 
                        placeholder="you@company.com"
                        required
                        class="flex-1"
                        aria-label="Email"
                    />
                    <button type="submit" class="btn btn-gold whitespace-nowrap">
                        Subscribe <i class="fas fa-envelope ml-2"></i>
                    </button>
                </form>
            </div>
        </div>
    </section>
  `, 'Blog');
}

function renderAbout() {
  return renderLayout(`
    <section class="py-20">
        <div class="container max-w-4xl">
            <h1 class="font-display text-4xl md:text-5xl font-bold text-center mb-6 gradient-text">
                About AI Horizon
            </h1>
            <p class="text-center text-gray-400 mb-12 text-lg">
                Your roadmap to the autonomous AI future
            </p>

            <!-- Mission -->
            <div class="card gradient-border mb-12">
                <h2 class="font-display text-2xl font-bold mb-4">Our Mission</h2>
                <p class="text-gray-300 leading-relaxed mb-4">
                    AI Horizon 2026 exists to demystify emerging AI tool trends and empower innovators, developers, 
                    executives, and enthusiasts to navigate the shift from generative AI to agentic, autonomous ecosystems.
                </p>
                <p class="text-gray-300 leading-relaxed">
                    We transform predictions into actionable prototypes, bridging the gap between hype and hands-on implementation 
                    through insightful analysis, practical guides, and community-driven foresight.
                </p>
            </div>

            <!-- Team -->
            <div class="mb-12">
                <h2 class="font-display text-3xl font-bold mb-6 text-center">Expert Contributors</h2>
                <div class="grid md:grid-cols-3 gap-6">
                    <div class="card text-center">
                        <div class="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary mx-auto mb-4 flex items-center justify-center">
                            <i class="fas fa-user text-3xl text-white"></i>
                        </div>
                        <h3 class="font-bold text-lg mb-1">Dr. Elena Martinez</h3>
                        <div class="text-sm text-primary mb-2">Chief AI Strategist</div>
                        <p class="text-sm text-gray-400">
                            15 years in ML research, former Google Brain lead, specializes in agentic systems
                        </p>
                    </div>

                    <div class="card text-center">
                        <div class="w-24 h-24 rounded-full bg-gradient-to-br from-secondary to-gold mx-auto mb-4 flex items-center justify-center">
                            <i class="fas fa-user text-3xl text-white"></i>
                        </div>
                        <h3 class="font-bold text-lg mb-1">Marcus Chen</h3>
                        <div class="text-sm text-secondary mb-2">Infrastructure Lead</div>
                        <p class="text-sm text-gray-400">
                            Built edge AI systems at Tesla, now advises startups on scaling strategies
                        </p>
                    </div>

                    <div class="card text-center">
                        <div class="w-24 h-24 rounded-full bg-gradient-to-br from-gold to-primary mx-auto mb-4 flex items-center justify-center">
                            <i class="fas fa-user text-3xl text-white"></i>
                        </div>
                        <h3 class="font-bold text-lg mb-1">Priya Sharma</h3>
                        <div class="text-sm text-gold mb-2">Ethics Director</div>
                        <p class="text-sm text-gray-400">
                            Policy advisor to EU AI Act, leads research on algorithmic accountability
                        </p>
                    </div>
                </div>
            </div>

            <!-- Partners -->
            <div class="card mb-12">
                <h2 class="font-display text-2xl font-bold mb-6 text-center">Trusted By</h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
                    <div class="text-center">
                        <i class="fas fa-building text-4xl text-gray-500"></i>
                        <div class="text-sm mt-2">Deloitte</div>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-lightbulb text-4xl text-gray-500"></i>
                        <div class="text-sm mt-2">xAI</div>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-graduation-cap text-4xl text-gray-500"></i>
                        <div class="text-sm mt-2">MIT</div>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-rocket text-4xl text-gray-500"></i>
                        <div class="text-sm mt-2">Y Combinator</div>
                    </div>
                </div>
            </div>

            <!-- Stats -->
            <div class="grid md:grid-cols-3 gap-6">
                <div class="card text-center">
                    <div class="text-4xl text-primary font-bold mb-2">50K+</div>
                    <div class="text-gray-400">Monthly Visitors</div>
                </div>
                <div class="card text-center">
                    <div class="text-4xl text-secondary font-bold mb-2">10K+</div>
                    <div class="text-gray-400">Newsletter Subscribers</div>
                </div>
                <div class="card text-center">
                    <div class="text-4xl text-gold font-bold mb-2">45</div>
                    <div class="text-gray-400">Expert Contributors</div>
                </div>
            </div>
        </div>
    </section>
  `, 'About Us');
}

function renderContact() {
  return renderLayout(`
    <section class="py-20">
        <div class="container max-w-2xl">
            <h1 class="font-display text-4xl md:text-5xl font-bold text-center mb-6 gradient-text">
                Get In Touch
            </h1>
            <p class="text-center text-gray-400 mb-12">
                Have questions about 2026 AI trends? Want to contribute? We'd love to hear from you.
            </p>

            <!-- Contact Form -->
            <div class="card gradient-border">
                <form id="contact-form">
                    <div class="mb-4">
                        <label class="block mb-2 font-semibold">Name</label>
                        <input 
                            type="text" 
                            name="name"
                            placeholder="Your full name"
                            required
                            aria-label="Your name"
                        />
                    </div>

                    <div class="mb-4">
                        <label class="block mb-2 font-semibold">Email</label>
                        <input 
                            type="email" 
                            name="email"
                            placeholder="you@company.com"
                            required
                            aria-label="Your email"
                        />
                    </div>

                    <div class="mb-4">
                        <label class="block mb-2 font-semibold">Trend Interest</label>
                        <select name="trend_interest" aria-label="Trend interest">
                            <option value="">Select a trend (optional)</option>
                            <option value="agentic-ai">Agentic AI</option>
                            <option value="multimodal">Multimodal Generation</option>
                            <option value="reasoning-hybrids">Reasoning Hybrids</option>
                            <option value="infrastructure">Infrastructure Scaling</option>
                            <option value="hyper-automation">Hyper-Automation</option>
                            <option value="ethical-ecosystems">Ethical Ecosystems</option>
                        </select>
                    </div>

                    <div class="mb-6">
                        <label class="block mb-2 font-semibold">Message</label>
                        <textarea 
                            name="message"
                            placeholder="Tell us what's on your mind..."
                            rows="6"
                            required
                            aria-label="Your message"
                        ></textarea>
                    </div>

                    <button type="submit" class="btn btn-primary w-full">
                        Send Message <i class="fas fa-paper-plane ml-2"></i>
                    </button>
                </form>
            </div>

            <!-- Contact Info -->
            <div class="grid md:grid-cols-2 gap-6 mt-12">
                <div class="card text-center">
                    <i class="fas fa-envelope text-3xl text-primary mb-3"></i>
                    <h3 class="font-bold mb-2">Email Us</h3>
                    <a href="mailto:hello@aihorizon2026.com" class="text-primary hover:underline">
                        hello@aihorizon2026.com
                    </a>
                </div>

                <div class="card text-center">
                    <i class="fab fa-twitter text-3xl text-primary mb-3"></i>
                    <h3 class="font-bold mb-2">Follow Us</h3>
                    <a href="#" class="text-primary hover:underline">
                        @AIHorizon2026
                    </a>
                </div>
            </div>
        </div>
    </section>
  `, 'Contact Us');
}

export default app

// AI Horizon 2026 - Interactive Features

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  initNeuralBackground();
  initModals();
  initTabs();
  initForms();
  initInteractiveElements();
  initScrollAnimations();
});

// Neural network background animation
function initNeuralBackground() {
  const neuralBg = document.getElementById('neural-bg');
  if (!neuralBg) return;

  // Create animated nodes
  const nodeCount = 20;
  for (let i = 0; i < nodeCount; i++) {
    const node = document.createElement('div');
    node.className = 'neural-node';
    node.style.left = `${Math.random() * 100}%`;
    node.style.top = `${Math.random() * 100}%`;
    node.style.animationDelay = `${Math.random() * 5}s`;
    neuralBg.appendChild(node);
  }

  // Create connection lines
  const connectionCount = 15;
  for (let i = 0; i < connectionCount; i++) {
    const connection = document.createElement('div');
    connection.className = 'neural-connection';
    connection.style.left = `${Math.random() * 100}%`;
    connection.style.top = `${Math.random() * 100}%`;
    connection.style.width = `${Math.random() * 200 + 50}px`;
    connection.style.transform = `rotate(${Math.random() * 360}deg)`;
    connection.style.animationDelay = `${Math.random() * 3}s`;
    neuralBg.appendChild(connection);
  }
}

// Modal system
function initModals() {
  // Open modal
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = trigger.getAttribute('data-modal');
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus trap for accessibility
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        }
      }
    });
  });

  // Close modal
  document.querySelectorAll('.close-modal').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
      closeBtn.closest('.modal').classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.active').forEach(modal => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      });
    }
  });
}

// Tab system
function initTabs() {
  document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabGroup = tab.closest('.tabs').getAttribute('data-tab-group');
      const tabId = tab.getAttribute('data-tab');

      // Update active tab
      document.querySelectorAll(`[data-tab-group="${tabGroup}"] [data-tab]`).forEach(t => {
        t.classList.remove('active');
      });
      tab.classList.add('active');

      // Update active content
      document.querySelectorAll(`[data-tab-content-group="${tabGroup}"]`).forEach(content => {
        content.classList.remove('active');
      });
      const activeContent = document.querySelector(`[data-tab-content="${tabId}"]`);
      if (activeContent) {
        activeContent.classList.add('active');
      }
    });
  });
}

// Form handling
function initForms() {
  // Newsletter form
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(newsletterForm);
      const data = {
        email: formData.get('email'),
        role: formData.get('role')
      };

      try {
        const response = await axios.post('/api/subscribe', data);
        showNotification('Success! Welcome to AI Horizon 2026.', 'success');
        newsletterForm.reset();
      } catch (error) {
        showNotification('Something went wrong. Please try again.', 'error');
      }
    });
  }

  // Quiz form
  const quizForm = document.getElementById('quiz-form');
  if (quizForm) {
    quizForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(quizForm);
      const role = formData.get('role');
      const interests = Array.from(formData.getAll('interests'));
      
      // Calculate recommendation
      const recommendation = calculateTrendRecommendation(role, interests);
      displayQuizResults(recommendation);
    });
  }

  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
        trend_interest: formData.get('trend_interest')
      };

      try {
        const response = await axios.post('/api/contact', data);
        showNotification('Message sent! We\'ll get back to you soon.', 'success');
        contactForm.reset();
      } catch (error) {
        showNotification('Failed to send message. Please try again.', 'error');
      }
    });
  }

  // Prediction submission form
  const predictionForm = document.getElementById('prediction-form');
  if (predictionForm) {
    predictionForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(predictionForm);
      const data = {
        title: formData.get('title'),
        content: formData.get('content'),
        trend_tag: formData.get('trend_tag'),
        author_name: formData.get('author_name'),
        author_email: formData.get('author_email')
      };

      try {
        const response = await axios.post('/api/predictions', data);
        showNotification('Prediction submitted! We\'ll review it soon.', 'success');
        predictionForm.reset();
      } catch (error) {
        showNotification('Failed to submit prediction. Please try again.', 'error');
      }
    });
  }
}

// Interactive elements
function initInteractiveElements() {
  // Trend node interactions
  document.querySelectorAll('.trend-node').forEach(node => {
    node.addEventListener('click', () => {
      const trendId = node.getAttribute('data-trend');
      expandTrendCard(trendId);
    });
  });

  // Progress bars animation
  const progressBars = document.querySelectorAll('.progress-fill');
  const observerOptions = {
    threshold: 0.5
  };

  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const progress = entry.target.getAttribute('data-progress');
        entry.target.style.width = progress + '%';
      }
    });
  }, observerOptions);

  progressBars.forEach(bar => progressObserver.observe(bar));

  // Horizon Scanner tool
  const scannerForm = document.getElementById('horizon-scanner-form');
  if (scannerForm) {
    scannerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = document.getElementById('scanner-query').value;
      await runHorizonScanner(query);
    });
  }
}

// Scroll animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    fadeObserver.observe(el);
  });
}

// Quiz logic
function calculateTrendRecommendation(role, interests) {
  const recommendations = {
    developer: {
      primary: 'agentic-ai',
      title: 'Agentic AI',
      description: 'As a developer, autonomous agents will revolutionize your workflow. Start building with LangGraph and explore agent orchestration.'
    },
    executive: {
      primary: 'hyper-automation',
      title: 'Hyper-Automation',
      description: 'Transform your business operations with end-to-end AI workflow orchestration. Learn about ROI and implementation strategies.'
    },
    creative: {
      primary: 'multimodal',
      title: 'Multimodal Generation',
      description: 'Unleash creativity with seamless text-to-video tools. Master prompt engineering and explore next-gen media creation.'
    },
    researcher: {
      primary: 'reasoning-hybrids',
      title: 'Reasoning Hybrids',
      description: 'Dive into transparent neuro-symbolic AI systems. Explore causal modeling and interpretable AI architectures.'
    }
  };

  return recommendations[role] || recommendations.developer;
}

function displayQuizResults(recommendation) {
  const resultsDiv = document.getElementById('quiz-results');
  if (resultsDiv) {
    resultsDiv.innerHTML = `
      <div class="card" style="background: linear-gradient(135deg, rgba(0, 191, 255, 0.1), rgba(124, 58, 237, 0.1));">
        <h3 class="gradient-text" style="margin-bottom: 1rem;">Your Recommended Trend: ${recommendation.title}</h3>
        <p style="margin-bottom: 1.5rem;">${recommendation.description}</p>
        <a href="/trends/${recommendation.primary}" class="btn btn-primary">
          Explore ${recommendation.title}
        </a>
      </div>
    `;
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
  }
}

// Expand trend card (for ecosystem map)
function expandTrendCard(trendId) {
  const card = document.querySelector(`[data-trend-card="${trendId}"]`);
  if (card) {
    card.classList.toggle('expanded');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Horizon Scanner AI tool
async function runHorizonScanner(query) {
  const resultsDiv = document.getElementById('scanner-results');
  if (!resultsDiv) return;

  resultsDiv.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Scanning the horizon...</div>';

  try {
    const response = await axios.post('/api/horizon-scanner', { query });
    const insights = response.data.insights;

    resultsDiv.innerHTML = `
      <div class="card">
        <h3 class="gradient-text mb-4">Trend Insights</h3>
        <div style="white-space: pre-wrap;">${insights}</div>
        <div class="mt-4">
          <small style="color: var(--text-secondary);">
            <i class="fas fa-info-circle"></i> Powered by AI analysis of 2026 trends
          </small>
        </div>
      </div>
    `;
  } catch (error) {
    resultsDiv.innerHTML = '<div class="card" style="border-color: var(--error);">Failed to generate insights. Please try again.</div>';
  }
}

// Notification system
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.style.cssText = `
    position: fixed;
    top: 2rem;
    right: 2rem;
    padding: 1rem 2rem;
    background: ${type === 'success' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 3000;
    animation: slideInRight 0.3s ease;
    max-width: 400px;
  `;
  notification.textContent = message;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Keyboard navigation enhancement
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    document.body.classList.add('keyboard-navigation');
  }
});

document.addEventListener('mousedown', () => {
  document.body.classList.remove('keyboard-navigation');
});

// Add focus visible styles for keyboard navigation
const style = document.createElement('style');
style.textContent = `
  .keyboard-navigation *:focus {
    outline: 2px solid var(--primary) !important;
    outline-offset: 2px !important;
  }
`;
document.head.appendChild(style);

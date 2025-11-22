-- Seed data for AI Horizon 2026

-- Sample blog posts
INSERT INTO posts (title, slug, content, excerpt, category) VALUES 
('Welcome to AI Horizon 2026', 'welcome-to-ai-horizon-2026', 'As we stand at the threshold of 2026, the AI landscape is transforming at an unprecedented pace. This platform serves as your compass through the autonomous AI revolution...', 'Your guide to navigating the agentic AI revolution', 'General'),
('The Rise of Agentic AI: A Deep Dive', 'rise-of-agentic-ai', 'Agentic AI represents a paradigm shift from passive tools to autonomous teammates. These systems can plan, execute, and adapt without constant human intervention...', 'Understanding autonomous AI agents and their impact', 'Trends'),
('Multimodal Generation: Beyond Text', 'multimodal-generation-beyond-text', 'The convergence of text, image, video, and audio generation is creating seamless media experiences. Tools like Midjourney v7 and Veo are pushing boundaries...', 'Exploring the future of unified media creation', 'Technology'),
('Ethics in Autonomous Systems', 'ethics-in-autonomous-systems', 'As AI systems gain autonomy, ethical considerations become paramount. Reputation layers, governance frameworks, and transparency mechanisms are essential...', 'Building trust in AI-powered futures', 'Ethics');

-- Sample news feed items
INSERT INTO news_feed (title, summary, source, source_url, trend_tag) VALUES
('OpenAI Releases Agent Framework Update', 'New capabilities for multi-step reasoning and tool orchestration', 'TechCrunch', 'https://techcrunch.com', 'agentic-ai'),
('Midjourney v7 Achieves Photorealistic Quality', 'Latest version shows dramatic improvements in image fidelity', 'The Verge', 'https://theverge.com', 'multimodal'),
('EU Proposes New AI Governance Standards', 'Framework focuses on transparency and accountability', 'Reuters', 'https://reuters.com', 'ethical'),
('Edge AI Processing Reaches New Milestones', 'Federated learning enables distributed computation', 'MIT Technology Review', 'https://technologyreview.com', 'infrastructure'),
('AutoML Tools Drive Hyper-Automation', 'No-code platforms democratize AI workflow creation', 'VentureBeat', 'https://venturebeat.com', 'automation');

-- Sample events
INSERT INTO events (title, description, event_date, event_type, rsvp_link) VALUES
('Foresight Lab: Multimodal Workshop', 'Hands-on session exploring text-to-video generation tools', '2026-02-15 14:00:00', 'Workshop', 'https://zoom.us/placeholder'),
('Agentic AI Developer Summit', 'Join leading practitioners building autonomous agents', '2026-03-10 10:00:00', 'Conference', 'https://eventbrite.com/placeholder'),
('Ethics in AI: Panel Discussion', 'Industry leaders debate governance frameworks', '2026-03-25 16:00:00', 'Panel', 'https://zoom.us/placeholder');

-- Sample community predictions
INSERT INTO predictions (title, content, trend_tag, author_name, author_email, approved) VALUES
('Agents Will Handle 80% of Dev Tasks', 'By mid-2026, I predict autonomous agents will take over most routine development work, allowing engineers to focus on architecture and innovation.', 'agentic-ai', 'Alex Chen', 'alex@example.com', 1),
('Multimodal AI Becomes Standard', 'Every major platform will integrate text-to-video capabilities by Q4 2026, making multimedia creation as easy as writing a tweet.', 'multimodal', 'Sarah Kumar', 'sarah@example.com', 1);

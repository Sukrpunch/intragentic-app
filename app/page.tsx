'use client';

import Link from 'next/link';
import { useState, FormEvent } from 'react';

export default function Home() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      const res = await fetch('https://formspree.io/f/xzdaqzgk', {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });
      
      if (res.ok) {
        setFormSubmitted(true);
        form.reset();
      } else {
        alert('Something went wrong. Please email us directly at mason@intragentic.com');
      }
    } catch (err) {
      alert('Something went wrong. Please email us directly at mason@intragentic.com');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5]">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-100 flex items-center justify-between px-8 h-16 bg-[rgba(8,8,15,0.85)] backdrop-blur-[12px] border-b border-[rgba(139,92,246,0.15)]">
        <a href="#" className="text-xl font-bold tracking-[-0.03em]">
          Intr<span className="text-[#a78bfa]">agentic</span>
        </a>
        <ul className="hidden md:flex gap-8 list-none">
          <li><a href="#pillars" className="text-[#9491b4] text-sm font-500 hover:text-[#f4f4f5] transition-colors">What We Do</a></li>
          <li><a href="#domains" className="text-[#9491b4] text-sm font-500 hover:text-[#f4f4f5] transition-colors">Domains</a></li>
          <li><a href="#approach" className="text-[#9491b4] text-sm font-500 hover:text-[#f4f4f5] transition-colors">Approach</a></li>
          <li><a href="#contact" className="bg-[#8b5cf6] text-white px-4 py-2 rounded-lg text-sm font-600 hover:bg-[#7c3aed] transition-colors">Get in Touch</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(139,92,246,0.18)_0%,transparent_70%),radial-gradient(ellipse_40%_40%_at_80%_80%,rgba(99,102,241,0.08)_0%,transparent_60%)]"></div>
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-[rgba(139,92,246,0.12)] border border-[rgba(139,92,246,0.4)] text-[#a78bfa] text-xs font-bold px-4 py-2 rounded-full uppercase tracking-[0.05em] mb-8">
            <span className="w-1.5 h-1.5 bg-[#a78bfa] rounded-full animate-pulse"></span>
            Venture Holding Company
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-[-0.04em] mb-6 max-w-2xl mx-auto">
            Building the<br />
            <span className="bg-gradient-to-r from-[#a78bfa] via-[#818cf8] to-[#c4b5fd] bg-clip-text text-transparent">Agentic Future.</span>
          </h1>
          
          <p className="text-lg text-[#9491b4] max-w-xl mx-auto mb-8 leading-relaxed font-normal">
            Intragentic acquires, builds, and operates AI-native businesses and premium digital assets — with a focus on agentic AI, humanoid robotics, and the next wave of intelligent automation.
          </p>
          
          <div className="flex gap-4 flex-wrap justify-center">
            <a href="#domains" className="bg-[#8b5cf6] text-white px-8 py-3 rounded-xl font-bold text-base hover:bg-[#7c3aed] transition-all hover:translate-y-[-1px] inline-flex items-center gap-2">
              View Domains for Sale →
            </a>
            <a href="#contact" className="bg-transparent text-[#9491b4] px-8 py-3 rounded-xl font-600 text-base border border-[rgba(139,92,246,0.4)] hover:text-[#f4f4f5] hover:border-[rgba(139,92,246,0.6)] transition-all hover:translate-y-[-1px]">
              Get in Touch
            </a>
          </div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="bg-[#0f0f1a] px-6 py-20" id="pillars">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#a78bfa] mb-2">What We Do</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-[-0.03em] mb-4">Three Pillars. One Vision.</h2>
            <p className="text-[#9491b4] text-lg max-w-xl mx-auto leading-relaxed">We focus where AI and automation are reshaping industries — and we move early.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: '🤖', title: 'Agentic AI Ventures', desc: 'We build and operate AI-native businesses powered by autonomous agents. From niche platforms to full-stack operations, our portfolio companies run intelligently — at scale.', tag: 'Operating Companies' },
              { icon: '🌐', title: 'Premium Domain Acquisitions', desc: 'We acquire and broker category-defining domain names in AI, agentic software, and humanoid robotics. Premium digital real estate for the companies building tomorrow.', tag: 'Domain Brokerage' },
              { icon: '⚡', title: 'Humanoid Robotics', desc: 'Humanoid robots are moving from demo stages to factory floors. We\'re positioned at the intersection of robotics and AI — through domain assets, ventures, and strategic investments.', tag: 'Emerging Technology' }
            ].map((pillar, i) => (
              <div key={i} className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-2xl p-8 hover:border-[rgba(139,92,246,0.4)] hover:translate-y-[-3px] transition-all">
                <div className="text-3xl mb-4">{pillar.icon}</div>
                <h3 className="text-lg font-bold text-white mb-3">{pillar.title}</h3>
                <p className="text-sm text-[#9491b4] leading-relaxed mb-4">{pillar.desc}</p>
                <span className="inline-block text-xs font-600 text-[#a78bfa] bg-[rgba(139,92,246,0.12)] border border-[rgba(139,92,246,0.4)] px-3 py-1 rounded-full">{pillar.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOMAINS */}
      <section className="bg-[#09090b] px-6 py-20" id="domains">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#a78bfa] mb-2">Premium Digital Assets</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-[-0.03em] mb-4">Domains for Sale</h2>
            <p className="text-[#9491b4] text-lg max-w-xl leading-relaxed">Category-defining names in AI and agentic software. First to own the name owns the namespace.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {[
              { name: 'AgenticCPAs.com', desc: 'The definitive domain for AI-powered accounting firms. As agentic AI reshapes the CPA industry, this name positions any firm as the category leader.', price: '$24,900', url: 'https://agenticcpas.com' },
              { name: 'AgenticBudget.com', desc: 'Purpose-built for the next generation of AI-driven budgeting and FP&A platforms. A natural fit for fintech startups and CFO software companies.', price: '$14,900', url: 'https://agenticbudget.com' },
              { name: 'NutritionPlans.ai', desc: 'A premium .ai domain for the booming AI nutrition and health-tech market. Ideal for apps, platforms, and telehealth companies building AI-powered diet and wellness tools.', price: '$39,900', url: 'https://nutritionplans.ai' }
            ].map((domain, i) => (
              <div key={i} className="bg-[#14141f] border border-[rgba(139,92,246,0.15)] rounded-2xl p-7 hover:border-[rgba(139,92,246,0.4)] hover:translate-y-[-2px] transition-all flex flex-col gap-2">
                <div className="text-xl font-black text-white">{domain.name}</div>
                <p className="text-sm text-[#9491b4] leading-relaxed">{domain.desc}</p>
                <div className="text-2xl font-black text-[#a78bfa]">
                  {domain.price} <span className="text-xs font-500 text-[#5c5a7a] ml-1">asking price</span>
                </div>
                <a href={domain.url} target="_blank" rel="noopener noreferrer" className="text-sm font-600 text-[#a78bfa] hover:gap-2 transition-all">View listing →</a>
              </div>
            ))}
          </div>
          
          <div className="bg-[#0f0f1a] border border-[rgba(139,92,246,0.15)] rounded-2xl p-6 text-center">
            <p className="text-[#9491b4] text-sm">Interested in a domain not listed here? We may have additional assets available. <a href="#contact" className="text-[#a78bfa] font-600 hover:opacity-80">Reach out →</a></p>
          </div>
        </div>
      </section>

      {/* APPROACH */}
      <section className="bg-[#0f0f1a] px-6 py-20" id="approach">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#a78bfa] mb-2">How We Operate</div>
              <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-[-0.03em] mb-4">We move at the speed of AI.</h2>
              <p className="text-[#9491b4] text-base leading-relaxed mb-8">Our edge is identifying inflection points before they become obvious — then building or acquiring assets positioned to lead.</p>
              
              <ul className="space-y-6">
                {[
                  { num: '01', title: 'Identify the Inflection', desc: 'We study where AI and automation are creating new categories — before the market prices it in.' },
                  { num: '02', title: 'Acquire the Asset', desc: 'Domain names, operating businesses, or early positions — we move quickly when the opportunity is clear.' },
                  { num: '03', title: 'Build or Broker', desc: 'We either build operating businesses or broker premium assets to the right buyers. Both create value.' },
                  { num: '04', title: 'Operate with AI', desc: 'Our portfolio companies run lean and intelligent — powered by agentic AI from day one.' }
                ].map((item, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="w-8 h-8 bg-[rgba(139,92,246,0.12)] border border-[rgba(139,92,246,0.4)] rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold text-[#a78bfa]">{item.num}</div>
                    <div>
                      <h4 className="text-sm font-bold text-white mb-1">{item.title}</h4>
                      <p className="text-sm text-[#9491b4] leading-relaxed">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-3xl p-6">
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#5c5a7a] mb-2">Portfolio Snapshot</div>
              {[
                { label: 'AI Domain Assets', value: 'Active' },
                { label: 'Agentic AI Ventures', value: 'Building' },
                { label: 'Humanoid Robotics', value: 'Positioning' },
                { label: 'HQ', value: 'United States' },
                { label: 'Founded', value: '2026' }
              ].map((stat, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-[#14141f] border border-[rgba(139,92,246,0.15)] rounded-xl mb-3">
                  <span className="text-sm text-[#9491b4] font-500">{stat.label}</span>
                  <span className="text-base font-bold text-[#a78bfa]">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-[#09090b] px-6 py-20" id="contact">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#a78bfa] mb-2">Get in Touch</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-[-0.03em] mb-4">Let's talk.</h2>
            <p className="text-[#9491b4] text-lg leading-relaxed">Whether you're interested in acquiring a domain, exploring a partnership, or learning more about what we're building — we'd love to hear from you.</p>
          </div>
          
          {!formSubmitted ? (
            <div className="bg-[#0f0f1a] border border-[rgba(139,92,246,0.15)] rounded-3xl p-10">
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" name="source" value="Intragentic.com" />
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-600 text-[#9491b4] uppercase tracking-[0.03em]">Full Name</label>
                    <input type="text" name="name" placeholder="Jane Smith" required className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-xl px-4 py-3 text-[#f4f4f5] focus:border-[#8b5cf6] focus:outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-600 text-[#9491b4] uppercase tracking-[0.03em]">Company</label>
                    <input type="text" name="company" placeholder="Acme Corp" className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-xl px-4 py-3 text-[#f4f4f5] focus:border-[#8b5cf6] focus:outline-none transition-colors" />
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-600 text-[#9491b4] uppercase tracking-[0.03em]">Email Address</label>
                  <input type="email" name="email" placeholder="jane@company.com" required className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-xl px-4 py-3 text-[#f4f4f5] focus:border-[#8b5cf6] focus:outline-none transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-600 text-[#9491b4] uppercase tracking-[0.03em]">What's this about?</label>
                  <select name="subject" required className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-xl px-4 py-3 text-[#f4f4f5] focus:border-[#8b5cf6] focus:outline-none transition-colors">
                    <option value="" disabled>Select a topic</option>
                    <option value="domain-inquiry">Domain Acquisition Inquiry</option>
                    <option value="partnership">Partnership / Venture</option>
                    <option value="investment">Investment Inquiry</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-600 text-[#9491b4] uppercase tracking-[0.03em]">Message</label>
                  <textarea name="message" placeholder="Tell us what you have in mind..." required rows={5} className="bg-[#09090b] border border-[rgba(139,92,246,0.15)] rounded-xl px-4 py-3 text-[#f4f4f5] focus:border-[#8b5cf6] focus:outline-none transition-colors resize-none"></textarea>
                </div>
                
                <button type="submit" disabled={isLoading} className="w-full bg-[#8b5cf6] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#7c3aed] disabled:opacity-50 transition-colors">
                  {isLoading ? 'Sending...' : 'Send Message →'}
                </button>
                
                <p className="text-center text-xs text-[#5c5a7a]">We respond to all serious inquiries within 24 hours.</p>
              </form>
            </div>
          ) : (
            <div className="bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.4)] rounded-2xl p-8 text-center">
              <p className="text-[#a78bfa] font-600">✓ Message received. We'll be in touch within 24 hours.</p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[rgba(139,92,246,0.15)] px-6 py-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-3 text-center">
          <div className="font-bold text-lg">Intr<span className="text-[#a78bfa]">agentic</span></div>
          <p className="text-xs text-[#5c5a7a]">© 2026 Intragentic. All rights reserved.</p>
          <p className="text-xs">
            <a href="mailto:mason@intragentic.com" className="text-[#5c5a7a] hover:text-[#a78bfa] transition-colors">mason@intragentic.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

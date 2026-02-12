'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-warm relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-warm-brown rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-coral rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fadeIn">
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full border border-sand shadow-warm mb-6">
              <span className="text-sm font-medium text-warm-brown" style={{ fontFamily: 'var(--font-ui)' }}>
                About ResumeAI
              </span>
            </div>

            <h1 
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-charcoal mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Empowering Your
              <span className="block mt-2 text-warm-brown">Career Journey</span>
            </h1>
            
            <p 
              className="text-xl text-text-secondary leading-relaxed max-w-3xl mx-auto"
              style={{ fontFamily: 'var(--font-lora)' }}
            >
              We believe everyone deserves a professional resume that opens doors. 
              Our AI-powered platform makes it simple, fast, and effective.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 bg-cream">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="animate-fadeIn">
                <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full border border-sand shadow-warm mb-6">
                  <span className="text-sm font-medium text-warm-brown" style={{ fontFamily: 'var(--font-ui)' }}>
                    Our Mission
                  </span>
                </div>

                <h2 
                  className="text-4xl md:text-5xl font-bold text-charcoal mb-6"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  Making Resume Building Effortless
                </h2>
                
                <p 
                  className="text-lg text-text-secondary mb-6 leading-relaxed"
                  style={{ fontFamily: 'var(--font-lora)' }}
                >
                  Job hunting is challenging enough. Your resume shouldn't be another obstacle. 
                  That's why we created ResumeAI—to help you create professional, ATS-optimized 
                  resumes in minutes, not hours.
                </p>

                <p 
                  className="text-lg text-text-secondary leading-relaxed"
                  style={{ fontFamily: 'var(--font-lora)' }}
                >
                  Our AI technology analyzes thousands of successful resumes and industry best 
                  practices to give you personalized recommendations that help you stand out.
                </p>
              </div>

              <div className="relative animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                <div className="aspect-square bg-gradient-terracotta rounded-2xl shadow-warm-xl"></div>
                <div className="absolute -bottom-6 -right-6 w-64 h-64 bg-warm-beige rounded-2xl shadow-warm"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 animate-fadeIn">
            <div className="inline-flex items-center space-x-2 bg-cream px-4 py-2 rounded-full border border-sand shadow-warm mb-6">
              <span className="text-sm font-medium text-warm-brown" style={{ fontFamily: 'var(--font-ui)' }}>
                Our Values
              </span>
            </div>

            <h2 
              className="text-4xl md:text-5xl font-bold text-charcoal mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              What We Stand For
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: '🎯',
                title: 'Quality First',
                description: 'Every template is crafted by professional designers and tested with real ATS systems.',
              },
              {
                icon: '🤖',
                title: 'AI-Powered',
                description: 'Smart suggestions and optimization help you create compelling content that gets noticed.',
              },
              {
                icon: '🔒',
                title: 'Privacy Focused',
                description: 'Your data is yours. We never share your information with third parties.',
              },
              {
                icon: '⚡',
                title: 'Lightning Fast',
                description: 'Create a professional resume in minutes, not hours. Export instantly in multiple formats.',
              },
              {
                icon: '💡',
                title: 'User-Centric',
                description: 'Intuitive interface designed for everyone, from students to senior professionals.',
              },
              {
                icon: '🌟',
                title: 'Continuous Improvement',
                description: 'We constantly update our platform based on user feedback and industry trends.',
              },
            ].map((value, index) => (
              <div 
                key={index}
                className="card-warm text-center animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 
                  className="text-xl font-bold text-charcoal mb-3"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  {value.title}
                </h3>
                <p 
                  className="text-text-secondary leading-relaxed"
                  style={{ fontFamily: 'var(--font-lora)' }}
                >
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-charcoal text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-warm-brown rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-coral rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16 animate-fadeIn">
            <h2 
              className="text-4xl md:text-5xl font-bold text-cream mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Making an Impact
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { number: '50,000+', label: 'Resumes Created' },
              { number: '95%', label: 'Success Rate' },
              { number: '4.9/5', label: 'User Rating' },
              { number: '100+', label: 'Countries Served' },
            ].map((stat, index) => (
              <div 
                key={index}
                className="text-center animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div 
                  className="text-5xl md:text-6xl font-bold text-warm-beige mb-2"
                  style={{ fontFamily: 'var(--font-playfair)' }}
                >
                  {stat.number}
                </div>
                <div 
                  className="text-sand text-lg"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-warm">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center animate-fadeIn">
            <h2 
              className="text-4xl md:text-5xl font-bold text-charcoal mb-6"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Ready to Build Your Future?
            </h2>
            <p 
              className="text-xl text-text-secondary mb-10 leading-relaxed"
              style={{ fontFamily: 'var(--font-lora)' }}
            >
              Join thousands of professionals who've already transformed their job search with ResumeAI.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/builder">
                <button className="bg-warm-brown text-white px-10 py-4 rounded-lg font-bold text-lg hover:bg-warm-beige hover:text-charcoal transition-all duration-300 transform hover:scale-105 shadow-warm-lg">
                  Start Building Now
                </button>
              </a>
              <a href="/templates">
                <button className="bg-transparent text-warm-brown border-2 border-warm-brown px-10 py-4 rounded-lg font-bold text-lg hover:bg-warm-brown hover:text-white transition-all duration-300">
                  View Templates
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

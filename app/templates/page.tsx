'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Templates from '@/components/Templates';

export default function TemplatesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 pt-20">
        <Templates />
      </main>

      <Footer />
    </div>
  );
}

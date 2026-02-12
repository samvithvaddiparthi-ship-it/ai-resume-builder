'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ResumeBuilderForm from '@/components/ResumeBuilderForm';
import ResumePreview from '@/components/ResumePreview';

export default function BuilderPage() {
  const [resumeData, setResumeData] = useState(null);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div>
              <ResumeBuilderForm onDataChange={setResumeData} />
            </div>

            {/* Preview Section */}
            <div>
              <ResumePreview data={resumeData} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

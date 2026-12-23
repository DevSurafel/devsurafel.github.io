import SectionWrapper from '../ui/SectionWrapper';
import { Briefcase, ExternalLink } from 'lucide-react';

interface ExperienceItem {
  company: string;
  companyUrl?: string;
  role: string;
  period: string;
  location: string;
  logo?: string;
  responsibilities: string[];
  tools?: string;
}

// Only real roles belong here. Add new entries at the top (most recent first).
const experiences: ExperienceItem[] = [
  {
    company: 'QEE Technologies',
    role: 'Founder',
    period: 'Present',
    location: 'Ethiopia',
    responsibilities: [
      'Founded QEE Technologies to build QEE, a location-based marketplace that connects people who need help with nearby helpers in Ethiopia.',
      'Product is currently in development.',
    ],
  },
];

const Experience = () => {
  return (
    <SectionWrapper id="experience" className="py-16">
      <h2 className="section-title animated-underline">Experience</h2>
      
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary to-accent hidden md:block" />
        
        <div className="space-y-12">
          {experiences.map((exp, index) => (
            <div key={exp.company} className="relative">
              {/* Timeline dot */}
              <div className="timeline-dot hidden md:block" />
              
              <div className={`flex flex-col md:flex-row items-center gap-8 ${
                index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
              }`}>
                {/* Info side */}
                <div className={`w-full md:w-1/2 ${index % 2 === 0 ? 'md:text-right md:pr-12' : 'md:text-left md:pl-12'}`}>
                  <h3 className="text-2xl font-semibold text-primary">
                    {exp.companyUrl ? (
                      <a
                        href={exp.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline inline-flex items-center gap-2"
                      >
                        {exp.company}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      exp.company
                    )}
                  </h3>
                  <p className="text-muted-foreground">
                    {exp.role} | {exp.period} | {exp.location}
                  </p>
                </div>
                
                {/* Card side */}
                <div className={`w-full md:w-1/2 ${index % 2 === 0 ? 'md:pl-12' : 'md:pr-12'}`}>
                  <div className="glass-card p-6">
                    {exp.logo ? (
                      <img
                        src={exp.logo}
                        alt={`${exp.company} logo`}
                        className="h-12 mb-4 object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 mb-4 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-primary" aria-hidden="true" />
                      </div>
                    )}
                    <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                      {exp.responsibilities.map((resp, i) => (
                        <li key={i}>{resp}</li>
                      ))}
                      {exp.tools && (
                        <li>
                          <strong className="text-foreground">Tools:</strong> {exp.tools}
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Experience;

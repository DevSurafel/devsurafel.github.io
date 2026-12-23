import SectionWrapper from '../ui/SectionWrapper';
import SkillCard from '../ui/SkillCard';

// Official logos from the Devicon project (MIT), pinned to a release.
const devicon = (path: string) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}.svg`;

interface SkillCategory {
  title: string;
  skills: {
    name: string;
    image: string;
    tooltip: string;
  }[];
}

const skillCategories: SkillCategory[] = [
  {
    title: 'Programming Languages',
    skills: [
      { name: 'Python', image: devicon('python/python-original'), tooltip: 'Backend, ML & scripting' },
      { name: 'Java', image: devicon('java/java-original'), tooltip: 'OOP & desktop apps' },
      { name: 'JavaScript', image: devicon('javascript/javascript-original'), tooltip: 'Full-stack web development' },
      { name: 'C/C++', image: devicon('cplusplus/cplusplus-original'), tooltip: 'System-level programming' },
    ],
  },
  {
    title: 'ML & AI',
    skills: [
      { name: 'PyTorch', image: devicon('pytorch/pytorch-original'), tooltip: 'Deep learning' },
      { name: 'scikit-learn', image: devicon('scikitlearn/scikitlearn-original'), tooltip: 'Classical ML' },
      { name: 'OpenCV', image: devicon('opencv/opencv-original'), tooltip: 'Computer vision' },
      { name: 'TensorFlow', image: devicon('tensorflow/tensorflow-original'), tooltip: 'ML framework' },
    ],
  },
  {
    title: 'Tools & Platforms',
    skills: [
      { name: 'Git', image: devicon('git/git-original'), tooltip: 'Version control' },
      { name: 'Docker', image: devicon('docker/docker-original'), tooltip: 'Containerization' },
      { name: 'Linux', image: devicon('linux/linux-original'), tooltip: 'OS & scripting' },
      { name: 'GitHub', image: '/assets/img/github.png', tooltip: 'Collaboration' },
    ],
  },
  {
    title: 'Frameworks & Databases',
    skills: [
      { name: 'FastAPI', image: devicon('fastapi/fastapi-original'), tooltip: 'Python REST APIs' },
      { name: 'React', image: devicon('react/react-original'), tooltip: 'Frontend framework' },
      { name: 'MongoDB', image: devicon('mongodb/mongodb-original'), tooltip: 'NoSQL database' },
      { name: 'Firebase', image: devicon('firebase/firebase-original'), tooltip: 'BaaS platform' },
    ],
  },
];

const Skills = () => {
  return (
    <SectionWrapper id="skills" className="py-16">
      <h2 className="section-title animated-underline">Skills</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {skillCategories.map((category) => (
          <div key={category.title} className="glass-card p-5">
            <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">{category.title}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {category.skills.map((skill) => (
                <SkillCard key={skill.name} skill={skill} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
};

export default Skills;

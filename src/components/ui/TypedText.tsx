import { useEffect, useState } from 'react';

interface TypedTextProps {
  strings: string[];
  typeSpeed?: number;
  backSpeed?: number;
  backDelay?: number;
}

const TypedText = ({ strings, typeSpeed = 80, backSpeed = 40, backDelay = 1500 }: TypedTextProps) => {
  const [text, setText] = useState('');
  const [stringIndex, setStringIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentString = strings[stringIndex];
    
    const fullyTyped = !isDeleting && text === currentString;
    // One timer per step, always cleared on re-render, so pauses never stack up.
    const delay = fullyTyped ? backDelay : isDeleting ? backSpeed : typeSpeed;

    const timeout = setTimeout(() => {
      if (fullyTyped) {
        setIsDeleting(true);
      } else if (!isDeleting) {
        setText(currentString.slice(0, text.length + 1));
      } else if (text.length > 0) {
        setText(text.slice(0, -1));
      } else {
        setIsDeleting(false);
        setStringIndex((prev) => (prev + 1) % strings.length);
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [text, isDeleting, stringIndex, strings, typeSpeed, backSpeed, backDelay]);

  return (
    <span className="text-primary font-semibold">
      {text}
      <span className="text-primary/60 animate-pulse" aria-hidden="true">|</span>
    </span>
  );
};

export default TypedText;

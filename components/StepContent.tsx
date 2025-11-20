
import React from 'react';

interface StepContentProps {
  title: string;
  children: React.ReactNode;
}

const StepContent: React.FC<StepContentProps> = ({ title, children }) => {
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};

export default StepContent;

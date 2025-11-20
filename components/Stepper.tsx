
import React from 'react';

interface StepperProps {
  currentStep: number;
  steps: string[];
}

const Stepper: React.FC<StepperProps> = ({ currentStep, steps }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="space-y-4 md:flex md:space-y-0 md:space-x-8">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;

          return (
            <li key={step} className="md:flex-1">
              {isCompleted ? (
                <div className="group flex flex-col border-l-4 border-indigo-600 py-2 pl-4 transition-colors md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0">
                  <span className="text-sm font-medium text-indigo-400">{`Step ${stepNumber}`}</span>
                  <span className="text-sm font-medium text-gray-300">{step}</span>
                </div>
              ) : isCurrent ? (
                <div
                  className="flex flex-col border-l-4 border-indigo-600 py-2 pl-4 md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0"
                  aria-current="step"
                >
                  <span className="text-sm font-medium text-indigo-400">{`Step ${stepNumber}`}</span>
                  <span className="text-sm font-medium text-gray-200">{step}</span>
                </div>
              ) : (
                <div className="group flex flex-col border-l-4 border-gray-600 py-2 pl-4 transition-colors md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0">
                  <span className="text-sm font-medium text-gray-500">{`Step ${stepNumber}`}</span>
                  <span className="text-sm font-medium text-gray-400">{step}</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Stepper;

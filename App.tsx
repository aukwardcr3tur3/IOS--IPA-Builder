import React, { useState } from 'react';
import type { FormData, BuildOutput, ExportMethod } from './types';
import { generateBuildScript } from './services/geminiService';

import Stepper from './components/Stepper';
import StepContent from './components/StepContent';
import FileUpload from './components/FileUpload';

const STEPS = ["App Details", "Build Config", "Signing", "Project", "Review"];

// Helper function to convert a file to a base64 string
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // result is "data:[<mediatype>];base64,<data>"
            // We only want the <data> part
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
};

const FormInput: React.FC<{ id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; type?: string }> = ({ id, label, value, onChange, placeholder, type = "text" }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300">{label}</label>
        <div className="mt-1">
            <input
                type={type}
                name={id}
                id={id}
                className="block w-full rounded-md border-gray-600 bg-gray-700 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
            />
        </div>
    </div>
);

const CheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

const DocumentDuplicateIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
    </svg>
);

const BuildResultScreen: React.FC<{ output: BuildOutput; onRestart: () => void }> = ({ output, onRestart }) => {

    const downloadFile = (filename: string, content: string, mimeType: string) => {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const ActionButton: React.FC<{onClick: () => void, children: React.ReactNode, primary?: boolean}> = ({ onClick, children, primary }) => (
        <button
            onClick={onClick}
            className={`w-full px-6 py-3 border text-base font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 ${primary ? 'border-transparent text-white bg-indigo-600 hover:bg-indigo-700' : 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'}`}
        >
            {children}
        </button>
    );

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-4xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">Build Pipeline Ready!</h1>
                    <p className="mt-4 text-xl text-gray-400">Your GitHub Actions workflow is generated. Follow the steps below to start your automated iOS build in the cloud.</p>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl p-6 sm:p-8 space-y-8">
                    
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-4"><span className="text-indigo-400">Step 1:</span> Download Your CI/CD Files</h2>
                        <p className="text-gray-400 mb-4">Download these files and place them in your project repository. The new README has full instructions on the required file structure.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <ActionButton onClick={() => downloadFile('main.yml', output.githubActionContent, 'application/x-yaml')} primary>
                                Workflow (.yml)
                            </ActionButton>
                            <ActionButton onClick={() => downloadFile('Fastfile', output.fastfileContent, 'text/plain')}>
                                Fastfile
                            </ActionButton>
                             <ActionButton onClick={() => downloadFile('README.md', output.readmeContent, 'text/markdown')}>
                                README.md
                            </ActionButton>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-white mb-4"><span className="text-indigo-400">Step 2:</span> Configure GitHub Secrets</h2>
                        <p className="text-gray-400 mb-4">Go to your GitHub repo's <code className="bg-gray-900 text-indigo-300 px-1 py-0.5 rounded">Settings &gt; Secrets and variables &gt; Actions</code> and add the following <span className="font-bold">repository secrets</span>. The README explains each one in detail.</p>
                        <ul className="space-y-3 text-gray-300">
                           <li className="font-mono bg-gray-900 border border-gray-700 rounded-md p-2">PROVISIONING_PROFILE_BASE64</li>
                           <li className="font-mono bg-gray-900 border border-gray-700 rounded-md p-2">CERTIFICATE_BASE64</li>
                           <li className="font-mono bg-gray-900 border border-gray-700 rounded-md p-2">MATCH_PASSWORD</li>
                           <li className="font-mono bg-gray-900 border border-gray-700 rounded-md p-2">GIT_REPO_URL</li>
                           <li className="font-mono bg-gray-900 border border-gray-700 rounded-md p-2">APPLE_ID</li>
                        </ul>
                        <p className="mt-3 text-sm text-gray-500">Use the "Copy as Base64" buttons from the previous step to get the values for the first two secrets.</p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-white mb-4"><span className="text-indigo-400">Step 3:</span> Push and Run Workflow</h2>
                         <p className="text-gray-400">Commit and push your project, including the new workflow files, to GitHub. Then, navigate to the 'Actions' tab in your repository, select the 'CI iOS Build' workflow, and click 'Run workflow' to start your build. Your IPA will be available as a downloadable artifact when it's done.</p>
                    </div>

                </div>
                
                <div className="mt-8 text-center">
                    <button onClick={onRestart} className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 md:py-4 md:text-lg md:px-10">
                        Start Over
                    </button>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState<FormData>({
        appName: '',
        bundleId: '',
        version: '1.0.0',
        buildNumber: '1',
        exportMethod: 'app-store',
        provisioningProfile: null,
        certificateFile: null,
        projectFile: null,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [buildOutput, setBuildOutput] = useState<BuildOutput | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as ExportMethod }));
    };

    const handleFileChange = (field: keyof FormData) => (file: File | null) => {
        setFormData(prev => ({ ...prev, [field]: file }));
    };

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));
    const restart = () => {
        setCurrentStep(1);
        setBuildOutput(null);
        setError(null);
        setFormData({
            appName: '',
            bundleId: '',
            version: '1.0.0',
            buildNumber: '1',
            exportMethod: 'app-store',
            provisioningProfile: null,
            certificateFile: null,
            projectFile: null,
        });
    };

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const output = await generateBuildScript(formData);
            setBuildOutput(output);
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderStepContent = () => {
        switch (currentStep) {
            case 1: // App Details
                return (
                    <StepContent title="Application Details">
                        <FormInput id="appName" label="App Name" value={formData.appName} onChange={handleInputChange} placeholder="My Awesome App" />
                        <FormInput id="bundleId" label="Bundle ID" value={formData.bundleId} onChange={handleInputChange} placeholder="com.company.myapp" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <FormInput id="version" label="Version" value={formData.version} onChange={handleInputChange} placeholder="1.0.0" />
                           <FormInput id="buildNumber" label="Build Number" value={formData.buildNumber} onChange={handleInputChange} placeholder="1" />
                        </div>
                    </StepContent>
                );
            case 2: // Build Config
                 return (
                    <StepContent title="Build Configuration">
                        <div>
                            <label htmlFor="exportMethod" className="block text-sm font-medium text-gray-300">Export Method</label>
                            <select
                                id="exportMethod"
                                name="exportMethod"
                                className="mt-1 block w-full rounded-md border-gray-600 bg-gray-700 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3"
                                value={formData.exportMethod}
                                onChange={handleSelectChange}
                            >
                                <option value="app-store">App Store</option>
                                <option value="ad-hoc">Ad Hoc</option>
                                <option value="enterprise">Enterprise</option>
                                <option value="development">Development</option>
                            </select>
                            <p className="mt-2 text-sm text-gray-400">
                                This determines the signing certificate and provisioning profile to use.
                            </p>
                        </div>
                    </StepContent>
                );
            case 3: // Signing
                return (
                    <StepContent title="Code Signing">
                        <FileUpload id="provisioningProfile" label="Provisioning Profile" accept=".mobileprovision" file={formData.provisioningProfile} onFileChange={handleFileChange('provisioningProfile')} description=".mobileprovision file"/>
                        <FileUpload id="certificateFile" label="Signing Certificate (.p12)" accept=".p12" file={formData.certificateFile} onFileChange={handleFileChange('certificateFile')} description=".p12 certificate file"/>
                    </StepContent>
                );
            case 4: // Project
                return (
                    <StepContent title="Project Files">
                        <FileUpload id="projectFile" label="Xcode Project" accept=".zip" file={formData.projectFile} onFileChange={handleFileChange('projectFile')} description="A .zip file of your entire Xcode project folder"/>
                    </StepContent>
                );
            case 5: // Review
                const CopyButton: React.FC<{ onCopy: () => Promise<void> }> = ({ onCopy }) => {
                    const [copied, setCopied] = useState(false);
                    const handleCopy = async () => {
                        await onCopy();
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                    };

                    return (
                        <button onClick={handleCopy} className="flex-shrink-0 flex items-center text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none p-2 rounded-md hover:bg-gray-800">
                            {copied ? (
                                <><CheckIcon className="w-4 h-4 mr-2 text-green-400" /> Copied!</>
                            ) : (
                                <><DocumentDuplicateIcon className="w-4 h-4 mr-2" /> Copy as Base64</>
                            )}
                        </button>
                    );
                };

                const FileSummary: React.FC<{label: string, file: File | null}> = ({ label, file }) => (
                     <div className="flex justify-between items-center p-3 bg-gray-700 rounded-md">
                        <span className="text-gray-300">{label}</span>
                        <span className={`text-sm font-mono px-2 py-1 rounded ${file ? 'bg-green-800 text-green-200' : 'bg-red-800 text-red-200'}`}>{file?.name ?? 'Not provided'}</span>
                    </div>
                );

                const FileSummaryWithCopy: React.FC<{label: string, file: File | null, secretName: string}> = ({ label, file, secretName }) => {
                    const handleCopy = async () => {
                        if (!file) return;
                        try {
                            const base64 = await fileToBase64(file);
                            await navigator.clipboard.writeText(base64);
                        } catch (err) {
                            console.error(`Failed to copy ${secretName}:`, err);
                        }
                    };
                    return (
                        <div className="p-3 bg-gray-700 rounded-md">
                           <div className="flex justify-between items-center">
                               <div>
                                    <span className="text-gray-300">{label}</span>
                                    <p className="text-xs text-gray-400 mt-1">Secret Name: <code className="font-mono text-indigo-300">{secretName}</code></p>
                                </div>
                                <span className={`text-sm font-mono px-2 py-1 rounded ${file ? 'bg-green-800 text-green-200' : 'bg-red-800 text-red-200'}`}>{file?.name ?? 'Not provided'}</span>
                           </div>
                           {file && <div className="mt-3 pt-3 border-t border-gray-600"><CopyButton onCopy={handleCopy} /></div>}
                        </div>
                    );
                };

                return (
                    <StepContent title="Review & Prepare Secrets">
                        <div className="space-y-2 text-lg">
                           <p><strong className="text-gray-400 w-36 inline-block">App Name:</strong> {formData.appName || 'N/A'}</p>
                           <p><strong className="text-gray-400 w-36 inline-block">Bundle ID:</strong> {formData.bundleId || 'N/A'}</p>
                           <p><strong className="text-gray-400 w-36 inline-block">Version:</strong> {formData.version}</p>
                           <p><strong className="text-gray-400 w-36 inline-block">Build:</strong> {formData.buildNumber}</p>
                           <p><strong className="text-gray-400 w-36 inline-block">Export Method:</strong> <span className="font-mono bg-gray-600 px-2 py-1 rounded text-indigo-300 text-base">{formData.exportMethod}</span></p>
                        </div>
                        <div className="space-y-4 pt-4 mt-4 border-t border-gray-700">
                             <p className="text-sm text-gray-400">For the build pipeline, you'll need to provide your signing files as Base64-encoded secrets to GitHub Actions. Use the buttons below to copy the required values to your clipboard.</p>
                             <FileSummaryWithCopy label="Provisioning Profile" file={formData.provisioningProfile} secretName="PROVISIONING_PROFILE_BASE64" />
                             <FileSummaryWithCopy label="Certificate (.p12)" file={formData.certificateFile} secretName="CERTIFICATE_BASE64" />
                             <FileSummary label="Project (.zip)" file={formData.projectFile} />
                        </div>
                    </StepContent>
                );
            default: return null;
        }
    }
    
    if (buildOutput) {
        return <BuildResultScreen output={buildOutput} onRestart={restart} />;
    }

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-2xl mx-auto">
                <div className="text-center">
                   <h1 className="text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">Cloud IPA Builder</h1>
                   <p className="mt-3 max-w-md mx-auto text-base text-gray-400 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">Generate a complete GitHub Actions pipeline to build your iOS app in the cloud.</p>
                </div>
                
                <div className="mt-12 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl p-6 sm:p-8">
                    <Stepper currentStep={currentStep} steps={STEPS} />
                    
                    <div className="mt-8">
                        {renderStepContent()}
                    </div>
                    
                    {error && <div className="mt-6 p-4 bg-red-800 text-red-200 border border-red-600 rounded-md">{error}</div>}

                    <div className="mt-8 pt-5 border-t border-gray-700">
                        <div className="flex justify-between">
                            <button type="button" onClick={prevStep} disabled={currentStep === 1 || isLoading} className="inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
                                Back
                            </button>
                            {currentStep === STEPS.length ? (
                                <button type="button" onClick={handleGenerate} disabled={isLoading} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Generating Pipeline...
                                        </>
                                    ) : 'Generate Pipeline'}
                                </button>
                            ) : (
                                <button type="button" onClick={nextStep} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">
                                    Next
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
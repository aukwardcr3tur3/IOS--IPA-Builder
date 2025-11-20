export type ExportMethod = 'app-store' | 'ad-hoc' | 'enterprise' | 'development';

export interface FormData {
  appName: string;
  bundleId: string;
  version: string;
  buildNumber: string;
  exportMethod: ExportMethod;
  provisioningProfile: File | null;
  certificateFile: File | null;
  projectFile: File | null;
}

export interface BuildOutput {
  fastfileContent: string;
  readmeContent: string;
  githubActionContent: string;
}
import { GoogleGenAI, Type } from "@google/genai";
import type { FormData, BuildOutput } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBuildScript(formData: FormData): Promise<BuildOutput> {
    const model = 'gemini-2.5-flash';
    
    const projectFileName = formData.projectFile?.name ?? 'YourApp.zip';
    // Assumes the unzipped folder has the same name as the zip file, minus the extension.
    const unzippedProjectFolder = projectFileName.replace(/\.zip$/, '');
    const xcodeprojPath = `./${unzippedProjectFolder}/${formData.appName || 'YourApp'}.xcodeproj`;
    const scheme = formData.appName || 'YourApp';
    const provisioningProfileName = formData.provisioningProfile?.name ?? 'your_profile.mobileprovision';
    const certificateFileName = formData.certificateFile?.name ?? 'certificate.p12';

    // Map export_method to match type, which is a Fastlane convention.
    const matchTypeMap = {
        'app-store': 'appstore',
        'ad-hoc': 'adhoc',
        'enterprise': 'enterprise',
        'development': 'development'
    };
    const matchType = matchTypeMap[formData.exportMethod];

    const prompt = `
You are a world-class expert in iOS CI/CD, specializing in Fastlane and GitHub Actions for production deployments.
A user on a Linux OS wants to build their iOS app. Since they cannot build locally, you must provide a complete, 100% accurate GitHub Actions workflow that builds the app on a cloud-based macOS runner.

The user will provide their signing certificate (.p12) and provisioning profile (.mobileprovision) as base64 encoded strings in GitHub secrets.

App & Build Details:
- App Name: ${formData.appName}
- Bundle ID: ${formData.bundleId}
- Version: ${formData.version}
- Build Number: ${formData.buildNumber}
- Zipped Project File: ${projectFileName}
- Xcode Project Path (after unzip): ${xcodeprojPath}
- Scheme: ${scheme}
- Export Method for 'gym': '${formData.exportMethod}'
- Type for 'match': '${matchType}'
- Provisioning Profile file name (on runner): '${provisioningProfileName}'
- Certificate file name (on runner): '${certificateFileName}'

The user will configure these GitHub repository secrets:
- 'PROVISIONING_PROFILE_BASE64': The base64 encoded content of the .mobileprovision file.
- 'CERTIFICATE_BASE64': The base64 encoded content of the .p12 certificate file.
- 'MATCH_PASSWORD': The password for the .p12 certificate.
- 'GIT_REPO_URL': The SSH URL for the private git repository for Fastlane Match.
- 'APPLE_ID': The Apple ID (email) of the developer account.

Generate the content for three files: a GitHub Actions workflow YAML, a Fastfile, and a README.md.

1.  A 'main.yml' file for GitHub Actions (.github/workflows/main.yml). This workflow MUST:
    -   Have a user-friendly name like 'CI iOS Build'.
    -   Trigger on 'workflow_dispatch' to be run manually.
    -   Run on a 'macos-latest' virtual machine.
    -   Define environment variables for the certificate and profile filenames.
    -   Use 'actions/checkout@v4'.
    -   Have a step to "Unzip Project" that runs 'unzip ${projectFileName}'.
    -   Have a step to "Decode Secrets" which uses 'echo' and 'base64 --decode' to create the .mobileprovision and .p12 files on the runner from the GitHub secrets.
    -   Have a step to "Setup Ruby and Bundler".
    -   Have a step to "Install Dependencies" using 'bundle install'.
    -   Have a step "Run Fastlane Build" which executes 'bundle exec fastlane release'.
    -   Have a step to "Upload IPA Artifact" which uses 'actions/upload-artifact@v4' to upload the generated IPA from the './build/' directory. The artifact name should be 'ipa-build'.

2.  A 'Fastfile' with a lane named 'release'. This lane MUST:
    -   Start with a description of what the lane does.
    -   Use 'setup_ci(force: true)'.
    -   Use 'clear_derived_data'.
    -   Use 'match' for code signing with 'type: "${matchType}"' and 'readonly: true'.
    -   Use 'gym' to build the IPA with 'export_method: "${formData.exportMethod}"', scheme, project, and output directory './build/'.
    -   Wrap the main logic in a 'begin...rescue...ensure' block for robust error handling.

3.  A 'README.md' file that provides Linux-user-friendly, step-by-step instructions:
    -   Start with a "Goal" section explaining this workflow builds the iOS app in the cloud using GitHub Actions.
    -   Have a "Setup Instructions" section:
        -   1. Project Structure: Show an ASCII tree of where to place the 'fastlane/' directory, the '.github/workflows/' directory, and the zipped Xcode project.
        -   2. GitHub Repository: Instruct the user to create a private GitHub repository and push their code.
        -   3. GitHub Secrets: This is the most critical part. Provide a clear list of ALL required secrets ('PROVISIONING_PROFILE_BASE64', 'CERTIFICATE_BASE64', 'MATCH_PASSWORD', 'GIT_REPO_URL', 'APPLE_ID'). Explain what each one is for. Explicitly state that the first two are base64 encoded strings and to use the web app's "Copy as Base64" feature.
        -   4. Fastlane Match Repo: Explain they just need to create an empty private git repo for Match and provide its SSH URL as a secret.
    -   Have a "Build Execution" section:
        -   Explain how to trigger the build manually from the "Actions" tab in their GitHub repository.
        -   Explain where to find and download the final .ipa file from the "Artifacts" section of the completed workflow run.

Return the result as a single, valid JSON object with keys 'fastfileContent', 'readmeContent', and 'githubActionContent'.
`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        fastfileContent: { type: Type.STRING },
        readmeContent: { type: Type.STRING },
        githubActionContent: { type: Type.STRING }
      },
      required: ['fastfileContent', 'readmeContent', 'githubActionContent']
    };
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr) as BuildOutput;
        return result;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate build script. Please check the console for more details.");
    }
}
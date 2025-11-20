# Cloud IPA Builder

A web-based tool to generate a complete GitHub Actions CI/CD pipeline for building iOS `.ipa` files, without needing a local macOS environment or Xcode. This application is perfect for developers on Linux or Windows who need to create iOS builds.

It provides a step-by-step wizard to gather your application details and signing credentials, then uses the Google Gemini API to generate all the necessary configuration files for an automated, cloud-based build process.

![Cloud IPA Builder Screenshot](https://i.imgur.com/example.png) <!-- It's a good practice to add a screenshot of the app -->

## Key Features

-   **No macOS Required**: Build your iOS apps from any operating system.
-   **Step-by-Step Wizard**: An intuitive interface guides you through configuring your build.
-   **Secure Credential Handling**: Provides an easy way to copy your signing certificates and profiles as Base64-encoded strings, ready to be pasted as GitHub secrets.
-   **Automated Pipeline Generation**: Leverages the Gemini API to create a production-ready `Fastfile` and GitHub Actions workflow (`main.yml`).
-   **Cloud-Based Builds**: The generated workflow runs on GitHub's `macos-latest` runners.
-   **Downloadable Artifacts**: The final `.ipa` is available as a downloadable artifact directly from your GitHub Actions run.

## How It Works

1.  **Input Data**: The user inputs app details, build configuration, and uploads their signing certificates and zipped Xcode project through the web UI.
2.  **Prepare Secrets**: On the final "Review" step, the app provides a simple interface to copy the signing files as Base64-encoded strings, which are required for GitHub Actions secrets.
3.  **Generate Pipeline**: When the user clicks "Generate Pipeline," the application sends a detailed, structured prompt to the Google Gemini API.
4.  **Receive Configuration**: Gemini returns a complete GitHub Actions workflow (`main.yml`), a `Fastfile`, and a `README.md` with instructions tailored to the user's project.
5.  **Setup & Build**: The user downloads these files, adds them to their GitHub repository, configures the required secrets, and can then trigger a cloud-based build directly from GitHub.

## Tech Stack

-   **Frontend**: React, TypeScript, Tailwind CSS
-   **AI**: Google Gemini API (`@google/genai`)
-   **Tooling**: The application itself is built to run directly in the browser using ES modules and a CDN, requiring no local build step.

## Local Development Setup

To run this project on your local machine, follow these steps.

### Prerequisites

-   A modern web browser.
-   A simple local web server. [Node.js](https://nodejs.org/) (for `npx serve`) or [Python](https://www.python.org/) are easy options.
-   A **Google Gemini API Key**. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Get the Project Files

Download or clone all the project files (`.html`, `.tsx`, `.ts`, etc.) into a single directory on your computer.

### 2. Configure Your API Key

You must add your Gemini API key to the project to enable the AI features.

1.  Open the file `services/geminiService.ts` in a text editor.
2.  Find the following line of code:
    ```typescript
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    ```
3.  Replace `process.env.API_KEY` with your actual API key as a string:
    ```typescript
    const ai = new GoogleGenAI({ apiKey: 'YOUR_GEMINI_API_KEY_HERE' });
    ```

> **Security Warning**: Do not commit your API key to a public Git repository. This method is suitable for local development only.

### 3. Run a Local Web Server

Modern web applications need to be served over HTTP/HTTPS due to browser security policies. Opening the `index.html` file directly will not work.

1.  Open your terminal or command prompt.
2.  Navigate to the root directory where you saved the project files.
3.  Choose one of the following commands to start a server:

    **Using Node.js:**
    ```bash
    npx serve
    ```

    **Using Python 3:**
    ```bash
    python -m http.server
    ```

### 4. Open the App in Your Browser

Once the server is running, your terminal will display a local URL. Open your web browser and navigate to that address. It will typically be:

-   `http://localhost:3000` (for `npx serve`)
-   `http://localhost:8000` (for Python)

The "Cloud IPA Builder" application should now be running locally.

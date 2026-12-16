import { ExpoConfig, ConfigContext } from "expo/config";

// Cream page colour of the app, behind the icon and splash logo.
const BRAND_BACKGROUND = "#F6F4EF";

const APP_ENV = process.env.APP_ENV ?? "development";

const envConfig = {
  development: {
    name: "FlashCard (Dev)",
    slug: "flashcard-dev",
    apiUrl: "http://localhost:8000",
    bundleIdentifier: "com.example.flashcard.dev",
    androidPackage: "com.example.flashcard.dev",
  },
  staging: {
    name: "FlashCard (Staging)",
    slug: "flashcard-staging",
    apiUrl: "https://api-staging.example.com",
    bundleIdentifier: "com.example.flashcard.staging",
    androidPackage: "com.example.flashcard.staging",
  },
  production: {
    name: "FlashCard",
    slug: "flashcard",
    apiUrl: "https://api.example.com",
    bundleIdentifier: "com.example.flashcard",
    androidPackage: "com.example.flashcard",
  },
} as const;

const env =
  envConfig[APP_ENV as keyof typeof envConfig] ?? envConfig.development;

// API origin WITHOUT /v1 (contract paths already include it).
// On a real phone set API_URL=http://<computer-LAN-IP>:8000; localhost is the phone itself.
const apiUrl = process.env.API_URL ?? env.apiUrl;

// Google OAuth client IDs (public, not secrets). Empty = no Google button (docs/SETUP_GOOGLE.md).
const google = {
  webClientId: process.env.GOOGLE_WEB_CLIENT_ID ?? "",
  androidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID ?? "",
  iosClientId: process.env.GOOGLE_IOS_CLIENT_ID ?? "",
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: env.name,
  slug: env.slug,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  userInterfaceStyle: "automatic",
  assetBundlePatterns: ["**/*"],
  ios: {
    supportsTablet: true,
    bundleIdentifier: env.bundleIdentifier,
    // Test builds only: not submitted to the App Store
  },
  android: {
    package: env.androidPackage,
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: BRAND_BACKGROUND,
    },
    // Test builds only: not submitted to Google Play
  },
  web: {
    bundler: "metro",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-localization",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 160,
        resizeMode: "contain",
        backgroundColor: BRAND_BACKGROUND,
      },
    ],
    [
      "expo-dev-client",
      {
        addGeneratedScheme: false,
      },
    ],
  ],
  scheme: "flashcard",
  extra: {
    apiUrl,
    appEnv: APP_ENV,
    google,
    eas: {
      projectId: "your-eas-project-id",
    },
  },
  experiments: {
    typedRoutes: true,
  },
});

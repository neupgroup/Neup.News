import type {NextConfig} from 'next';

const sharedEditorMediaCssPath = /[/\\]@neup[/\\]components[/\\]elements[/\\]richTextEditor[/\\]editorMedia\.module\.css$/;

// Apply local CSS Modules mode to the shared editor stylesheet while keeping Next's pure mode elsewhere.
function configureSharedEditorCssMode(rule: any): void {
  if (!rule || typeof rule !== 'object') {
    return;
  }

  const loaders = Array.isArray(rule.use) ? rule.use : rule.use ? [rule.use] : [];

  for (const loader of loaders) {
    if (
      typeof loader === 'object' &&
      String(loader.loader).includes('css-loader') &&
      loader.options?.modules?.mode === 'pure'
    ) {
      loader.options.modules.mode = (resourcePath: string) =>
        sharedEditorMediaCssPath.test(resourcePath) ? 'local' : 'pure';
    }
  }

  rule.oneOf?.forEach(configureSharedEditorCssMode);
  rule.rules?.forEach(configureSharedEditorCssMode);
}

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  webpack(config) {
    config.module.rules.forEach(configureSharedEditorCssMode);
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  }
};

export default nextConfig;

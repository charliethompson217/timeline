/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'timeline',
      region: 'us-east-1',
      home: 'aws',
    };
  },
  async run() {
    const rootDomain = process.env.ROOT_DOMAIN;
    if (!rootDomain) throw new Error("Missing ROOT_DOMAIN (set it in .env.production / .env.dev)");
    const domain = $app.stage === "production" ? rootDomain : `${$app.stage}.${rootDomain}`;
    const site = new sst.aws.StaticSite('Site', {
      path: '.',
      build: {
        command: 'npm run build',
        output: 'dist',
      },
      dev: {
        command: 'vite',
      },
      domain: {
        name: domain,
        redirects: $app.stage === "production" ? [`www.${rootDomain}`] : [],
      },
    });

    return {
      SiteUrl: site.url,
    };
  },
});

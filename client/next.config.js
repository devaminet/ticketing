// When running the client outside Kubernetes (e.g. `API_PROXY=http://localhost:4000 npm run dev`),
// forward /api/* to that address. Inside the cluster the ingress routes /api/* instead.
module.exports = {
  webpack: (config) => {
    config.watchOptions.poll = 300;
    return config;
  },
  async rewrites() {
    if (!process.env.API_PROXY) return [];
    return [{ source: '/api/:path*', destination: `${process.env.API_PROXY}/api/:path*` }];
  },
};

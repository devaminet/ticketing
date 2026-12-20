import axios from 'axios';

const CLUSTER_URL = 'http://ingress-nginx-controller.ingress-nginx.svc.cluster.local';

export default ({ req }) => {
  if (typeof window === 'undefined') {
    // On the server: talk to the ingress controller directly and forward the
    // incoming headers (Host + session cookie) so routing and auth still work.
    return axios.create({
      baseURL: process.env.API_PROXY || CLUSTER_URL,
      headers: req ? req.headers : {},
    });
  }
  // In the browser: same-origin requests go through the ingress.
  return axios.create({ baseURL: '/' });
};

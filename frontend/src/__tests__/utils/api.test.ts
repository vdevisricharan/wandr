import api from '../../utils/api';

describe('API Utility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should have the correct base URL', () => {
    expect(api.defaults.baseURL).toBe(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api');
  });

  it('should add Authorization header if token exists in localStorage', async () => {
    const user = { token: 'test-token' };
    localStorage.setItem('user', JSON.stringify(user));

    // Mock an axios request to trigger the interceptor
    const config = { headers: {} } as any;
    
    // Get the request interceptor
    const interceptor = (api.interceptors.request as any).handlers[0].fulfilled;
    const updatedConfig = await interceptor(config);

    expect(updatedConfig.headers['Authorization']).toBe('Bearer test-token');
  });

  it('should not add Authorization header if no token in localStorage', async () => {
    const config = { headers: {} } as any;
    const interceptor = (api.interceptors.request as any).handlers[0].fulfilled;
    const updatedConfig = await interceptor(config);

    expect(updatedConfig.headers['Authorization']).toBeUndefined();
  });
});

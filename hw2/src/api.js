export function createCopilotApi(getToken = async () => null) {
  async function request(path, options = {}) {
    const response = await fetch(`/api/v2${path}`, options);
    const data = await response.json();
    if (!response.ok) throw new Error(response.status === 429 ? 'Rate limit reached. Retry after one minute.' : data.error ?? 'Request failed');
    return data;
  }
  return {
    telemetry: id => request(`/reels/${id}/telemetry`),
    timeline: id => request(`/reels/${id}/timeline`),
    stage: async input => {
      const token = await getToken();
      if (!token) throw new Error('Sign in before staging a draft.');
      return request('/appeal-drafts', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(input) });
    },
  };
}

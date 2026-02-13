export const shortenUrl = async (longUrl: string, customAlias?: string): Promise<string> => {
  // Helper function to try spoo.me
  const trySpoo = async (url: string, alias?: string): Promise<string | null> => {
    try {
      const bodyParams = new URLSearchParams({ url });
      if (alias) bodyParams.append('alias', alias);
      
      const response = await fetch('https://spoo.me/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: bodyParams.toString()
      });

      if (response.ok) {
        const data = await response.json();
        if (data.short_url) return data.short_url;
      }
    } catch (e) {
      console.warn('Spoo.me attempt failed:', e);
    }
    return null;
  };

  // Helper function to try TinyURL
  const tryTiny = async (url: string, alias?: string): Promise<string | null> => {
    try {
      let endpoint = `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`;
      if (alias) endpoint += `&alias=${encodeURIComponent(alias)}`;

      const response = await fetch(endpoint);
      
      if (response.ok) {
        const text = await response.text();
        if (text && text !== 'Error') return text;
      }
    } catch (e) {
      console.warn('TinyURL attempt failed:', e);
    }
    return null;
  };

  // 1. Attempt with Custom Alias (if provided)
  if (customAlias) {
    // Try Spoo.me first
    let result = await trySpoo(longUrl, customAlias);
    if (result) return result;

    // Try TinyURL next
    result = await tryTiny(longUrl, customAlias);
    if (result) return result;

    console.warn('Custom alias failed on all services or is taken. Falling back to random alias.');
  }

  // 2. Fallback: No Alias / Random Alias
  // (Executed if no alias provided OR if alias attempts failed)
  
  // Try Spoo.me without alias
  let result = await trySpoo(longUrl);
  if (result) return result;

  // Try TinyURL without alias
  result = await tryTiny(longUrl);
  if (result) return result;

  // 3. Final Failure
  throw new Error('Failed to shorten URL. Please check your internet connection or try a different link.');
};
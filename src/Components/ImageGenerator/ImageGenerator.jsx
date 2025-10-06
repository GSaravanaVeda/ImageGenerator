import React, { useState, useRef } from 'react';
import './ImageGenerator.css';

const ImageGenerator = () => {
  const [imageUrl, setImageUrl] = useState('/ai_mode.png');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const [size, setSize] = useState('1024x1024');

  const imageGenerator = async () => {
    const prompt = inputRef.current.value.trim();
    if (!prompt) {
      alert('Please enter a description!');
      return;
    }

    const provider = (process.env.REACT_APP_PROVIDER || 'openai').toLowerCase();
    const rawKey = process.env.REACT_APP_OPENAI_API_KEY || '';

    if (!rawKey) {
      const msg = 'Missing REACT_APP_OPENAI_API_KEY in environment.';
      console.error(msg);
      setErrorMsg(msg);
      alert(msg);
      return;
    }

    if (!rawKey.startsWith('sk-') && provider === 'openai') {
      const masked = rawKey.length > 8 ? rawKey.slice(0, 4) + '...' + rawKey.slice(-4) : rawKey;
      const msg = `API key format looks incorrect for OpenAI (masked: ${masked}). Expected OpenAI key starting with 'sk-'.`;
      console.warn(msg);
      setErrorMsg(msg);
      // continue — server will provide definitive error
    }

    setLoading(true);
    setErrorMsg('');

    try {
      if (provider === 'google') {
        const endpoint = process.env.REACT_APP_GOOGLE_ENDPOINT;
        if (!endpoint) {
          const msg = 'REACT_APP_GOOGLE_ENDPOINT is not configured in .env';
          console.error(msg);
          setErrorMsg(msg);
          alert(msg);
          setLoading(false);
          return;
        }

        const payload = { prompt, size };
        console.log('Google image request payload:', payload);

        // QUICK-TEST MODE: append API key as query param for testing (less secure).
        // If endpoint already contains 'key=', we won't append.
        let endpointWithKey = endpoint;
        if (!endpointWithKey.includes('key=')) {
          endpointWithKey = endpointWithKey + (endpointWithKey.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(rawKey);
        }
        console.warn('Using quick-test mode: API key appended as query param. This is insecure for production.');

        const res = await fetch(endpointWithKey, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          let errBody;
          try { errBody = await res.json(); } catch (e) { errBody = await res.text(); }
          console.error('Google API error response:', errBody);
          const msg = (errBody && errBody.error && errBody.error.message) ? errBody.error.message : String(errBody);
          setErrorMsg(msg);
          alert('Google API error: ' + msg);
          setLoading(false);
          return;
        }

        const result = await res.json();
        console.log('Google API success response:', result);

        // Try common response shapes — adapt if needed
        if (result && result.data && result.data[0] && result.data[0].url) {
          setImageUrl(result.data[0].url);
        } else if (result && result.output && result.output[0] && result.output[0].image) {
          setImageUrl(result.output[0].image);
        } else {
          const msg = 'Unexpected Google API response shape. See console for details.';
          setErrorMsg(msg);
          alert(msg);
        }

        setLoading(false);
        return;
      }

      // Default: OpenAI images endpoint
      const payload = {
        model: 'gpt-image-1',
        prompt,
        n: 1,
        size,
      };

      console.log('OpenAI image request payload:', payload);

      const res = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${rawKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let errBody;
        try { errBody = await res.json(); } catch (e) { errBody = await res.text(); }
        console.error('OpenAI API error response:', errBody);
        const msg = (errBody && errBody.error && errBody.error.message) ? errBody.error.message : String(errBody);
        setErrorMsg(msg);
        alert('OpenAI API error: ' + msg);
        setLoading(false);
        return;
      }

      const result = await res.json();
      console.log('OpenAI API success response:', result);
      if (result && result.data && result.data[0] && result.data[0].url) {
        setImageUrl(result.data[0].url);
      } else {
        const msg = 'Unexpected OpenAI response shape. See console for details.';
        setErrorMsg(msg);
        alert(msg);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error generating image:', err);
      setErrorMsg(String(err));
      alert('Something went wrong! Check console for details.');
      setLoading(false);
    }
  };

  return (
    <div className="ai-image-generator">
      <div className="header">
        AI Image <span>Generator</span>
      </div>

      <div className="img-loading">
        <img src={imageUrl} alt="AI Result" className="ai-image" />
      </div>

      <div className="search-box">
        <input ref={inputRef} className="search-input" placeholder="Tell what you wanna see!" />
        <select value={size} onChange={(e) => setSize(e.target.value)} style={{ marginLeft: '8px' }}>
          <option value="1024x1024">1024x1024</option>
          <option value="1024x1536">1024x1536</option>
          <option value="1536x1024">1536x1024</option>
          <option value="auto">auto</option>
        </select>
        <button className="generate-btn" onClick={imageGenerator} style={{ marginLeft: '8px' }} disabled={loading}>
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
        Provider: {(process.env.REACT_APP_PROVIDER || 'openai').toLowerCase()}
      </div>

      {errorMsg && (
        <div style={{ color: 'white', background: '#c53030', padding: '8px', marginTop: '12px', borderRadius: '4px' }}>
          <strong>Error:</strong> {errorMsg}
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;

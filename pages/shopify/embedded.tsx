import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { apiFetch } from '@/lib/apiFetch';
import { connectShopLink } from '@/lib/shopifyConnectLink';

/**
 * What we know about the shop this page was opened for.
 *  - checking:     the server has not answered yet (or the address names no shop)
 *  - unknown:      the server could not answer; nothing is assumed
 *  - unconnected:  we hold no token and no owner for it: it has to be connected
 *  - unconfigured: connected, but no payout wallet
 *  - ready:        connected, with a wallet
 */
type ShopStatus = 'checking' | 'unknown' | 'unconnected' | 'unconfigured' | 'ready';

export default function ShopifyEmbedded() {
  const router = useRouter();
  const { shop, host } = router.query;
  const [shopDomain, setShopDomain] = useState('');

  useEffect(() => {
    if (shop) {
      setShopDomain(shop as string);
    }
  }, [shop]);

  // Links carry the shop this page was opened for, so the pages they lead to know which shop
  // is meant. Only ever a *.myshopify.com name: the value comes from the address.
  const knownShop = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(shopDomain) ? shopDomain : '';
  const setupLink = knownShop ? `/shopify/install-button?connect=${encodeURIComponent(knownShop)}` : '/shopify/install-button';
  const connectLink = knownShop ? connectShopLink(knownShop) : '';
  const settingsLink = knownShop ? `/shopify/merchant-settings?shop=${encodeURIComponent(knownShop)}` : '/shopify/merchant-settings';

  const [status, setStatus] = useState<ShopStatus>('checking');

  // Ask the server about this shop. A merchant who installed from Shopify's side arrives here
  // before our server has heard of the shop, so "installed" in Shopify says nothing about us.
  useEffect(() => {
    if (!knownShop) return;
    let current = true;
    apiFetch(`/api/shopify/status?shop=${encodeURIComponent(knownShop)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('status ' + res.status);
        const answer = await res.json();
        if (!current) return;
        setStatus(!answer.connected ? 'unconnected' : answer.configured ? 'ready' : 'unconfigured');
      })
      .catch((error) => {
        console.error('Could not check the shop:', error);
        if (current) setStatus('unknown');
      });
    return () => { current = false; };
  }, [knownShop]);

  // Not connected: go and connect, out of Shopify's frame (the sign-in and Shopify's own
  // consent page cannot be shown inside it). Once per visit; the link is there if it is blocked.
  useEffect(() => {
    if (status === 'unconnected' && connectLink) window.open(connectLink, '_top');
  }, [status, connectLink]);

  return (
    <>
      <Head>
        <title>Stabledrop USDC Payments</title>
        <meta name="shopify-api-key" content="3d76e8d2767514c1a7775ff91432a995" />
        <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" />
      </Head>

      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        margin: 0,
        padding: '20px',
        background: '#fafbfb',
        minHeight: '100vh',
      }}>
        <div style={{
          maxWidth: '800px',
          margin: '0 auto',
          background: 'white',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
          <h1 style={{ color: '#202223', marginBottom: '8px' }}>
            Stabledrop Payment Gateway
          </h1>
          <p style={{ color: '#6d7175', marginBottom: '24px' }}>
            Accept USDC payments with automatic buyer protection
          </p>

          {/* What the server says about this shop. Nothing claims "ready" until it has answered. */}
          {status === 'checking' && (
            <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', background: '#f1f2f3', border: '1px solid #dfe3e8', color: '#454f5b' }}>Checking this store&apos;s connection&hellip;</div>
          )}
          {status === 'unknown' && (
            <div role="alert" style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', background: '#fff4e5', border: '1px solid #ffd79d', color: '#663c00' }}>
              We could not check this store&apos;s connection just now. Reload this page in a few minutes.
            </div>
          )}
          {status === 'unconnected' && (
            <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', background: '#fff4e5', border: '1px solid #ffd79d', color: '#663c00' }}>
              This store is not connected to a Stabledrop account yet. Taking you to connect it&hellip;{' '}
              <a href={connectLink} target="_top" style={{ color: '#663c00', fontWeight: 600 }}>Connect this store</a>
            </div>
          )}
          {status === 'unconfigured' && (
            <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', background: '#fff4e5', border: '1px solid #ffd79d', color: '#663c00' }}>
              This store is connected, but has no payout wallet yet, so it cannot take payments.{' '}
              <a href={settingsLink} target="_top" style={{ color: '#663c00', fontWeight: 600 }}>Set your payout wallet</a>
            </div>
          )}
          {status === 'ready' && (
            <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '20px', background: '#d1e7dd', border: '1px solid #badbcc', color: '#0f5132' }}>
              Your app is installed and ready to use.
            </div>
          )}

          <h2 style={{ color: '#202223' }}>Features</h2>
          <ul style={{ color: '#6d7175', lineHeight: '1.8' }}>
            <li>Accept USDC payments on Base blockchain</li>
            <li>Automatic payment protection for buyers (14-day default)</li>
            <li>1% transaction fee, no monthly fees</li>
            <li>Built-in dispute resolution</li>
            <li>Works on any Shopify theme</li>
          </ul>

          <h2 style={{ color: '#202223', marginTop: '24px' }}>Quick Setup</h2>
          <ol style={{ color: '#6d7175', lineHeight: '1.8' }}>
            <li>
              <a
                href={setupLink}
                target="_top"
                style={{ color: '#008060', textDecoration: 'none', fontWeight: 500 }}
              >
                Connect your store and set your wallet
              </a>
            </li>
            <li>Switch on the app embed in your theme editor</li>
            <li>Start accepting USDC payments with buyer protection</li>
          </ol>

          <div style={{ marginTop: '24px', display: 'flex', gap: '10px' }}>
            <a
              href={setupLink}
              target="_top"
              style={{
                background: '#008060',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                textDecoration: 'none',
                display: 'inline-block',
                fontWeight: 500,
              }}
            >
              Setup Guide
            </a>
            <a
              href={settingsLink}
              target="_top"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                textDecoration: 'none',
                display: 'inline-block',
                fontWeight: 500,
              }}
            >
              Merchant Settings
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// expo-sqlite sur web : charge un .wasm et a besoin de SharedArrayBuffer (en-têtes COOP/COEP).
config.resolver.assetExts.push('wasm');
// La page HTML est servie par Expo avant le middleware de Metro : les en-têtes sont posés sur toute réponse du serveur de dev.
// shortcut: patch global de http dans le process du CLI ; à retirer si Expo applique un jour `headers` en output "single".
const http = require('node:http');
const writeHead = http.ServerResponse.prototype.writeHead;
http.ServerResponse.prototype.writeHead = function (...args) {
  this.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  this.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return writeHead.apply(this, args);
};

module.exports = withNativeWind(config, { input: './global.css', inlineRem: 16 });
